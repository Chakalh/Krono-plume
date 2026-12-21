import {
  Challenge,
  ChronologyChallenge,
  ComplexWriteChallenge,
  ErrorTag,
  EvaluationResult,
  FillBlankChallenge,
  GuidedWriteChallenge,
  OrderChallenge,
  QcmCorrectChallenge,
  SpellWordChallenge,
  WeightedScore,
} from '../types';

/**
 * Extension point for plugging an external LLM grader later without rewriting UI code.
 */
export interface ExternalEvaluatorHook {
  evaluate?: (
    challenge: Challenge,
    payload: ChallengeSubmission
  ) => Promise<EvaluationResult | null>;
}

export interface ChallengeSubmission {
  orderedTokens?: string[];
  selectedBlanks?: string[];
  orderedEventIds?: string[];
  qcmSelectedIndex?: number | null;
  textResponse?: string;
}

const ANACHRONISMS: Record<string, string[]> = {
  prehistoire: ['avion', 'fusée', 'ordinateur', 'téléphone', 'internet', 'voiture', 'électricité', 'télévision', 'train'],
  antiquite: ['avion', 'fusée', 'ordinateur', 'téléphone', 'internet', 'voiture', 'électricité', 'télévision', 'train'],
  moyen_age: ['avion', 'fusée', 'ordinateur', 'téléphone', 'internet', 'voiture', 'télévision', 'électricité', 'atomique'],
  renaissance: ['avion', 'fusée', 'ordinateur', 'téléphone', 'internet', 'voiture', 'télévision', 'smartphone'],
  revolution: ['internet', 'smartphone', 'fusée', 'ordinateur', 'satellite', 'drone'],
  contemporain: [],
};

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeWords(str: string): string[] {
  return str
    .trim()
    .split(/[\s,;:!?()«»"']+/)
    .filter(Boolean);
}

function computeTotal(syntax: number, grammar: number, history: number): WeightedScore {
  const s = Math.max(0, Math.min(100, Math.round(syntax)));
  const g = Math.max(0, Math.min(100, Math.round(grammar)));
  const h = Math.max(0, Math.min(100, Math.round(history)));
  const total = Math.round(s * 0.25 + g * 0.35 + h * 0.4);
  return { syntax: s, grammar: g, history: h, total };
}

function countKeywordMatches(text: string, keywords: string[]): number {
  const norm = normalize(text);
  return keywords.filter((kw) => norm.includes(normalize(kw))).length;
}

function hasAnachronism(eraId: string, text: string): string | null {
  const norm = normalize(text);
  const banned = ANACHRONISMS[eraId] || [];
  for (const w of banned) {
    if (norm.includes(normalize(w))) return w;
  }
  return null;
}

function evaluateOrder(challenge: OrderChallenge, tokens: string[]): EvaluationResult {
  const target = challenge.correctOrder;
  const matched = tokens.filter((t, i) => t === target[i]).length;
  const ratio = matched / target.length;
  const exact = matched === target.length;

  const syntax = exact ? 100 : Math.max(30, Math.round(ratio * 95));
  const grammar = exact ? 100 : Math.max(40, Math.round(ratio * 95));
  const history = exact ? 100 : Math.max(45, Math.round(45 + ratio * 50));
  const score = computeTotal(syntax, grammar, history);

  const errorTags: ErrorTag[] = [];
  const strengths: string[] = [];

  if (exact) {
    strengths.push('Ordre de la phrase maîtrisé', 'Repère historique juste');
  } else {
    if (tokens[0] !== target[0]) errorTags.push('majuscule');
    if (tokens[tokens.length - 1] !== target[target.length - 1]) errorTags.push('ponctuation');
    errorTags.push('longueur_syntaxe');
    strengths.push(matched > 0 ? `${matched} étiquette(s) déjà bien placée(s)` : 'Bel essai, continue !');
  }

  const feedbackShort = exact
    ? `Bravo ! Ta phrase est claire et historiquement juste. ${challenge.shortRule}`
    : `Presque ! Place d’abord le groupe qui commence par une majuscule, puis le verbe. Essaie encore en suivant l’indice.`;

  return {
    score,
    passed: score.total >= 60,
    needsScaffolding: score.total < 60,
    feedbackShort,
    strengths,
    errorTags,
    correctionDetail: exact ? undefined : challenge.modelAnswer,
  };
}

function evaluateFillBlank(challenge: FillBlankChallenge, selected: string[]): EvaluationResult {
  const target = challenge.correctWords;
  let exactMatches = 0;
  for (let i = 0; i < target.length; i++) {
    if (normalize(selected[i] || '') === normalize(target[i])) {
      exactMatches++;
    }
  }
  const swapped =
    target.length === 2 &&
    normalize(selected[0] || '') === normalize(target[1]) &&
    normalize(selected[1] || '') === normalize(target[0]);

  const ratio = swapped ? 0.6 : exactMatches / target.length;
  const exact = exactMatches === target.length;

  const syntax = exact ? 100 : swapped ? 75 : Math.round(35 + ratio * 60);
  const grammar = exact ? 100 : swapped ? 70 : Math.round(30 + ratio * 65);
  const history = exact ? 100 : swapped ? 85 : Math.round(25 + ratio * 70);
  const score = computeTotal(syntax, grammar, history);

  const errorTags: ErrorTag[] = [];
  const strengths: string[] = [];

  if (exact) {
    strengths.push('Vocabulaire d’époque exact', 'Phrase cohérente');
  } else if (swapped) {
    errorTags.push('longueur_syntaxe');
    strengths.push('Les deux bons mots sont trouvés');
  } else {
    errorTags.push('mot_cle_historique');
    if (exactMatches > 0) strengths.push(`${exactMatches} mot juste sur ${target.length}`);
  }

  const feedbackShort = exact
    ? `Très bien ! Les deux mots complètent parfaitement la phrase. ${challenge.shortRule}`
    : swapped
      ? `Tu as les deux bons mots, mais ils sont inversés. Relis la phrase à voix haute pour les remettre à leur place.`
      : `Un ou plusieurs mots ne correspondent pas à l’époque. ${challenge.shortRule}`;

  return {
    score,
    passed: score.total >= 60,
    needsScaffolding: score.total < 60,
    feedbackShort,
    strengths,
    errorTags,
    correctionDetail: exact ? undefined : challenge.modelAnswer,
  };
}

function evaluateChronology(
  challenge: ChronologyChallenge,
  orderedEventIds: string[]
): EvaluationResult {
  const expectedOrder = [...challenge.events]
    .sort((a, b) => a.yearSort - b.yearSort)
    .map((e) => e.id);

  let matched = 0;
  for (let i = 0; i < expectedOrder.length; i++) {
    if (orderedEventIds[i] === expectedOrder[i]) matched++;
  }
  const ratio = matched / expectedOrder.length;
  const exact = matched === expectedOrder.length;

  const syntax = exact ? 100 : Math.max(55, Math.round(50 + ratio * 45));
  const grammar = exact ? 100 : Math.max(60, Math.round(55 + ratio * 40));
  const history = exact ? 100 : Math.max(25, Math.round(ratio * 85));
  const score = computeTotal(syntax, grammar, history);

  const errorTags: ErrorTag[] = [];
  const strengths: string[] = [];

  if (exact) {
    strengths.push('Chronologie parfaitement maîtrisée', 'Repère historique juste');
  } else {
    errorTags.push('chronologie');
    if (matched > 0) strengths.push(`${matched} repère(s) déjà bien placé(s)`);
  }

  const feedbackShort = exact
    ? `Bravo ! Ta frise chronologique est dans le bon ordre. ${challenge.chronologyNote}`
    : `Encore un petit effort sur l’ordre des dates. ${challenge.shortRule}`;

  return {
    score,
    passed: score.total >= 60,
    needsScaffolding: score.total < 60,
    feedbackShort,
    strengths,
    errorTags,
    correctionDetail: exact ? undefined : challenge.modelAnswer,
  };
}

function evaluateSpellWord(challenge: SpellWordChallenge, rawText: string): EvaluationResult {
  const typed = rawText.trim();
  const target = challenge.targetWord.trim();
  const exact = typed.toLowerCase() === target.toLowerCase();
  const accentOnly = !exact && normalize(typed) === normalize(target);

  // Simple character closeness ratio
  const maxLen = Math.max(1, target.length, typed.length);
  let samePos = 0;
  for (let i = 0; i < Math.min(target.length, typed.length); i++) {
    if (normalize(target[i]) === normalize(typed[i])) samePos++;
  }
  const closeness = samePos / maxLen;

  const syntax = exact ? 100 : accentOnly ? 92 : Math.max(30, Math.round(40 + closeness * 50));
  const grammar = exact ? 100 : accentOnly ? 78 : Math.max(25, Math.round(closeness * 90));
  const history = exact ? 100 : accentOnly ? 95 : Math.max(35, Math.round(35 + closeness * 60));
  const score = computeTotal(syntax, grammar, history);

  const strengths: string[] = [];
  const errorTags: ErrorTag[] = [];

  if (exact) {
    strengths.push('Orthographe exacte', 'Écoute attentive');
  } else if (accentOnly) {
    strengths.push('Toutes les lettres sont bonnes');
    errorTags.push('mot_cle_historique');
  } else {
    errorTags.push('mot_cle_historique');
    if (samePos > 0) strengths.push(`${samePos} lettre(s) bien placée(s)`);
  }

  const feedbackShort = exact
    ? `Parfait ! Tu sais écrire « ${target} » sans faute. ${challenge.isParentWord ? 'Mot validé dans le carnet !' : 'Bravo !'}`
    : accentOnly
      ? `Presque parfait ! Il manque ou il y a un petit accent différent. Écris bien « ${target} ».`
      : `Tu t’en approches ! Observe bien les lettres de « ${target} » et réessaie avec l’indice.`;

  return {
    score,
    passed: score.total >= 65,
    needsScaffolding: score.total < 65,
    feedbackShort,
    strengths,
    errorTags,
    correctionDetail: exact ? undefined : target,
  };
}

function evaluateQcmCorrect(
  challenge: QcmCorrectChallenge,
  qcmIndex: number | null,
  rawText: string
): EvaluationResult {
  const text = rawText.trim();
  const qcmCorrect = qcmIndex === challenge.qcmCorrectIndex;
  const errorTags: ErrorTag[] = [];
  const strengths: string[] = [];

  // Check exact fixes defined in challenge
  let syntaxChecks = 0;
  let syntaxPassed = 0;
  let grammarChecks = 0;
  let grammarPassed = 0;

  for (const fix of challenge.expectedFixes) {
    const regex = new RegExp(fix.pattern);
    const ok = regex.test(text);
    if (fix.checkType === 'majuscule' || fix.checkType === 'ponctuation') {
      syntaxChecks++;
      if (ok) syntaxPassed++;
      else if (!errorTags.includes(fix.checkType)) errorTags.push(fix.checkType);
    } else {
      grammarChecks++;
      if (ok) grammarPassed++;
      else if (!errorTags.includes(fix.checkType)) errorTags.push(fix.checkType);
    }
  }

  const syntaxRatio = syntaxChecks > 0 ? syntaxPassed / syntaxChecks : /^[A-ZÉÀÈÊÎÔÛÇ]/.test(text) && /[.!?]$/.test(text) ? 1 : 0.5;
  const grammarRatio = grammarChecks > 0 ? grammarPassed / grammarChecks : 0.85;

  const kwRatio =
    challenge.historicalKeywords.length > 0
      ? countKeywordMatches(text, challenge.historicalKeywords) / challenge.historicalKeywords.length
      : 1;

  const anachronism = hasAnachronism(challenge.eraId, text);
  if (anachronism) errorTags.push('chronologie');

  const syntax = Math.round(syntaxRatio * 100);
  const grammar = Math.round(grammarRatio * 100);
  const historyBase = qcmCorrect ? 65 + kwRatio * 35 : 25 + kwRatio * 40;
  const history = Math.max(10, Math.round(anachronism ? historyBase - 30 : historyBase));

  const score = computeTotal(syntax, grammar, history);

  if (qcmCorrect) strengths.push('Repère historique validé');
  else errorTags.push('chronologie');

  if (syntax >= 90) strengths.push('Majuscules et ponctuation soignées');
  if (grammar >= 90) strengths.push('Accords correctement corrigés');

  let feedbackShort = '';
  if (score.total >= 85) {
    feedbackShort = `Excellent travail ! Le fait historique est juste et ta correction est impeccable. ${challenge.shortRule}`;
  } else if (score.total >= 60) {
    const firstHint = challenge.expectedFixes.find((f) => !new RegExp(f.pattern).test(text))?.hint;
    feedbackShort = `Bien joué ! ${firstHint ? firstHint : 'Relis encore les accords.'} ${challenge.shortRule}`;
  } else {
    feedbackShort = `Courage, tu progresses ! Commence par vérifier le fait historique, puis corrige les majuscules et les accords étape par étape.`;
  }

  return {
    score,
    passed: score.total >= 60,
    needsScaffolding: score.total < 60,
    feedbackShort,
    strengths,
    errorTags,
    qcmCorrect,
    correctionDetail: score.total < 95 ? challenge.correctSentence : undefined,
  };
}

function evaluateGuidedOrComplexWrite(
  challenge: GuidedWriteChallenge | ComplexWriteChallenge,
  rawText: string
): EvaluationResult {
  const text = rawText.trim();
  const norm = normalize(text);
  const words = tokenizeWords(text);
  const errorTags: ErrorTag[] = [];
  const strengths: string[] = [];

  // 1. SYNTAX & PUNCTUATION (25%)
  let syntax = 100;
  const startsUpper = /^[A-ZÉÀÈÊÎÔÛÇ]/.test(text);
  const endsPunct = /[.!?…]$/.test(text);
  if (!startsUpper) {
    syntax -= 25;
    errorTags.push('majuscule');
  }
  if (!endsPunct) {
    syntax -= 25;
    errorTags.push('ponctuation');
  }
  if (words.length < Math.max(5, Math.floor(challenge.minWords * 0.6))) {
    syntax -= 35;
    errorTags.push('longueur_syntaxe');
  } else if (words.length < challenge.minWords) {
    syntax -= 15;
    errorTags.push('longueur_syntaxe');
  } else {
    strengths.push('Phrase complète et structurée');
  }

  const hasConnector = challenge.requiredConnectors.some((c) => norm.includes(normalize(c)));
  if (!hasConnector) {
    syntax -= 20;
    errorTags.push('connecteur');
  } else {
    strengths.push('Connecteur logique bien employé');
  }

  // 2. ORTHOGRAPHE & GRAMMAIRE (35%)
  let grammar = 95;
  // Detect simple spacing/punctuation issues
  if (/\s[,.;]/.test(text) && !/\s;/.test(text)) grammar -= 5;
  // Basic duplicate words ("le le", "les les")
  if (/\b(\w+)\s+\1\b/i.test(text)) grammar -= 12;

  // Common French agreement quick checks (lightweight, helpful heuristic)
  const simplePluralNounMistakes = [
    /\bles (homme|femme|enfant|citoyen|habitant|savant|artiste|village|ville|outil|livre|roi|paysan)\b/i,
    /\bdes (homme|femme|enfant|citoyen|habitant|savant|artiste|village|ville|outil|livre|école|pierre)\b/i,
  ];
  if (simplePluralNounMistakes.some((re) => re.test(text))) {
    grammar -= 20;
    errorTags.push('accord_pluriel');
  }

  // Check tense constraint for Level 4
  if (challenge.type === 'complex_write') {
    const tenseMatched = challenge.tenseMarkers.some((m) =>
      norm.includes(normalize(m))
    );
    if (!tenseMatched) {
      grammar -= 30;
      errorTags.push('conjugaison');
    } else {
      strengths.push(`Contrainte de temps respectée (${challenge.tenseLabel})`);
    }
  } else if (words.length >= challenge.minWords && !errorTags.includes('accord_pluriel')) {
    strengths.push('Accords et orthographe solides');
  }

  // 3. EXACTITUDE HISTORIQUE (40%)
  const reqMatches = challenge.requiredKeywords.filter((k) =>
    norm.includes(normalize(k))
  ).length;
  const reqRatio = challenge.requiredKeywords.length > 0 ? reqMatches / challenge.requiredKeywords.length : 1;

  const bonusMatches = countKeywordMatches(text, challenge.historicalKeywords);
  const bonusScore = Math.min(20, bonusMatches * 5);

  let history = Math.round(reqRatio * 80 + bonusScore);
  if (reqMatches < challenge.requiredKeywords.length) {
    errorTags.push('mot_cle_historique');
  } else {
    strengths.push('Mots-clés historiques intégrés');
  }

  const anachronism = hasAnachronism(challenge.eraId, text);
  if (anachronism) {
    history = Math.max(15, history - 35);
    errorTags.push('chronologie');
  }

  if (words.length < 4) {
    syntax = 20;
    grammar = 20;
    history = 15;
  }

  const score = computeTotal(syntax, grammar, history);

  let feedbackShort = '';
  if (anachronism) {
    feedbackShort = `Attention à la chronologie : le mot « ${anachronism} » n’existait pas à cette époque. Reformule avec le vocabulaire de la période.`;
  } else if (score.total >= 82) {
    feedbackShort = `Bravo ! Ta phrase est précise, bien construite et fidèle à l’époque. ${challenge.shortRule}`;
  } else if (score.total >= 60) {
    const tips: string[] = [];
    if (errorTags.includes('mot_cle_historique')) tips.push('intègre tous les mots-clés');
    if (errorTags.includes('connecteur')) tips.push(`ajoute un connecteur (${challenge.requiredConnectors[0]})`);
    if (errorTags.includes('conjugaison') && challenge.type === 'complex_write') {
      tips.push(`vérifie le temps demandé (${challenge.tenseLabel})`);
    }
    if (errorTags.includes('majuscule') || errorTags.includes('ponctuation')) {
      tips.push('pense à la majuscule et au point final');
    }
    feedbackShort = `Bon travail ! Pour viser l’excellence, ${tips.slice(0, 2).join(' et ')}. ${challenge.shortRule}`;
  } else {
    feedbackShort = `Tu es sur la bonne voie : étoffe un peu ta phrase avec les mots-clés demandés. Utilise le modèle guidé ci-dessous pour réussir cette tentative.`;
  }

  return {
    score,
    passed: score.total >= 60,
    needsScaffolding: score.total < 60,
    feedbackShort,
    strengths: strengths.slice(0, 3),
    errorTags: Array.from(new Set(errorTags)),
    correctionDetail: score.total < 90 ? challenge.modelAnswer : undefined,
  };
}

export async function evaluateChallenge(
  challenge: Challenge,
  submission: ChallengeSubmission,
  hook?: ExternalEvaluatorHook
): Promise<EvaluationResult> {
  if (hook?.evaluate) {
    try {
      const external = await hook.evaluate(challenge, submission);
      if (external) return external;
    } catch {
      // Fallback transparently to the local engine
    }
  }

  switch (challenge.type) {
    case 'order':
      return evaluateOrder(challenge, submission.orderedTokens ?? []);
    case 'fill_blank':
      return evaluateFillBlank(challenge, submission.selectedBlanks ?? []);
    case 'chronology':
      return evaluateChronology(challenge, submission.orderedEventIds ?? []);
    case 'spell_word':
      return evaluateSpellWord(challenge, submission.textResponse ?? '');
    case 'qcm_correct':
      return evaluateQcmCorrect(
        challenge,
        submission.qcmSelectedIndex ?? null,
        submission.textResponse ?? ''
      );
    case 'guided_write':
    case 'complex_write':
      return evaluateGuidedOrComplexWrite(challenge, submission.textResponse ?? '');
  }
}
