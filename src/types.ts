export type EraId =
  | 'prehistoire'
  | 'antiquite'
  | 'moyen_age'
  | 'renaissance'
  | 'revolution'
  | 'contemporain';

export type SchoolLevel = 'cp_ce1' | 'ce2_cm2' | 'college' | 'lycee';

export type ChallengeLevel = 1 | 2 | 3 | 4;

export type HistoryScope = 'france' | 'francophonie' | 'monde';

export type ChallengeType =
  | 'order'
  | 'fill_blank'
  | 'qcm_correct'
  | 'guided_write'
  | 'complex_write'
  | 'chronology'
  | 'spell_word';

export type HeroClassId = 'scribe' | 'eclaireur' | 'conteur';

export interface HeroClassDef {
  id: HeroClassId;
  title: string;
  shortRole: string;
  bonusLabel: string;
  accentColor: string;
  code: string;
}

export const HERO_CLASSES: Record<HeroClassId, HeroClassDef> = {
  scribe: {
    id: 'scribe',
    title: 'Le Scribe',
    shortRole: 'Gardien des mots',
    bonusLabel: '+20 % XP sur les rédactions',
    accentColor: '#1E4D7B',
    code: 'SC',
  },
  eclaireur: {
    id: 'eclaireur',
    title: 'L’Éclaireur',
    shortRole: 'Voyageur des dates',
    bonusLabel: '+25 % Plumes d’or sur les chronologies',
    accentColor: '#235E4A',
    code: 'EC',
  },
  conteur: {
    id: 'conteur',
    title: 'Le Conteur',
    shortRole: 'Voix de l’histoire',
    bonusLabel: '+20 % Plumes d’or sur les dictées & lectures',
    accentColor: '#8B5E34',
    code: 'CO',
  },
};

export interface SpellingWord {
  id: string;
  word: string;
  hintSentence?: string;
  eraId?: EraId;
  attempts: number;
  successes: number;
  mastered: boolean;
  addedAt: number;
}

export type DifficultyTier = 1 | 2 | 3;

export type PacingMode = 'douce' | 'equilibree' | 'defi';

export type ScopeFilter = 'all' | HistoryScope;

export type ErrorTag =
  | 'majuscule'
  | 'ponctuation'
  | 'accord_pluriel'
  | 'accord_genre'
  | 'conjugaison'
  | 'connecteur'
  | 'chronologie'
  | 'mot_cle_historique'
  | 'longueur_syntaxe';

export interface EraKeyDate {
  date: string;
  label: string;
  scope: HistoryScope;
}

export interface EraFigure {
  name: string;
  role: string;
  scope: HistoryScope;
}

export interface EraMeta {
  id: EraId;
  order: number;
  title: string;
  shortTitle: string;
  dateRange: string;
  subtitle: string;
  badgeTitle: string;
  badgeSymbol: string;
  imageUrl: string;
  accentColor: string;
  keyFact: string;
  keyDates: EraKeyDate[];
  keyFigures: EraFigure[];
  eraWord: { term: string; definition: string };
  funFact: string;
  regionFocus: string;
}

export interface ScaffoldingSupport {
  lexicalHint: string;
  reducedTemplate: string;
  oneLineRule: string;
  exampleStarter: string;
}

export interface BaseChallenge {
  id: string;
  eraId: EraId;
  level: ChallengeLevel;
  /** Fine sub-tier inside each level (1=Découverte, 2=Entraînement, 3=Expert) */
  difficultyTier?: DifficultyTier;
  type: ChallengeType;
  scope: HistoryScope;
  title: string;
  dateLabel: string;
  contextNote: string;
  instruction: string;
  scaffolding: ScaffoldingSupport;
  historicalKeywords: string[];
  modelAnswer: string;
  shortRule: string;
}

export interface OrderChallenge extends BaseChallenge {
  type: 'order';
  tokens: string[];
  correctOrder: string[];
}

export interface FillBlankChallenge extends BaseChallenge {
  type: 'fill_blank';
  /** Parts split by ___ blank markers */
  sentenceTemplate: string;
  wordBank: string[];
  correctWords: string[];
}

export interface ChronologyEvent {
  id: string;
  label: string;
  dateReveal: string;
  yearSort: number;
}

export interface ChronologyChallenge extends BaseChallenge {
  type: 'chronology';
  events: ChronologyEvent[];
  chronologyNote: string;
}

export interface QcmCorrectChallenge extends BaseChallenge {
  type: 'qcm_correct';
  qcmQuestion: string;
  qcmOptions: string[];
  qcmCorrectIndex: number;
  qcmFeedback: string;
  faultySentence: string;
  errorFocus: string;
  expectedFixes: {
    checkType: ErrorTag;
    pattern: string;
    hint: string;
  }[];
  correctSentence: string;
}

