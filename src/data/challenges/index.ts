import {
  Challenge,
  ChallengeLevel,
  DifficultyTier,
  EraId,
  PacingMode,
  ScopeFilter,
  SpellingWord,
} from '../../types';
import { ANTIQUITE_CHALLENGES } from './antiquite';
import { CONTEMPORAIN_CHALLENGES } from './contemporain';
import { ENRICHMENT_CHALLENGES } from './enrichment';
import { MOYEN_AGE_CHALLENGES } from './moyenAge';
import { PREHISTOIRE_CHALLENGES } from './prehistoire';
import { RENAISSANCE_CHALLENGES } from './renaissance';
import { REVOLUTION_CHALLENGES } from './revolution';
import {
  STARTER_WORDS_SUGGESTIONS,
  buildSpellWordChallenge,
} from './readingRituals';

function assignDefaultTier(c: Challenge, idxInPool: number): Challenge {
  if (c.difficultyTier) return c;
  // Smoothly distribute 1=Découverte, 2=Entraînement, 3=Expert within each level
  const tier: DifficultyTier =
    idxInPool % 3 === 0 ? 1 : idxInPool % 3 === 1 ? 2 : 3;
  return { ...c, difficultyTier: tier };
}

const RAW_ALL: Challenge[] = [
  ...PREHISTOIRE_CHALLENGES,
  ...ANTIQUITE_CHALLENGES,
  ...MOYEN_AGE_CHALLENGES,
  ...RENAISSANCE_CHALLENGES,
  ...REVOLUTION_CHALLENGES,
  ...CONTEMPORAIN_CHALLENGES,
  ...ENRICHMENT_CHALLENGES,
];

export const ALL_CHALLENGES: Challenge[] = RAW_ALL.map((c, idx) =>
  assignDefaultTier(c, idx)
);

export function getTotalChallengeCount(): number {
  return ALL_CHALLENGES.length;
}

export function getChallengesForEra(eraId: EraId): Challenge[] {
  return ALL_CHALLENGES.filter((c) => c.eraId === eraId);
}

