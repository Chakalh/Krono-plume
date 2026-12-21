import { Challenge, EraId, SpellingWord } from '../../types';

export interface EraReadingRitual {
  eraId: EraId;
  guardianTitle: string;
  sentenceToRead: string;
  comprehensionQuestion: string;
  options: string[];
  correctIndex: number;
  unlockWord: string;
  unlockWordHint: string;
  unlockRewardText: string;
}

export const ERA_READING_RITUALS: Record<EraId, EraReadingRitual> = {
  prehistoire: {
    eraId: 'prehistoire',
    guardianTitle: 'Gardien des Grottes',
    sentenceToRead: 'Au fond de la grotte, les artistes préhistoriques peignent des chevaux à la lumière du feu.',
    comprehensionQuestion: 'Qu’est-ce qui éclaire les artistes dans la grotte ?',
    options: ['La lumière du feu', 'Des lampes électriques', 'La lune'],
    correctIndex: 0,
    unlockWord: 'grotte',
    unlockWordHint: 'Un abri creusé dans la roche (6 lettres, deux « t »).',
    unlockRewardText: 'Tu entres dans la vallée des premiers artistes.',
  },
  antiquite: {
    eraId: 'antiquite',
    guardianTitle: 'Scribe d’Alexandrie',
    sentenceToRead: 'Les scribes gravent des signes sur l’argile pour conserver la mémoire des lois et des récoltes.',
    comprehensionQuestion: 'Pourquoi les scribes inventent-ils des signes écrits ?',
    options: ['Pour garder la mémoire des lois et des récoltes', 'Pour jouer à la console', 'Pour construire des trains'],
    correctIndex: 0,
    unlockWord: 'écriture',
    unlockWordHint: 'Ce que les scribes inventent (8 lettres, commence par « é »).',
    unlockRewardText: 'Les portes des bibliothèques antiques s’ouvrent devant toi.',
  },
  moyen_age: {
    eraId: 'moyen_age',
    guardianTitle: 'Enlumineur du Scriptorium',
    sentenceToRead: 'Dans le silence de l’abbaye, les moines copistes recopient des manuscrits à la plume sur du parchemin.',
    comprehensionQuestion: 'Sur quel support recopie-t-on les livres dans l’abbaye ?',
    options: ['Sur du parchemin', 'Sur du plastique', 'Sur un écran'],
    correctIndex: 0,
    unlockWord: 'manuscrit',
    unlockWordHint: 'Un livre écrit à la main (9 lettres, finit par un « t » muet).',
    unlockRewardText: 'Tu gagnes la Clé du Moyen Âge et l’accès au scriptorium.',
  },
  renaissance: {
    eraId: 'renaissance',
    guardianTitle: 'Imprimeur de la Loire',
    sentenceToRead: 'Grâce à l’imprimerie, les livres deviennent moins chers et les idées nouvelles circulent dans toute l’Europe.',
    comprehensionQuestion: 'Quel grand changement apporte l’imprimerie ?',
    options: ['Les idées circulent plus vite grâce aux livres', 'Les bibliothèques ferment toutes', 'On arrête d’apprendre à lire'],
    correctIndex: 0,
    unlockWord: 'imprimerie',
    unlockWordHint: 'L’invention de Gutenberg pour fabriquer des livres (10 lettres).',
    unlockRewardText: 'Les ateliers de la Renaissance t’accueillent avec un coffre bonus.',
  },
  revolution: {
    eraId: 'revolution',
    guardianTitle: 'Messager de 1789',
    sentenceToRead: 'En 1789, la Déclaration affirme que tous les humains naissent libres et égaux en droits.',
    comprehensionQuestion: 'Quelle grande idée la Déclaration de 1789 affirme-t-elle ?',
    options: ['La liberté et l’égalité en droits', 'Le pouvoir d’un seul seigneur', 'La fermeture des écoles'],
    correctIndex: 0,
    unlockWord: 'liberté',
    unlockWordHint: 'Une valeur clé de 1789 (7 lettres, finit par « é »).',
    unlockRewardText: 'La place de la République s’ouvre pour poursuivre ton voyage.',
  },
  contemporain: {
    eraId: 'contemporain',
    guardianTitle: 'Veilleur du Monde',
    sentenceToRead: 'La francophonie relie des millions de personnes qui partagent une langue commune sur tous les continents.',
    comprehensionQuestion: 'Que relie la francophonie à travers le monde ?',
    options: ['Des millions de personnes partageant le français', 'Seulement une ville', 'Les chevaliers du Moyen Âge'],
    correctIndex: 0,
    unlockWord: 'paix',
    unlockWordHint: 'Ce que l’ONU défend depuis 1945 (4 lettres, finit par « x »).',
    unlockRewardText: 'Tu atteins le dernier grand territoire de la frise !',
  },
};

