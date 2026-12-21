import { useEffect, useState } from 'react';
import {
  AppState,
  AppView,
  AttemptRecord,
  Challenge,
  ChallengeLevel,
  EraId,
  FocusSettings,
  PacingMode,
  ParentSettings,
  SCHOOL_LEVEL_LABELS,
  SchoolLevel,
  ScopeFilter,
  SessionSummary,
} from './types';
import {
  buildDailyQuestChallenges,
  buildSessionChallenges,
  getCalibrationChallenges,
} from './data/challenges';
import {
  grantCollectorTrophies,
  loadAppState,
  openRewardChest,
  recordSessionUpdate,
  resetAppState,
  saveAppState,
} from './engine/storage';
import { Header } from './components/Header';
import { FocusToolbar } from './components/FocusToolbar';
import { OnboardingView } from './components/OnboardingView';
import { TimelineView } from './components/TimelineView';
import { ExerciseView } from './components/ExerciseView';
import { SessionSummaryView } from './components/SessionSummaryView';
import { BadgesView } from './components/BadgesView';
import { ParentDashboardView } from './components/ParentDashboardView';

const FONT_SCALES = [0.94, 1, 1.12, 1.24];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [view, setView] = useState<AppView>(() =>
    loadAppState().onboardingDone ? 'timeline' : 'onboarding'
  );
  const [activeChallenges, setActiveChallenges] = useState<Challenge[]>([]);
  const [isCalibration, setIsCalibration] = useState(false);
  const [isDailyQuest, setIsDailyQuest] = useState(false);
  const [lastSummary, setLastSummary] = useState<SessionSummary | null>(null);

  // Persist automatically on every state change
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Apply Focus/Calm accessibility tokens + unlockable notebook theme on <html>
  useEffect(() => {
    const html = document.documentElement;
    if (state.focusSettings.focusMode) {
      html.classList.add('focus-mode');
    } else {
      html.classList.remove('focus-mode');
    }
    html.dataset.theme = state.activeTheme || 'ivoire';
    html.style.setProperty(
      '--cp-font-scale',
      String(FONT_SCALES[state.focusSettings.fontSizeStep] ?? 1)
    );
    html.style.setProperty(
      '--cp-line-height',
      state.focusSettings.lineHeightRelaxed ? '1.8' : '1.6'
    );
  }, [state.focusSettings, state.activeTheme]);

  const updateFocusSettings = (patch: Partial<FocusSettings>) => {
    setState((prev) => ({
      ...prev,
      focusSettings: { ...prev.focusSettings, ...patch },
    }));
  };

  const updateParentSettings = (patch: Partial<ParentSettings>) => {
    setState((prev) => {
      const nextParent = { ...prev.parentSettings, ...patch };
      let nextCurrentLevel = prev.currentLevel;
      let nextSchoolLevel = prev.schoolLevel;
      if (patch.lockedSchoolLevel) {
        nextSchoolLevel = patch.lockedSchoolLevel;
        nextCurrentLevel = SCHOOL_LEVEL_LABELS[patch.lockedSchoolLevel].defaultChallengeLevel;
      }
      return {
        ...prev,
        parentSettings: nextParent,
        schoolLevel: nextSchoolLevel,
        currentLevel: nextCurrentLevel,
      };
    });
  };

  const handleOnboardingComplete = (name: string, schoolLevel: SchoolLevel) => {
    const defaultLvl = SCHOOL_LEVEL_LABELS[schoolLevel].defaultChallengeLevel;
    setState((prev) => ({
      ...prev,
      onboardingDone: true,
      studentName: name,
      schoolLevel,
      currentLevel: defaultLvl,
      maxUnlockedLevel: Math.max(prev.maxUnlockedLevel, defaultLvl) as ChallengeLevel,
    }));
    setView('timeline');
  };

  const handleStartCalibration = (name?: string, schoolLevel?: SchoolLevel) => {
    if (name !== undefined || schoolLevel !== undefined) {
      const chosen = schoolLevel ?? state.schoolLevel;
      setState((prev) => ({
        ...prev,
        onboardingDone: true,
        studentName: name ?? prev.studentName,
        schoolLevel: chosen,
      }));
    }
    setActiveChallenges(getCalibrationChallenges());
    setIsCalibration(true);
    setIsDailyQuest(false);
    setView('exercise');
  };

  const handleStartSession = (eraId: EraId, overrideLevel?: ChallengeLevel) => {
    const lvl = overrideLevel ?? state.currentLevel;
    const recentIds = state.attempts.map((a) => a.challengeId);
    const chosen = buildSessionChallenges(
      eraId,
      lvl,
      state.sessionLength,
      recentIds,
      state.pacingMode,
      state.scopeFilter
    );
    setState((prev) => ({
      ...prev,
      selectedEra: eraId,
      currentLevel: lvl,
    }));
    setActiveChallenges(chosen);
    setIsCalibration(false);
    setIsDailyQuest(false);
    setView('exercise');
  };

  const handleStartDailyQuest = () => {
    const chosen = buildDailyQuestChallenges(state.currentLevel);
    setActiveChallenges(chosen);
    setIsCalibration(false);
    setIsDailyQuest(true);
    setView('exercise');
  };

  const handleFinishSession = (
    newAttempts: AttemptRecord[],
    xpEarned: number,
    sparksEarned: number
  ) => {
    if (isCalibration) {
      const avgTotal =
        newAttempts.length > 0
          ? Math.round(newAttempts.reduce((s, a) => s + a.score.total, 0) / newAttempts.length)
          : 50;
      const avgHistory =
        newAttempts.length > 0
          ? Math.round(newAttempts.reduce((s, a) => s + a.score.history, 0) / newAttempts.length)
          : 50;
      const avgFrench =
        newAttempts.length > 0
          ? Math.round(
              newAttempts.reduce((s, a) => s + (a.score.syntax * 0.25 + a.score.grammar * 0.35) / 0.6, 0) /
                newAttempts.length
            )
          : 50;

      const recommended: ChallengeLevel =
        avgTotal >= 85 ? 4 : avgTotal >= 70 ? 3 : avgTotal >= 50 ? 2 : 1;

      const calSummary: SessionSummary = {
        id: `cal-${Date.now()}`,
        timestamp: Date.now(),
        eraId: state.selectedEra,
        level: recommended,
        challengeCount: newAttempts.length,
        avgTotal,
        avgFrench,
        avgHistory,
        xpEarned,
        sparksEarned,
        leveledUpTo: recommended,
      };

      setState((prev) => ({
        ...prev,
        onboardingDone: true,
        currentLevel: prev.parentSettings.lockedSchoolLevel
          ? prev.currentLevel
          : recommended,
        maxUnlockedLevel: Math.max(prev.maxUnlockedLevel, recommended) as ChallengeLevel,
        xp: prev.xp + xpEarned,
        totalSparks: prev.totalSparks + sparksEarned,
        attempts: [...prev.attempts, ...newAttempts].slice(-250),
      }));
      setLastSummary(calSummary);
      setView('summary');
      return;
    }

    const { nextState, summary } = recordSessionUpdate(
      state,
      state.selectedEra,
      newAttempts,
      xpEarned,
      sparksEarned,
      { isDailyQuest }
    );
    setState(nextState);
    setLastSummary(summary);
    setView('summary');
  };

  const handleResetAll = () => {
    const fresh = resetAppState();
    setState(fresh);
    setLastSummary(null);
    setActiveChallenges([]);
    setIsDailyQuest(false);
    setView('onboarding');
  };

  const handleOpenChest = (preferEra?: EraId) => {
    const { nextState, relicId, bonusFeathers } = openRewardChest(state, preferEra);
    setState(nextState);
    return { relicId, bonusFeathers };
  };

  const handleBuyRelic = (relicId: string, cost: number) => {
    setState((prev) => {
      if (prev.unlockedRelics.includes(relicId) || prev.goldFeathers < cost) return prev;
      return grantCollectorTrophies({
        ...prev,
        goldFeathers: prev.goldFeathers - cost,
        unlockedRelics: [...prev.unlockedRelics, relicId],
      });
    });
  };

  const handleSelectOrBuyTheme = (themeId: string, cost: number) => {
    setState((prev) => {
      if (prev.unlockedThemes.includes(themeId)) {
        return { ...prev, activeTheme: themeId };
      }
      if (prev.goldFeathers < cost) return prev;
      return {
        ...prev,
        goldFeathers: prev.goldFeathers - cost,
        unlockedThemes: [...prev.unlockedThemes, themeId],
        activeTheme: themeId,
      };
    });
  };

  const handleClaimQuest = (questId: string, rewardFeathers: number, rewardXp: number) => {
    setState((prev) => {
      if (prev.claimedQuests.includes(questId)) return prev;
      return grantCollectorTrophies({
        ...prev,
        goldFeathers: prev.goldFeathers + rewardFeathers,
        xp: prev.xp + rewardXp,
        claimedQuests: [...prev.claimedQuests, questId],
      });
    });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeView={view}
        focusMode={state.focusSettings.focusMode}
        onNavigate={(target) => {
          setView(target);
        }}
        onToggleFocus={() => updateFocusSettings({ focusMode: !state.focusSettings.focusMode })}
      />

      <FocusToolbar
        settings={state.focusSettings}
        allowGentleTimer={state.parentSettings.allowGentleTimer}
        onChange={updateFocusSettings}
      />

      <main className="flex-1">
        {view === 'onboarding' && (
          <OnboardingView
            initialName={state.studentName}
            initialSchoolLevel={state.schoolLevel}
            onComplete={handleOnboardingComplete}
            onStartCalibration={handleStartCalibration}
          />
        )}

        {view === 'timeline' && (
          <TimelineView
            state={state}
            onSelectEra={(eraId) => setState((prev) => ({ ...prev, selectedEra: eraId }))}
            onChangeLevel={(level) =>
              setState((prev) => ({
                ...prev,
                currentLevel: level,
              }))
            }
            onChangePacing={(pacingMode: PacingMode) =>
              setState((prev) => ({ ...prev, pacingMode }))
            }
            onChangeScopeFilter={(scopeFilter: ScopeFilter) =>
              setState((prev) => ({ ...prev, scopeFilter }))
            }
            onChangeSessionLength={(len) =>
              setState((prev) => ({ ...prev, sessionLength: len }))
            }
            onStartSession={(eraId) => handleStartSession(eraId)}
            onStartDailyQuest={handleStartDailyQuest}
            onStartCalibration={() => handleStartCalibration()}
          />
        )}

        {view === 'exercise' && activeChallenges.length > 0 && (
          <ExerciseView
            challenges={activeChallenges}
            isCalibration={isCalibration}
            isDailyQuest={isDailyQuest}
            voiceHelpEnabled={state.parentSettings.voiceHelpEnabled}
            soundEnabled={state.focusSettings.soundEnabled}
            speechRate={state.focusSettings.speechRate}
            showGentleTimer={
              state.parentSettings.allowGentleTimer && state.focusSettings.showGentleTimer
            }
            sessionTimeLimitMin={state.parentSettings.sessionTimeLimitMin}
            onExit={() => setView('timeline')}
            onFinish={handleFinishSession}
          />
        )}

        {view === 'summary' && lastSummary && (
          <SessionSummaryView
            summary={lastSummary}
            currentLevel={state.currentLevel}
            chestsAvailable={state.chestsAvailable}
            soundEnabled={state.focusSettings.soundEnabled}
            isCalibration={isCalibration}
            lockedByParent={state.parentSettings.lockedSchoolLevel !== null}
            onOpenChest={(preferEra) => handleOpenChest(preferEra)}
            onContinueEra={() =>
              lastSummary.isDailyQuest ? handleStartDailyQuest() : handleStartSession(lastSummary.eraId)
            }
            onChangeEra={() => setView('timeline')}
            onChallengeNextLevel={() => {
              const nextLvl = Math.min(4, state.currentLevel + 1) as ChallengeLevel;
              handleStartSession(lastSummary.eraId, nextLvl);
            }}
            onGoToRewards={() => setView('badges')}
          />
        )}

        {view === 'badges' && (
          <BadgesView
            state={state}
            onExploreEra={(eraId) => handleStartSession(eraId)}
            onOpenChest={() => handleOpenChest()}
            onBuyRelic={handleBuyRelic}
            onSelectOrBuyTheme={handleSelectOrBuyTheme}
            onClaimQuest={handleClaimQuest}
          />
        )}

        {view === 'parents' && (
          <ParentDashboardView
            state={state}
            onUpdateParentSettings={updateParentSettings}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      <footer
        className="border-t py-5 text-center text-xs"
        style={{
          borderColor: 'var(--cp-border)',
          color: 'var(--cp-ink-soft)',
        }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          ChronoPlume · Progression enregistrée localement sur cet appareil
        </div>
      </footer>
    </div>
  );
}