export interface GuidedWriteChallenge extends BaseChallenge {
  type: 'guided_write';
  requiredKeywords: string[];
  requiredConnectors: string[];
  minWords: number;
}

export interface ComplexWriteChallenge extends BaseChallenge {
  type: 'complex_write';
  requiredKeywords: string[];
  requiredConnectors: string[];
  targetTense: 'passe_simple' | 'imparfait' | 'conditionnel' | 'subjonctif';
  tenseLabel: string;
  tenseMarkers: string[];
  minWords: number;
}

export interface SpellWordChallenge extends BaseChallenge {
  type: 'spell_word';
  targetWord: string;
  spokenSentence: string;
  spellingWordId?: string;
  isParentWord?: boolean;
}

export type Challenge =
  | OrderChallenge
  | FillBlankChallenge
  | ChronologyChallenge
  | QcmCorrectChallenge
  | GuidedWriteChallenge
  | ComplexWriteChallenge
  | SpellWordChallenge;

export interface WeightedScore {
  syntax: number; // 0..100 (weight 25%)
  grammar: number; // 0..100 (weight 35%)
  history: number; // 0..100 (weight 40%)
  total: number; // weighted 0..100
}

export interface EvaluationResult {
  score: WeightedScore;
  passed: boolean;
  needsScaffolding: boolean;
  feedbackShort: string;
  strengths: string[];
  errorTags: ErrorTag[];
  correctionDetail?: string;
  qcmCorrect?: boolean;
}

export interface AttemptRecord {
  id: string;
  timestamp: number;
  challengeId: string;
  eraId: EraId;
  level: ChallengeLevel;
  type: ChallengeType;
  scope: HistoryScope;
  score: WeightedScore;
  errorTags: ErrorTag[];
  strengths: string[];
  isSecondAttempt: boolean;
  userResponse: string;
}

export interface SessionSummary {
  id: string;
  timestamp: number;
  eraId: EraId;
  level: ChallengeLevel;
  challengeCount: number;
  avgTotal: number;
  avgFrench: number;
  avgHistory: number;
  xpEarned: number;
  sparksEarned: number;
  feathersEarned?: number;
  chestEarned?: boolean;
  chestRelicId?: string;
  badgeUnlocked?: string;
  newTrophies?: string[];
  leveledUpTo?: ChallengeLevel;
  isDailyQuest?: boolean;
}

export interface FocusSettings {
  focusMode: boolean;
  fontSizeStep: 0 | 1 | 2 | 3; // 0=95%, 1=100%, 2=112%, 3=125%
  lineHeightRelaxed: boolean;
  speechRate: number; // 0.8 to 1.15
  showGentleTimer: boolean;
  soundEnabled: boolean;
}

export interface ParentSettings {
  pin: string;
  lockedSchoolLevel: SchoolLevel | null;
  sessionTimeLimitMin: 0 | 10 | 15 | 20; // 0 = illimité
  voiceHelpEnabled: boolean;
  allowGentleTimer: boolean;
}

export interface EraProgress {
  attempts: number;
  bestScore: number;
  avgScore: number;
  sparks: number;
  badgeUnlocked: boolean;
  unlockedAt?: number;
}

export interface AppState {
  onboardingDone: boolean;
  studentName: string;
  heroClass: HeroClassId;
  schoolLevel: SchoolLevel;
  currentLevel: ChallengeLevel;
  maxUnlockedLevel: ChallengeLevel;
  selectedEra: EraId;
  unlockedEras: EraId[];
  timeKeys: number;
  rpgLocksEnabled: boolean;
  spellingWords: SpellingWord[];
  includeParentWordsInSessions: boolean;
  pacingMode: PacingMode;
  scopeFilter: ScopeFilter;
  xp: number;
  goldFeathers: number;
  totalSparks: number;
  chestsAvailable: number;
  unlockedRelics: string[];
  unlockedThemes: string[];
  activeTheme: string;
  claimedQuests: string[];
  streakDays: number;
  lastPlayedDate: string | null; // YYYY-MM-DD
  dailyQuestCompletedDate: string | null; // YYYY-MM-DD
  improvedOnRetryCount: number;
  unlockedTrophies: string[];
  consecutiveHighScores: { total: number; history: number }[];
  attempts: AttemptRecord[];
  sessions: SessionSummary[];
  eraProgress: Record<EraId, EraProgress>;
  focusSettings: FocusSettings;
  parentSettings: ParentSettings;
  sessionLength: 3 | 4 | 5;
  minecraftState: MinecraftState;
}

export interface MinecraftState {
  completedChapters: EraId[];
  cooldownUntil: number | null;
  lastCooldownReason: string | null;
  penaltyMinutes: 0 | 1 | 3 | 5;
}