export function getChallengesForEraAndLevel(
  eraId: EraId,
  level: ChallengeLevel,
  scopeFilter: ScopeFilter = 'all'
): Challenge[] {
  const base = ALL_CHALLENGES.filter((c) => c.eraId === eraId && c.level === level);
  if (scopeFilter === 'all') return base;
  const scoped = base.filter((c) => c.scope === scopeFilter);
  // Fall back to full era+level pool if too few scoped challenges exist
  return scoped.length >= 2 ? scoped : base;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks a balanced micro-session (3 to 5 challenges) respecting:
 * - Era & level
 * - Pacing mode (douce = prioritize tier 1/2, equilibree = mix, defi = prioritize tier 2/3)
 * - Scope filter (all / france / francophonie / monde)
 * - Recently seen challenges deprioritized
 */
export function buildSessionChallenges(
  eraId: EraId,
  level: ChallengeLevel,
  count: 3 | 4 | 5,
  recentChallengeIds: string[],
  pacingMode: PacingMode = 'equilibree',
  scopeFilter: ScopeFilter = 'all'
): Challenge[] {
  const pool = getChallengesForEraAndLevel(eraId, level, scopeFilter);
  const recentSet = new Set(recentChallengeIds.slice(-14));

  const scoreForPacing = (c: Challenge): number => {
    const tier = c.difficultyTier ?? 2;
    const isFresh = recentSet.has(c.id) ? 0 : 10;
    const isChronoBonus = c.type === 'chronology' ? 1.5 : 0;
    let tierScore = 0;
    if (pacingMode === 'douce') tierScore = tier === 1 ? 4 : tier === 2 ? 2 : 0;
    else if (pacingMode === 'defi') tierScore = tier === 3 ? 4 : tier === 2 ? 2 : 0;
    else tierScore = 2;
    return isFresh + tierScore + isChronoBonus + Math.random() * 1.8;
  };

  const ordered = [...pool].sort((a, b) => scoreForPacing(b) - scoreForPacing(a));

  // Ensure diverse challenge types when possible
  const selected: Challenge[] = [];
  const usedIds = new Set<string>();
  const usedTypes = new Set<string>();

  for (const c of ordered) {
    if (selected.length >= count) break;
    if (!usedTypes.has(c.type)) {
      selected.push(c);
      usedIds.add(c.id);
      usedTypes.add(c.type);
    }
  }
  for (const c of ordered) {
    if (selected.length >= count) break;
    if (!usedIds.has(c.id)) {
      selected.push(c);
      usedIds.add(c.id);
    }
  }

  // Top up from adjacent level if scope filter narrowed the pool
  if (selected.length < count) {
    const adj: ChallengeLevel = level < 4 ? ((level + 1) as ChallengeLevel) : 3;
    const extras = shuffle(getChallengesForEraAndLevel(eraId, adj, 'all'));
    for (const ex of extras) {
      if (selected.length >= count) break;
      if (!usedIds.has(ex.id)) {
        selected.push(ex);
        usedIds.add(ex.id);
      }
    }
  }

  return selected.slice(0, count);
}

/**
 * Daily Cross-Era Quest: 3 varied challenges from 3 different historical periods,
 * seeded deterministically from today's date (YYYY-MM-DD).
 */
export function buildDailyQuestChallenges(level: ChallengeLevel): Challenge[] {
  const today = new Date().toISOString().slice(0, 10);
  let seed = 0;
  for (let i = 0; i < today.length; i++) seed = (seed * 31 + today.charCodeAt(i)) % 100000;

  const eras: EraId[] = [
    'prehistoire',
    'antiquite',
    'moyen_age',
    'renaissance',
    'revolution',
    'contemporain',
  ];
  const pickedEras: EraId[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = (seed + i * 2) % eras.length;
    if (!pickedEras.includes(eras[idx])) pickedEras.push(eras[idx]);
    else pickedEras.push(eras[(idx + 1) % eras.length]);
  }

  return pickedEras.map((eraId, i) => {
    const pool = getChallengesForEraAndLevel(eraId, level, 'all');
    return pool[(seed + i * 3) % pool.length];
  });
}

/**
 * Builds a dedicated bonus Word Quiz (3 to 5 spelling challenges), prioritizing
 * unmastered parent words and topping up with curated starter words by era.
 */
export function buildSpellingQuizChallenges(
  spellingWords: SpellingWord[],
  level: ChallengeLevel,
  targetCount = 4
): Challenge[] {
  const unmastered = spellingWords.filter((w) => !w.mastered);
  const mastered = spellingWords.filter((w) => w.mastered);
  const orderedParent = [...shuffle(unmastered), ...shuffle(mastered)];

  const picked: Challenge[] = [];
  const usedWords = new Set<string>();

  for (const w of orderedParent) {
    if (picked.length >= targetCount) break;
    const key = w.word.trim().toLowerCase();
    if (usedWords.has(key)) continue;
    usedWords.add(key);
    picked.push(buildSpellWordChallenge(w, true, level));
  }

  if (picked.length < targetCount) {
    const starterShuffled = shuffle(STARTER_WORDS_SUGGESTIONS);
    for (let i = 0; i < starterShuffled.length && picked.length < targetCount; i++) {
      const s = starterShuffled[i];
      const key = s.word.trim().toLowerCase();
      if (usedWords.has(key)) continue;
      usedWords.add(key);
      picked.push(
        buildSpellWordChallenge(
          { id: `starter-${key}`, word: s.word, hintSentence: s.hintSentence, eraId: s.eraId },
          false,
          level
        )
      );
    }
  }

  return picked;
}

/**
 * 2-challenge quick calibration test for onboarding.
 */
export function getCalibrationChallenges(): Challenge[] {
  const c1 = ALL_CHALLENGES.find((c) => c.id === 'moy-2-1')!;
  const c2 = ALL_CHALLENGES.find((c) => c.id === 'rev-3-1')!;
  return [c1, c2];
}