export interface StarterWordSuggestion {
  word: string;
  hintSentence: string;
  eraId: EraId;
}

export const STARTER_WORDS_SUGGESTIONS: StarterWordSuggestion[] = [
  { word: 'grotte', hintSentence: 'Les peintures sont cachées au fond de la grotte.', eraId: 'prehistoire' },
  { word: 'chasseur', hintSentence: 'Le chasseur taille une pierre pour fabriquer un outil.', eraId: 'prehistoire' },
  { word: 'écriture', hintSentence: 'L’écriture permet de garder des traces du passé.', eraId: 'antiquite' },
  { word: 'aqueduc', hintSentence: 'Les Romains bâtissent un aqueduc pour transporter l’eau.', eraId: 'antiquite' },
  { word: 'château', hintSentence: 'Le château possède de hauts remparts de pierre.', eraId: 'moyen_age' },
  { word: 'manuscrit', hintSentence: 'Le moine décore un précieux manuscrit.', eraId: 'moyen_age' },
  { word: 'imprimerie', hintSentence: 'L’imprimerie multiplie rapidement les livres.', eraId: 'renaissance' },
  { word: 'boussole', hintSentence: 'Le navigateur regarde sa boussole pour trouver le nord.', eraId: 'renaissance' },
  { word: 'liberté', hintSentence: 'La liberté est un droit inscrit en 1789.', eraId: 'revolution' },
  { word: 'école', hintSentence: 'L’école devient gratuite et obligatoire pour tous.', eraId: 'revolution' },
  { word: 'paix', hintSentence: 'Les pays coopèrent pour préserver la paix.', eraId: 'contemporain' },
  { word: 'francophonie', hintSentence: 'La francophonie unit de nombreux pays dans le monde.', eraId: 'contemporain' },
];

/**
 * Turns a parent's custom spelling word (or fallback era word) into a playable SpellWordChallenge
 * usable inside micro-sessions AND inside the dedicated Word Quiz!
 */
export function buildSpellWordChallenge(
  item: Pick<SpellingWord, 'id' | 'word' | 'hintSentence' | 'eraId'>,
  isParentWord: boolean,
  level: 1 | 2 | 3 | 4
): Challenge {
  const eraId: EraId = item.eraId ?? 'moyen_age';
  const sentence =
    item.hintSentence && item.hintSentence.trim().length > 0
      ? item.hintSentence.trim()
      : `Écoute bien et écris le mot « ${item.word} » sans erreur.`;

  // Mask target word inside visible context sentence so learner truly recalls spelling
  const escaped = item.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const masked = sentence.replace(new RegExp(escaped, 'gi'), '_____');

  return {
    id: `spell-${item.id}`,
    eraId,
    level,
    difficultyTier: level <= 1 ? 1 : level <= 2 ? 2 : 3,
    type: 'spell_word',
    scope: 'france',
    title: isParentWord ? 'Mot du carnet (Parent / Enseignant)' : 'Dictée de mot d’époque',
    dateLabel: isParentWord ? 'Quiz bonus' : 'Vocabulaire',
    contextNote: masked,
    instruction: 'Écoute le mot puis écris-le exactement comme il s’orthographie.',
    targetWord: item.word.trim(),
    spokenSentence: sentence,
    spellingWordId: item.id,
    isParentWord,
    historicalKeywords: [item.word.toLowerCase()],
    modelAnswer: item.word.trim(),
    shortRule: `Repère les lettres particulières du mot (${item.word.length} lettres).`,
    scaffolding: {
      lexicalHint: `Le mot commence par « ${item.word.slice(0, 1)} » et se termine par « ${item.word.slice(-1)} ».`,
      reducedTemplate:
        item.word.length >= 4
          ? `${item.word[0]}${' _'.repeat(Math.max(1, item.word.length - 2))} ${item.word[item.word.length - 1]}`
          : item.word[0] + ' _',
      oneLineRule: `Prends le temps d’écouter à vitesse lente (0.8×) avant d’écrire.`,
      exampleStarter: item.word.slice(0, 2),
    },
  };
}