export type AppView =
  | 'onboarding'
  | 'timeline'
  | 'minecraft'
  | 'exercise'
  | 'summary'
  | 'badges'
  | 'parents';

export const SCHOOL_LEVEL_LABELS: Record<SchoolLevel, { label: string; sub: string; defaultChallengeLevel: ChallengeLevel }> = {
  cp_ce1: { label: 'CP – CE1', sub: 'Premières phrases', defaultChallengeLevel: 1 },
  ce2_cm2: { label: 'CE2 – CM2', sub: 'Consolidation', defaultChallengeLevel: 2 },
  college: { label: 'Collège (6e–3e)', sub: 'Rédaction guidée', defaultChallengeLevel: 3 },
  lycee: { label: 'Lycée', sub: 'Synthèse argumentée', defaultChallengeLevel: 4 },
};

export const CHALLENGE_LEVEL_LABELS: Record<ChallengeLevel, { label: string; desc: string }> = {
  1: { label: 'Niveau 1 · Amorce', desc: 'Remettre en ordre, chronologie simple et banque de mots' },
  2: { label: 'Niveau 2 · Consolidation', desc: 'QCM historique, chronologie et phrase à corriger' },
  3: { label: 'Niveau 3 · Maîtrise', desc: 'Rédaction guidée avec mots-clés et connecteur logique' },
  4: { label: 'Niveau 4 · Avancé', desc: 'Synthèse argumentée et contrainte de temps verbal' },
};

export interface LevelDetailedSpec {
  level: ChallengeLevel;
  title: string;
  targetCycle: string;
  exercises: string;
  languageGoal: string;
  historyGoal: string;
  supportNote: string;
}

export const LEVEL_DETAILED_SPECS: LevelDetailedSpec[] = [
  {
    level: 1,
    title: 'Amorce',
    targetCycle: 'CP – CE1 · Début CE2',
    exercises: 'Étiquettes à ordonner, phrase à trous, chronologie 3 étapes',
    languageGoal: 'Majuscule, point final, sujet-verbe et vocabulaire simple',
    historyGoal: 'Éviter les anachronismes et reconnaître les grands repères',
    supportNote: 'Banque de mots et modèle guidé disponibles à tout moment',
  },
  {
    level: 2,
    title: 'Consolidation',
    targetCycle: 'CE2 – CM2',
    exercises: 'QCM d’amorce + phrase à corriger, chronologie datée',
    languageGoal: 'Accords pluriel/genre, majuscules des noms propres, présent/imparfait',
    historyGoal: 'Relier une date, un personnage et un fait marquant',
    supportNote: 'Indices ciblés sur la règle d’accord ou de ponctuation',
  },
  {
    level: 3,
    title: 'Maîtrise',
    targetCycle: 'Collège (6e – 3e)',
    exercises: 'Rédaction libre guidée (10+ mots) et frises thématiques',
    languageGoal: 'Connecteurs logiques (car, donc, mais, grâce à) et syntaxe claire',
    historyGoal: 'Expliquer une cause, une conséquence ou un contraste historique',
    supportNote: 'Dictée vocale optionnelle et amorces de phrases proposées',
  },
  {
    level: 4,
    title: 'Avancé',
    targetCycle: 'Lycée & défi expert',
    exercises: 'Synthèse argumentée complexe (14+ mots)',
    languageGoal: 'Passé simple, imparfait, conditionnel et subjonctif maîtrisés',
    historyGoal: 'Critique des sources, nuances chronologiques et mise en perspective',
    supportNote: 'Rappel express du temps verbal et reformulation guidée',
  },
];

export const PACING_LABELS: Record<PacingMode, { label: string; desc: string }> = {
  douce: { label: 'Douce', desc: 'Priorité aux défis Découverte' },
  equilibree: { label: 'Équilibrée', desc: 'Progression variée (★ à ★★★)' },
  defi: { label: 'Défi +', desc: 'Priorité aux défis exigeants' },
};

export const DIFFICULTY_TIER_LABELS: Record<DifficultyTier, string> = {
  1: 'Découverte',
  2: 'Entraînement',
  3: 'Expert',
};

export interface PlumeRank {
  id: string;
  title: string;
  minXp: number;
  maxXp: number | null;
  tagline: string;
}

