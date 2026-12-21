import {
  AppState,
  AttemptRecord,
  ChallengeLevel,
  ERROR_TAG_LABELS,
  EraId,
  EraProgress,
  ErrorTag,
  SessionSummary,
} from '../types';
import { ERA_MAP, ERAS } from '../data/eras';
import { MINI_QUESTS, RELICS } from '../data/rewards';

const STORAGE_KEY = 'chronoplume_state_v1';

function createInitialEraProgress(): Record<EraId, EraProgress> {
  const result = {} as Record<EraId, EraProgress>;
  for (const era of ERAS) {
    result[era.id] = {
      attempts: 0,
      bestScore: 0,
      avgScore: 0,
      sparks: 0,
      badgeUnlocked: false,
    };
  }
  return result;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function createDefaultState(): AppState {
  return {
    onboardingDone: false,
    studentName: '',
    heroClass: 'scribe',
    schoolLevel: 'ce2_cm2',
    currentLevel: 2,
    maxUnlockedLevel: 2,
    selectedEra: 'prehistoire',
    unlockedEras: ['prehistoire', 'antiquite'],
    timeKeys: 1,
    rpgLocksEnabled: true,
    spellingWords: [],
    includeParentWordsInSessions: true,
    pacingMode: 'equilibree',
    scopeFilter: 'all',
    xp: 0,
    goldFeathers: 30,
    totalSparks: 0,
    chestsAvailable: 1,
    unlockedRelics: [],
    unlockedThemes: ['ivoire'],
    activeTheme: 'ivoire',
    claimedQuests: [],
    streakDays: 0,
    lastPlayedDate: null,
    dailyQuestCompletedDate: null,
    improvedOnRetryCount: 0,
    unlockedTrophies: [],
    consecutiveHighScores: [],
    attempts: [],
    sessions: [],
    eraProgress: createInitialEraProgress(),
    focusSettings: {
      focusMode: false,
      fontSizeStep: 1,
      lineHeightRelaxed: false,
      speechRate: 0.95,
      showGentleTimer: false,
      soundEnabled: true,
    },
    parentSettings: {
      pin: '1234',
      lockedSchoolLevel: null,
      sessionTimeLimitMin: 0,
      voiceHelpEnabled: true,
      allowGentleTimer: true,
    },
    sessionLength: 3,
    minecraftState: {
      completedChapters: [],
      cooldownUntil: null,
      lastCooldownReason: null,
      penaltyMinutes: 5,
    },
  };
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      eraProgress: { ...defaults.eraProgress, ...(parsed.eraProgress || {}) },
      focusSettings: { ...defaults.focusSettings, ...(parsed.focusSettings || {}) },
      parentSettings: { ...defaults.parentSettings, ...(parsed.parentSettings || {}) },
      unlockedTrophies: Array.isArray(parsed.unlockedTrophies) ? parsed.unlockedTrophies : [],
      unlockedRelics: Array.isArray(parsed.unlockedRelics) ? parsed.unlockedRelics : [],
      unlockedThemes: Array.isArray(parsed.unlockedThemes) && parsed.unlockedThemes.length > 0 ? parsed.unlockedThemes : ['ivoire'],
      claimedQuests: Array.isArray(parsed.claimedQuests) ? parsed.claimedQuests : [],
      unlockedEras:
        Array.isArray(parsed.unlockedEras) && parsed.unlockedEras.length > 0
          ? parsed.unlockedEras
          : ['prehistoire', 'antiquite'],
      spellingWords: Array.isArray(parsed.spellingWords) ? parsed.spellingWords : [],
      heroClass: parsed.heroClass ?? 'scribe',
      minecraftState: {
        ...defaults.minecraftState,
        ...(parsed.minecraftState || {}),
        completedChapters: Array.isArray(parsed.minecraftState?.completedChapters)
          ? parsed.minecraftState.completedChapters
          : [],
      },
    };
  } catch {
    return createDefaultState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function resetAppState(): AppState {
  const fresh = createDefaultState();
  saveAppState(fresh);
  return fresh;
}

/**
 * Checks whether the learner unlocks the next level:
 * Weighted average >= 80 over 3 consecutive attempts AND history >= 70 on all 3.
 */
export function checkLevelUpEligibility(
  consecutive: { total: number; history: number }[],
  currentLevel: ChallengeLevel
): boolean {
  if (currentLevel >= 4 || consecutive.length < 3) return false;
  const last3 = consecutive.slice(-3);
  const avg = last3.reduce((sum, x) => sum + x.total, 0) / 3;
  const allHistoryOk = last3.every((x) => x.history >= 70);
  return avg >= 80 && allHistoryOk;
}

export function computeErrorCounts(attempts: AttemptRecord[]): { tag: ErrorTag; count: number; label: string }[] {
  const map: Partial<Record<ErrorTag, number>> = {};
  for (const a of attempts) {
    for (const tag of a.errorTags) {
      map[tag] = (map[tag] || 0) + 1;
    }
  }
  return Object.entries(map)
    .map(([tag, count]) => ({
      tag: tag as ErrorTag,
      count: count || 0,
      label: ERROR_TAG_LABELS[tag as ErrorTag] || tag,
    }))
    .sort((a, b) => b.count - a.count);
}

export function computeStrengthCounts(attempts: AttemptRecord[]): { label: string; count: number }[] {
  const map: Record<string, number> = {};
  for (const a of attempts) {
    for (const s of a.strengths) {
      map[s] = (map[s] || 0) + 1;
    }
  }
  return Object.entries(map)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

export function computeAverages(attempts: AttemptRecord[]) {
  if (attempts.length === 0) {
    return { total: 0, french: 0, history: 0, syntax: 0, grammar: 0 };
  }
  const n = attempts.length;
  const syntax = attempts.reduce((s, a) => s + a.score.syntax, 0) / n;
  const grammar = attempts.reduce((s, a) => s + a.score.grammar, 0) / n;
  const history = attempts.reduce((s, a) => s + a.score.history, 0) / n;
  const total = attempts.reduce((s, a) => s + a.score.total, 0) / n;
  const french = (syntax * 0.25 + grammar * 0.35) / 0.6;
  return {
    total: Math.round(total),
    french: Math.round(french),
    history: Math.round(history),
    syntax: Math.round(syntax),
    grammar: Math.round(grammar),
  };
}

export function recordSessionUpdate(
  state: AppState,
  eraId: EraId,
  newAttempts: AttemptRecord[],
  xpEarned: number,
  sparksEarned: number,
  options?: { isDailyQuest?: boolean }
): { nextState: AppState; summary: SessionSummary } {
  const isDailyQuest = Boolean(options?.isDailyQuest);
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  // Gentle daily streak update
  let nextStreak = state.streakDays;
  if (state.lastPlayedDate === today) {
    nextStreak = Math.max(1, state.streakDays);
  } else if (state.lastPlayedDate === yesterday) {
    nextStreak = state.streakDays + 1;
  } else {
    nextStreak = 1;
  }

  // Update per-era progress (supports cross-era daily quest cleanly)
  const nextEraProgress: Record<EraId, EraProgress> = { ...state.eraProgress };
  const unlockedBadgeTitles: string[] = [];

  const attemptsByEra = new Map<EraId, AttemptRecord[]>();
  for (const a of newAttempts) {
    const list = attemptsByEra.get(a.eraId) ?? [];
    list.push(a);
    attemptsByEra.set(a.eraId, list);
  }
  if (!attemptsByEra.has(eraId) && newAttempts.length > 0) {
    attemptsByEra.set(eraId, newAttempts);
  }

  for (const [eId, eraAttempts] of attemptsByEra.entries()) {
    const prev = nextEraProgress[eId];
    const eraAvg = computeAverages(eraAttempts);
    const prevPts = prev.avgScore * prev.attempts;
    const newCount = prev.attempts + eraAttempts.length;
    const newAvgScore = Math.round(
      (prevPts + eraAvg.total * eraAttempts.length) / Math.max(1, newCount)
    );
    const bestScore = Math.max(prev.bestScore, ...eraAttempts.map((a) => a.score.total));
    const eraSparksEarned = eraAttempts.filter((a) => a.score.total >= 75).length;
    const newSparks = prev.sparks + eraSparksEarned;
    const shouldUnlockBadge =
      !prev.badgeUnlocked && (newSparks >= 2 || (newCount >= 3 && eraAvg.total >= 65));

    if (shouldUnlockBadge) unlockedBadgeTitles.push(ERA_MAP[eId].badgeTitle);

    nextEraProgress[eId] = {
      attempts: newCount,
      bestScore,
      avgScore: newAvgScore,
      sparks: newSparks,
      badgeUnlocked: prev.badgeUnlocked || shouldUnlockBadge,
      unlockedAt: prev.unlockedAt ?? (shouldUnlockBadge ? Date.now() : undefined),
    };
  }

  const sessionAvg = computeAverages(newAttempts);

  let consecutive = [...state.consecutiveHighScores];
  for (const a of newAttempts) {
    consecutive.push({ total: a.score.total, history: a.score.history });
  }
  consecutive = consecutive.slice(-6);

  let leveledUpTo: ChallengeLevel | undefined;
  let maxUnlockedLevel = state.maxUnlockedLevel;
  if (
    !state.parentSettings.lockedSchoolLevel &&
    checkLevelUpEligibility(consecutive, state.currentLevel)
  ) {
    leveledUpTo = (state.currentLevel + 1) as ChallengeLevel;
    maxUnlockedLevel = Math.max(maxUnlockedLevel, leveledUpTo) as ChallengeLevel;
    consecutive = [];
  }

  const allAttempts = [...state.attempts, ...newAttempts].slice(-250);
  const improvedThisSession = newAttempts.filter((a) => a.isSecondAttempt && a.score.total >= 60).length;
  const nextImprovedCount = state.improvedOnRetryCount + improvedThisSession;

  // Earn Plumes d'or generously + apply RPG hero class bonuses
  const hero = state.heroClass;
  const challengeFeathers = newAttempts.reduce((sum, a) => {
    const base = 8;
    const perf = Math.round(a.score.total / 12);
    const retryBonus = a.isSecondAttempt && a.score.total >= 60 ? 6 : 0;
    let raw = base + perf + retryBonus;
    if (hero === 'eclaireur' && a.type === 'chronology') raw = Math.round(raw * 1.25);
    if (hero === 'conteur' && a.type === 'spell_word') raw = Math.round(raw * 1.2);
    return sum + raw;
  }, 0);
  const feathersEarned = challengeFeathers + (isDailyQuest ? 20 : 0) + (unlockedBadgeTitles.length * 25);

  // Update parent spelling word mastery stats when spell_word attempts were played
  const nextSpellingWords = state.spellingWords.map((sw) => {
    const matching = newAttempts.filter((a) => a.challengeId === `spell-${sw.id}`);
    if (matching.length === 0) return sw;
    const addedAttempts = matching.length;
    const addedSuccess = matching.filter((a) => a.score.total >= 80).length;
    const totalSuccess = sw.successes + addedSuccess;
    return {
      ...sw,
      attempts: sw.attempts + addedAttempts,
      successes: totalSuccess,
      mastered: totalSuccess >= 2 || sw.mastered,
    };
  });

  // Reward chest & Time Key bonus!
  const chestEarned = sessionAvg.total >= 55 || isDailyQuest;
  const nextChests = state.chestsAvailable + (chestEarned ? 1 : 0);
  const earnedTimeKey = unlockedBadgeTitles.length > 0 || (isDailyQuest && sessionAvg.total >= 70);
  const nextTimeKeys = state.timeKeys + (earnedTimeKey ? 1 : 0);

  const writeBonusXp =
    hero === 'scribe'
      ? Math.round(
          newAttempts.filter((a) => a.type === 'guided_write' || a.type === 'complex_write').length * 8
        )
      : 0;
  const bonusXp = (isDailyQuest ? 35 : 0) + writeBonusXp;
  const totalXpEarned = xpEarned + bonusXp;
  const nextXp = state.xp + totalXpEarned;

  // Trophy checks (18 rewarding trophies)
  const trophies = new Set(state.unlockedTrophies);
  const newTrophies: string[] = [];
  const grant = (id: string) => {
    if (!trophies.has(id)) {
      trophies.add(id);
      newTrophies.push(id);
    }
  };

  grant('first_session');
  if (newAttempts.some((a) => a.score.total === 100)) grant('perfect_score');
  if (sparksEarned >= 3) grant('triple_spark');
  if (nextImprovedCount >= 1) grant('perseverance');
  if (allAttempts.filter((a) => a.type === 'chronology' && a.score.total >= 65).length >= 3) {
    grant('chrono_master');
  }
  if (allAttempts.filter((a) => (a.type === 'guided_write' || a.type === 'complex_write') && a.score.total >= 60).length >= 5) {
    grant('word_friend');
  }
  if (allAttempts.filter((a) => a.scope === 'francophonie' && a.score.total >= 65).length >= 3) {
    grant('francophonie_explorer');
  }
  if (allAttempts.filter((a) => a.scope === 'france' && a.score.total >= 65).length >= 5) {
    grant('france_explorer');
  }
  if (allAttempts.filter((a) => a.scope === 'monde' && a.score.total >= 65).length >= 5) {
    grant('world_curious');
  }
  const exploredCount = ERAS.filter((e) => nextEraProgress[e.id].attempts > 0).length;
  if (exploredCount >= 6) grant('world_traveler');
  if (isDailyQuest) grant('daily_quest');
  if (nextStreak >= 3) grant('streak_3');
  if (nextStreak >= 7) grant('streak_7');
  if (newAttempts.some((a) => a.level === 4 && a.score.total >= 80)) grant('master_level4');
  if (nextXp >= 500) grant('xp_500');
  if (state.unlockedRelics.length >= 3) grant('collector_3');
  if (state.unlockedRelics.length >= 8) grant('collector_8');
  if (state.unlockedRelics.length >= 12) grant('collector_12');

  const summary: SessionSummary = {
    id: `sess-${Date.now()}`,
    timestamp: Date.now(),
    eraId,
    level: state.currentLevel,
    challengeCount: newAttempts.length,
    avgTotal: sessionAvg.total,
    avgFrench: sessionAvg.french,
    avgHistory: sessionAvg.history,
    xpEarned: totalXpEarned,
    sparksEarned,
    feathersEarned,
    chestEarned,
    badgeUnlocked: unlockedBadgeTitles[0],
    newTrophies: newTrophies.length > 0 ? newTrophies : undefined,
    leveledUpTo,
    isDailyQuest,
  };

  const nextState: AppState = {
    ...state,
    xp: nextXp,
    goldFeathers: state.goldFeathers + feathersEarned,
    totalSparks: state.totalSparks + sparksEarned,
    chestsAvailable: nextChests,
    timeKeys: nextTimeKeys,
    spellingWords: nextSpellingWords,
    streakDays: nextStreak,
    lastPlayedDate: today,
    dailyQuestCompletedDate: isDailyQuest ? today : state.dailyQuestCompletedDate,
    improvedOnRetryCount: nextImprovedCount,
    unlockedTrophies: Array.from(trophies),
    consecutiveHighScores: consecutive,
    maxUnlockedLevel,
    attempts: allAttempts,
    sessions: [summary, ...state.sessions].slice(0, 50),
    eraProgress: nextEraProgress,
  };

  saveAppState(nextState);
  return { nextState, summary };
}

export function grantCollectorTrophies(state: AppState): AppState {
  const trophies = new Set(state.unlockedTrophies);
  if (state.unlockedRelics.length >= 3) trophies.add('collector_3');
  if (state.unlockedRelics.length >= 8) trophies.add('collector_8');
  if (state.unlockedRelics.length >= 12) trophies.add('collector_12');
  if (state.xp >= 500) trophies.add('xp_500');
  return { ...state, unlockedTrophies: Array.from(trophies) };
}

export function openRewardChest(
  state: AppState,
  preferEra?: EraId
): { nextState: AppState; relicId: string | null; bonusFeathers: number } {
  if (state.chestsAvailable <= 0) {
    return { nextState: state, relicId: null, bonusFeathers: 0 };
  }
  const locked = RELICS.filter((r) => !state.unlockedRelics.includes(r.id));
  if (locked.length === 0) {
    const bonus = 45;
    const nextState: AppState = {
      ...state,
      chestsAvailable: state.chestsAvailable - 1,
      goldFeathers: state.goldFeathers + bonus,
    };
    saveAppState(nextState);
    return { nextState, relicId: null, bonusFeathers: bonus };
  }
  const sameEra = preferEra ? locked.filter((r) => r.eraId === preferEra) : [];
  const pool = sameEra.length > 0 ? sameEra : locked;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  const bonusFeathers = picked.rarity === 'precieuse' ? 15 : picked.rarity === 'rare' ? 10 : 8;

  const updated = grantCollectorTrophies({
    ...state,
    chestsAvailable: state.chestsAvailable - 1,
    unlockedRelics: [...state.unlockedRelics, picked.id],
    goldFeathers: state.goldFeathers + bonusFeathers,
  });
  saveAppState(updated);
  return { nextState: updated, relicId: picked.id, bonusFeathers };
}

export function computeMiniQuestProgress(state: AppState): { id: string; progress: number; target: number; completed: boolean; claimed: boolean }[] {
  return MINI_QUESTS.map((q) => {
    let progress = 0;
    if (q.id === 'mq_chrono_3') {
      progress = state.attempts.filter((a) => a.type === 'chronology' && a.score.total >= 60).length;
    } else if (q.id === 'mq_write_5') {
      progress = state.attempts.filter(
        (a) => (a.type === 'guided_write' || a.type === 'complex_write') && a.score.total >= 60
      ).length;
    } else if (q.id === 'mq_franco_3') {
      progress = state.attempts.filter((a) => a.scope === 'francophonie' && a.score.total >= 60).length;
    } else if (q.id === 'mq_eras_4') {
      progress = ERAS.filter((e) => state.eraProgress[e.id].attempts > 0).length;
    } else if (q.id === 'mq_perfect_2') {
      progress = state.attempts.filter((a) => a.score.total >= 90).length;
    }
    const clamped = Math.min(q.target, progress);
    return {
      id: q.id,
      progress: clamped,
      target: q.target,
      completed: clamped >= q.target,
      claimed: state.claimedQuests.includes(q.id),
    };
  });
}

export function buildTextReport(state: AppState): string {
  const avg = computeAverages(state.attempts);
  const errors = computeErrorCounts(state.attempts).slice(0, 5);
  const strengths = computeStrengthCounts(state.attempts).slice(0, 5);
  const explored = ERAS.filter((e) => state.eraProgress[e.id].attempts > 0);

  const lines: string[] = [
    'ChronoPlume — Récapitulatif de progression',
    `Date : ${new Date().toLocaleDateString('fr-FR')}`,
    `Élève : ${state.studentName || 'Non renseigné'}`,
    `Niveau actuel : Niveau ${state.currentLevel}`,
    `XP cumulée : ${state.xp} | Étincelles de maîtrise : ${state.totalSparks}`,
    `Épreuves réalisées : ${state.attempts.length}`,
    '',
    'Scores moyens pondérés :',
    `- Global : ${avg.total} / 100`,
    `- Français (syntaxe 25% + grammaire 35%) : ${avg.french} / 100`,
    `  • Syntaxe & ponctuation : ${avg.syntax} / 100`,
    `  • Orthographe & grammaire : ${avg.grammar} / 100`,
    `- Histoire (40%) : ${avg.history} / 100`,
    '',
    'Périodes explorées :',
    ...(explored.length
      ? explored.map(
          (e) =>
            `- ${e.title} : ${state.eraProgress[e.id].attempts} épreuve(s), moyenne ${state.eraProgress[e.id].avgScore}/100${
              state.eraProgress[e.id].badgeUnlocked ? ` (Badge : ${e.badgeTitle})` : ''
            }`
        )
      : ['- Aucune période explorée pour le moment.']),
    '',
    'Points forts repérés :',
    ...(strengths.length ? strengths.map((s) => `- ${s.label} (${s.count} fois)`) : ['- À construire au fil des sessions.']),
    '',
    'Axes d’erreur récurrents :',
    ...(errors.length ? errors.map((e) => `- ${e.label} (${e.count} fois)`) : ['- Aucune erreur récurrente détectée.']),
  ];
  return lines.join('\n');
}

export function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