export const PLUME_RANKS: PlumeRank[] = [
  { id: 'r1', title: 'Apprenti Scribe', minXp: 0, maxXp: 100, tagline: 'Tu poses tes premiers jalons sur la frise.' },
  { id: 'r2', title: 'Copiste Curieux', minXp: 100, maxXp: 230, tagline: 'Tes phrases gagnent en clarté et en précision.' },
  { id: 'r3', title: 'Veilleur de Dates', minXp: 230, maxXp: 390, tagline: 'Tu relies habilement les repères et les récits.' },
  { id: 'r4', title: 'Plume de Bronze', minXp: 390, maxXp: 580, tagline: 'Ton style s’affirme de siècle en siècle.' },
  { id: 'r5', title: 'Enlumineur Agile', minXp: 580, maxXp: 820, tagline: 'Tes accords et connecteurs donnent du relief.' },
  { id: 'r6', title: 'Chroniqueur d’Argent', minXp: 820, maxXp: 1100, tagline: 'Tu maîtrises plusieurs époques avec aisance.' },
  { id: 'r7', title: 'Archiviste Éclairé', minXp: 1100, maxXp: 1450, tagline: 'Tu analyses les faits et les sources avec finesse.' },
  { id: 'r8', title: 'Historien d’Or', minXp: 1450, maxXp: 1850, tagline: 'Ton esprit critique et ta syntaxe brillent.' },
  { id: 'r9', title: 'Gardien des Siècles', minXp: 1850, maxXp: 2350, tagline: 'La frise entière n’a presque plus de secrets.' },
  { id: 'r10', title: 'Maître ChronoPlume', minXp: 2350, maxXp: null, tagline: 'Tu traverses l’histoire avec assurance et justesse.' },
];

export function getPlumeRank(xp: number): { current: PlumeRank; next: PlumeRank | null; progressPct: number } {
  let idx = 0;
  for (let i = 0; i < PLUME_RANKS.length; i++) {
    if (xp >= PLUME_RANKS[i].minXp) idx = i;
  }
  const current = PLUME_RANKS[idx];
  const next = PLUME_RANKS[idx + 1] ?? null;
  if (!next) return { current, next: null, progressPct: 100 };
  const span = next.minXp - current.minXp;
  const progressPct = Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / span) * 100)));
  return { current, next, progressPct };
}

export interface TrophyDef {
  id: string;
  title: string;
  description: string;
}

export const TROPHY_DEFINITIONS: TrophyDef[] = [
  { id: 'first_session', title: 'Première Plume', description: 'Terminer sa première micro-session.' },
  { id: 'perfect_score', title: 'Scribe Parfait', description: 'Obtenir 100/100 sur un défi.' },
  { id: 'triple_spark', title: 'Triple Étincelle', description: 'Réussir 3 défis à 75+ dans une même session.' },
  { id: 'perseverance', title: 'Plume Persévérante', description: 'Réussir après une seconde tentative guidée.' },
  { id: 'chrono_master', title: 'Maître du Temps', description: 'Réussir 3 défis de chronologie.' },
  { id: 'word_friend', title: 'Ami des Mots', description: 'Rédiger 5 phrases guidées ou complexes.' },
  { id: 'francophonie_explorer', title: 'Voix Francophone', description: 'Réussir 3 défis d’histoire francophone.' },
  { id: 'france_explorer', title: 'Mémoire de France', description: 'Réussir 5 défis d’histoire de France.' },
  { id: 'world_curious', title: 'Regard sur le Monde', description: 'Réussir 5 défis d’histoire mondiale.' },
  { id: 'world_traveler', title: 'Citoyen des 6 Époques', description: 'Explorer les 6 périodes de la frise.' },
  { id: 'daily_quest', title: 'Défi du Jour', description: 'Accomplir un défi mixte quotidien.' },
  { id: 'streak_3', title: 'Habitude Calme', description: 'Revenir 3 jours de suite.' },
  { id: 'streak_7', title: 'Rythme en Or', description: 'Revenir 7 jours de suite.' },
  { id: 'master_level4', title: 'Esprit d’Analyse', description: 'Réussir un défi de Niveau 4 (≥ 80/100).' },
  { id: 'xp_500', title: 'Grand Scribe', description: 'Atteindre 500 points d’expérience.' },
  { id: 'collector_3', title: 'Petit Musée', description: 'Collectionner 3 reliques historiques.' },
  { id: 'collector_8', title: 'Conservateur', description: 'Collectionner 8 reliques historiques.' },
  { id: 'collector_12', title: 'Musée Complet', description: 'Réunir les 12 reliques de l’histoire.' },
];

export const ERROR_TAG_LABELS: Record<ErrorTag, string> = {
  majuscule: 'Majuscule en début de phrase',
  ponctuation: 'Ponctuation finale',
  accord_pluriel: 'Accords au pluriel',
  accord_genre: 'Accords en genre',
  conjugaison: 'Temps verbal et conjugaison',
  connecteur: 'Connecteur logique manquant',
  chronologie: 'Repère chronologique / fait historique',
  mot_cle_historique: 'Vocabulaire historique attendu',
  longueur_syntaxe: 'Construction / longueur de phrase',
};
