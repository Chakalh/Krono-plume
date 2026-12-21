import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BookText,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  KeyRound,
  Lock,
  Sparkles,
} from 'lucide-react';
import {
  AppState,
  CHALLENGE_LEVEL_LABELS,
  ChallengeLevel,
  EraId,
  HeroClassId,
  LEVEL_DETAILED_SPECS,
  PACING_LABELS,
  PacingMode,
  ScopeFilter,
  getPlumeRank,
} from '../types';
import { ERA_MAP, ERAS } from '../data/eras';
import { getChallengesForEra, getTotalChallengeCount } from '../data/challenges';
import { EraImage } from './EraImage';
import { HeroRpgCard } from './HeroRpgCard';

interface TimelineViewProps {
  state: AppState;
  onSelectEra: (eraId: EraId) => void;
  onChangeHeroClass: (heroClass: HeroClassId) => void;
  onChangeLevel: (level: ChallengeLevel) => void;
  onChangePacing: (pacing: PacingMode) => void;
  onChangeScopeFilter: (scope: ScopeFilter) => void;
  onChangeSessionLength: (len: 3 | 4 | 5) => void;
  onStartSession: (eraId: EraId) => void;
  onRequestUnlockEra: (eraId: EraId) => void;
  onQuickUnlockWithKey: (eraId: EraId) => void;
  onStartDailyQuest: () => void;
  onStartWordQuiz: () => void;
  onStartCalibration: () => void;
  onOpenMinecraft: () => void;
}

const SCOPE_OPTIONS: { value: ScopeFilter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'france', label: 'France' },
  { value: 'francophonie', label: 'Francophonie' },
  { value: 'monde', label: 'Monde' },
];

export function TimelineView({
  state,
  onSelectEra,
  onChangeHeroClass,
  onChangeLevel,
  onChangePacing,
  onChangeScopeFilter,
  onChangeSessionLength,
  onStartSession,
  onRequestUnlockEra,
  onQuickUnlockWithKey,
  onStartDailyQuest,
  onStartWordQuiz,
  onStartCalibration,
  onOpenMinecraft,
}: TimelineViewProps) {
  const [showAtlas, setShowAtlas] = useState(true);
  const [showLevelGuide, setShowLevelGuide] = useState(false);

  const activeEra = ERA_MAP[state.selectedEra];
  const eraProg = state.eraProgress[activeEra.id];
  const eraChallengeCount = getChallengesForEra(activeEra.id).length;
  const totalChallenges = getTotalChallengeCount();
  const isLevelLockedByParent = state.parentSettings.lockedSchoolLevel !== null;

  const isEraLocked = (id: EraId) =>
    state.rpgLocksEnabled && !state.unlockedEras.includes(id);
  const activeEraLocked = isEraLocked(activeEra.id);

  const unmasteredWordsCount = state.spellingWords.filter((w) => !w.mastered).length;
  const rank = getPlumeRank(state.xp);
  const todayKey = new Date().toISOString().slice(0, 10);
  const dailyDone = state.dailyQuestCompletedDate === todayKey;

  return (
    <section className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9">
      {/* Top calm context header + Plume Rank bar */}
      <div
        className="flex flex-col justify-between gap-5 border-b pb-6 lg:flex-row lg:items-end"
        style={{ borderColor: 'var(--cp-border)' }}
      >
        <div className="max-w-xl">
          <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
            {state.studentName ? `Bonjour ${state.studentName} · ` : ''}
            <span className="font-semibold" style={{ color: 'var(--cp-ink)' }}>
              {rank.current.title}
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-num">{state.xp} XP</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-num" style={{ color: 'var(--cp-amber)' }}>
              {state.goldFeathers} Plumes
            </span>
            {state.chestsAvailable > 0 && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="font-semibold" style={{ color: 'var(--cp-amber)' }}>
                  {state.chestsAvailable} coffre{state.chestsAvailable > 1 ? 's' : ''}
                </span>
              </>
            )}
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-num">{state.totalSparks}</span> étincelle{state.totalSparks > 1 ? 's' : ''}
            {state.streakDays > 0 && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--cp-amber)' }}>
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono-num">{state.streakDays}</span> j. de suite
                </span>
              </>
            )}
          </p>
          <h1
            className="font-display mt-1.5 text-3xl font-semibold sm:text-4xl"
            style={{ color: 'var(--cp-ink)' }}
          >
            Explore la frise des époques
          </h1>

          {/* Smooth XP progression bar to next rank */}
          <div className="mt-3 max-w-md">
            <div className="flex justify-between text-[11px]" style={{ color: 'var(--cp-ink-soft)' }}>
              <span>{rank.current.tagline}</span>
              {rank.next && (
                <span className="font-mono-num whitespace-nowrap pl-3">
                  {rank.next.minXp - state.xp} XP → {rank.next.title}
                </span>
              )}
            </div>
            <div
              className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--cp-surface-subtle)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(5, rank.progressPct)}%`, backgroundColor: 'var(--cp-accent)' }}
              />
            </div>
          </div>
        </div>

        {/* Quiet level switcher + level guide toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex items-center gap-1 rounded-lg border p-1"
            style={{
              backgroundColor: 'var(--cp-surface-subtle)',
              borderColor: 'var(--cp-border)',
            }}
            role="group"
            aria-label="Niveau des défis"
          >
            {([1, 2, 3, 4] as ChallengeLevel[]).map((lvl) => {
              const selected = state.currentLevel === lvl;
              const locked = isLevelLockedByParent && state.currentLevel !== lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  disabled={locked}
                  onClick={() => onChangeLevel(lvl)}
                  className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45"
                  style={
                    selected
                      ? {
                          backgroundColor: 'var(--cp-surface)',
                          color: 'var(--cp-ink)',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                        }
                      : { color: 'var(--cp-ink-muted)' }
                  }
                >
                  {locked && <Lock className="h-3 w-3" aria-hidden="true" />}
                  <span>Niv. {lvl}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setShowLevelGuide((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap text-xs font-medium underline-offset-4 hover:underline"
            style={{ color: 'var(--cp-ink-muted)' }}
          >
            <span>Détails des niveaux</span>
            {showLevelGuide ? <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
          {!isLevelLockedByParent && (
            <button
              type="button"
              onClick={onStartCalibration}
              className="cursor-pointer whitespace-nowrap text-xs font-medium underline-offset-4 hover:underline"
              style={{ color: 'var(--cp-accent)' }}
            >
              Test rapide
            </button>
          )}
        </div>
      </div>

      {/* Compact RPG Traveler strip */}
      <HeroRpgCard state={state} onChangeHeroClass={onChangeHeroClass} />

      {/* Expandable detailed difficulty guide */}
      {showLevelGuide && (
        <div className="cp-card mt-5 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--cp-border)' }}>
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--cp-ink)' }}>
              Les 4 niveaux et leurs paliers
            </h2>
            <span className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
              Chaque niveau contient 3 paliers fins : Découverte (★) · Entraînement (★★) · Expert (★★★)
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LEVEL_DETAILED_SPECS.map((spec) => {
              const active = state.currentLevel === spec.level;
              return (
                <button
                  key={spec.level}
                  type="button"
                  disabled={isLevelLockedByParent && !active}
                  onClick={() => onChangeLevel(spec.level)}
                  className="flex cursor-pointer flex-col rounded-xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                  style={
                    active
                      ? { backgroundColor: 'var(--cp-accent-soft)', borderColor: 'var(--cp-accent)' }
                      : { backgroundColor: 'var(--cp-surface)', borderColor: 'var(--cp-border)' }
                  }
                >
                  <span className="font-mono-num text-[11px]" style={{ color: 'var(--cp-ink-muted)' }}>
                    Niveau {spec.level} · {spec.targetCycle}
                  </span>
                  <span className="font-display mt-1 text-base font-semibold" style={{ color: 'var(--cp-ink)' }}>
                    {spec.title}
                  </span>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--cp-ink-muted)' }}>
                    <strong style={{ color: 'var(--cp-ink)' }}>Épreuves :</strong> {spec.exercises}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--cp-ink-muted)' }}>
                    <strong style={{ color: 'var(--cp-ink)' }}>Français :</strong> {spec.languageGoal}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--cp-ink-muted)' }}>
                    <strong style={{ color: 'var(--cp-ink)' }}>Histoire :</strong> {spec.historyGoal}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected Era Spotlight (Single Dominant Focal Anchor) */}
      <div className="cp-card mt-6 overflow-hidden">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="lg:col-span-5">
            <EraImage era={activeEra} className="aspect-[4/3] w-full lg:h-full" />
          </div>
          <div className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-7">
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
                <span className="font-mono-num">{activeEra.dateRange}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>Étape {activeEra.order} sur 6</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span className="font-mono-num">{eraChallengeCount}</span> défis
                {eraProg.badgeUnlocked && (
                  <>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span style={{ color: 'var(--cp-success)' }}>Badge obtenu</span>
                  </>
                )}
              </p>
              <h2
                className="font-display mt-2 text-2xl font-semibold sm:text-3xl"
                style={{ color: 'var(--cp-ink)' }}
              >
                {activeEra.title}
              </h2>
              <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--cp-ink-muted)' }}>
                {activeEra.keyFact}
              </p>
              <p className="mt-2 text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
                Territoires : {activeEra.regionFocus}
              </p>

              {/* Refined session settings inline */}
              <div className="mt-5 grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-3" style={{ borderColor: 'var(--cp-border)' }}>
                {/* Pacing / fine difficulty */}
                <div>
                  <span className="block text-[11px] font-medium" style={{ color: 'var(--cp-ink-soft)' }}>
                    Allure / difficulté
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {(['douce', 'equilibree', 'defi'] as PacingMode[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => onChangePacing(p)}
                        title={PACING_LABELS[p].desc}
                        className="cursor-pointer whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium transition-colors"
                        style={
                          state.pacingMode === p
                            ? {
                                backgroundColor: 'var(--cp-accent-soft)',
                                borderColor: 'var(--cp-accent)',
                                color: 'var(--cp-accent)',
                              }
                            : {
                                borderColor: 'var(--cp-border)',
                                color: 'var(--cp-ink-muted)',
                              }
                        }
                      >
                        {PACING_LABELS[p].label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scope filter */}
                <div>
                  <span className="block text-[11px] font-medium" style={{ color: 'var(--cp-ink-soft)' }}>
                    Perspective
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {SCOPE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChangeScopeFilter(opt.value)}
                        className="cursor-pointer whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium transition-colors"
                        style={
                          state.scopeFilter === opt.value
                            ? {
                                backgroundColor: 'var(--cp-accent-soft)',
                                borderColor: 'var(--cp-accent)',
                                color: 'var(--cp-accent)',
                              }
                            : {
                                borderColor: 'var(--cp-border)',
                                color: 'var(--cp-ink-muted)',
                              }
                        }
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Session length */}
                <div>
                  <span className="block text-[11px] font-medium" style={{ color: 'var(--cp-ink-soft)' }}>
                    Nombre de défis
                  </span>
                  <div className="mt-1.5 flex gap-1">
                    {([3, 4, 5] as const).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => onChangeSessionLength(n)}
                        className="cursor-pointer whitespace-nowrap rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors"
                        style={
                          state.sessionLength === n
                            ? {
                                backgroundColor: 'var(--cp-accent-soft)',
                                borderColor: 'var(--cp-accent)',
                                color: 'var(--cp-accent)',
                              }
                            : {
                                borderColor: 'var(--cp-border)',
                                color: 'var(--cp-ink-muted)',
                              }
                        }
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowAtlas((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
                style={{ color: 'var(--cp-ink-muted)' }}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showAtlas ? 'Masquer les repères d’époque' : 'Voir les repères d’époque'}</span>
              </button>

              {activeEraLocked ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  {state.timeKeys > 0 && (
                    <button
                      type="button"
                      onClick={() => onQuickUnlockWithKey(activeEra.id)}
                      className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-xs font-semibold"
                    >
                      <KeyRound className="h-3.5 w-3.5" style={{ color: 'var(--cp-amber)' }} aria-hidden="true" />
                      <span>Utiliser 1 Clé ({state.timeKeys})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRequestUnlockEra(activeEra.id)}
                    className="cp-btn-primary inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2.5 text-sm font-semibold"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>Débloquer cette époque</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartSession(activeEra.id)}
                  className="cp-btn-primary inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2.5 text-sm font-semibold"
                >
                  <span>Commencer la session</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Enriched Historical Mini-Atlas inside the selected era card */}
        {showAtlas && (
          <div
            className="grid grid-cols-1 gap-6 border-t p-6 sm:p-7 md:grid-cols-3"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--cp-surface-subtle) 55%, var(--cp-surface))',
              borderColor: 'var(--cp-border)',
            }}
          >
            {/* 3 key dates */}
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--cp-ink)' }}>
                Dates repères
              </p>
              <ul className="mt-2.5 space-y-2 text-xs">
                {activeEra.keyDates.map((d) => (
                  <li key={d.date} className="leading-relaxed">
                    <span className="font-mono-num font-semibold" style={{ color: activeEra.accentColor }}>
                      {d.date}
                    </span>
                    <span className="mx-1.5" style={{ color: 'var(--cp-ink-soft)' }}>—</span>
                    <span style={{ color: 'var(--cp-ink-muted)' }}>{d.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3 historical figures */}
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--cp-ink)' }}>
                Figures marquantes
              </p>
              <ul className="mt-2.5 space-y-2 text-xs">
                {activeEra.keyFigures.map((f) => (
                  <li key={f.name} className="leading-relaxed">
                    <span className="font-semibold" style={{ color: 'var(--cp-ink)' }}>
                      {f.name}
                    </span>
                    <span className="mx-1.5" style={{ color: 'var(--cp-ink-soft)' }}>·</span>
                    <span style={{ color: 'var(--cp-ink-muted)' }}>{f.role}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Era vocabulary word & Fun Fact */}
            <div className="space-y-3 text-xs">
              <div>
                <p className="font-semibold" style={{ color: 'var(--cp-ink)' }}>
                  Mot d’époque : {activeEra.eraWord.term}
                </p>
                <p className="mt-1 leading-relaxed" style={{ color: 'var(--cp-ink-muted)' }}>
                  {activeEra.eraWord.definition}
                </p>
              </div>
              <div className="border-t pt-2.5" style={{ borderColor: 'var(--cp-border)' }}>
                <p className="font-semibold" style={{ color: 'var(--cp-ink)' }}>
                  Le savais-tu ?
                </p>
                <p className="mt-1 leading-relaxed" style={{ color: 'var(--cp-ink-muted)' }}>
                  {activeEra.funFact}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Daily Cross-Era Quest + Bonus Word Quiz */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div
          className="cp-card flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          style={{
            backgroundColor: dailyDone ? 'var(--cp-success-soft)' : 'var(--cp-surface)',
            borderColor: dailyDone ? 'var(--cp-success)' : 'var(--cp-border)',
          }}
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <Calendar
              className="mt-0.5 h-5 w-5 shrink-0"
              style={{ color: dailyDone ? 'var(--cp-success)' : 'var(--cp-accent)' }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
                {dailyDone
                  ? 'Défi mixte du jour accompli'
                  : 'Défi mixte du jour · +35 XP bonus'}
              </p>
              <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                {dailyDone
                  ? 'Bravo ! Reviens demain ou rejoue pour le plaisir.'
                  : `3 défis variés (${CHALLENGE_LEVEL_LABELS[state.currentLevel].label}).`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartDailyQuest}
            className={
              dailyDone
                ? 'cp-btn-secondary cursor-pointer whitespace-nowrap px-4 py-2 text-xs font-semibold'
                : 'cp-btn-primary cursor-pointer whitespace-nowrap px-4 py-2 text-xs font-semibold'
            }
          >
            {dailyDone ? 'Rejouer' : 'Lancer'}
          </button>
        </div>

        <div
          className="cp-card flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          style={{
            backgroundColor: 'var(--cp-surface)',
            borderColor: unmasteredWordsCount > 0 ? 'var(--cp-amber)' : 'var(--cp-border)',
          }}
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <BookText
              className="mt-0.5 h-5 w-5 shrink-0"
              style={{ color: 'var(--cp-amber)' }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
                Quiz des Mots · Dictée & Lecture
              </p>
              <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                {unmasteredWordsCount > 0
                  ? `${unmasteredWordsCount} mot${unmasteredWordsCount > 1 ? 's' : ''} du carnet à maîtriser · bonus XP, Plumes & Coffre.`
                  : 'Entraîne-toi sur les mots clés de l’histoire pour gagner un coffre bonus.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartWordQuiz}
            className="cp-btn-primary cursor-pointer whitespace-nowrap px-4 py-2 text-xs font-semibold"
            style={{ backgroundColor: 'var(--cp-amber)' }}
          >
            Jouer le quiz
          </button>
        </div>
      </div>

      {/* Mode Aventure (Blocs) feature strip */}
      <div
        className="cp-card mt-4 flex flex-wrap items-center justify-between gap-4 px-5 py-4"
        style={{
          backgroundColor: 'var(--cp-surface-subtle)',
          borderColor: 'var(--cp-border-strong)',
        }}
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
            Mode Aventure en blocs · Révolution française &amp; 5 autres époques
          </p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
            Incarne un sans-culotte pour prendre la Bastille, poursuivre Louis XVI et lire la Déclaration des droits de l’homme.
            {state.minecraftState.penaltyMinutes > 0
              ? ` Pause de ${state.minecraftState.penaltyMinutes} min en cas d’erreur.`
              : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenMinecraft}
          className="cp-btn-primary inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-4 py-2 text-xs font-semibold"
        >
          <span>Ouvrir l’aventure</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Interactive chronological timeline strip */}
      <div className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
          <span>Frise chronologique interactive · {totalChallenges} défis disponibles</span>
          <span>France, francophonie et histoire mondiale</span>
        </div>

        {/* Hairline timeline axis */}
        <div className="relative hidden md:block">
          <div className="absolute left-4 right-4 top-3 h-px" style={{ backgroundColor: 'var(--cp-border-strong)' }} />
          <div className="relative grid grid-cols-6 gap-3">
            {ERAS.map((era) => {
              const active = era.id === state.selectedEra;
              const locked = isEraLocked(era.id);
              return (
                <button
                  key={`axis-${era.id}`}
                  type="button"
                  onClick={() => onSelectEra(era.id)}
                  className="group flex cursor-pointer flex-col items-start text-left"
                >
                  <span
                    className="mb-2 flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold font-mono-num transition-colors"
                    style={
                      active
                        ? {
                            backgroundColor: era.accentColor,
                            borderColor: era.accentColor,
                            color: '#ffffff',
                          }
                        : {
                            backgroundColor: 'var(--cp-surface)',
                            borderColor: 'var(--cp-border-strong)',
                            color: 'var(--cp-ink-muted)',
                          }
                    }
                  >
                    {locked ? <Lock className="h-3 w-3" aria-hidden="true" /> : era.order}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-1 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {ERAS.map((era) => {
            const selected = era.id === state.selectedEra;
            const locked = isEraLocked(era.id);
            const prog = state.eraProgress[era.id];
            const count = getChallengesForEra(era.id).length;
            return (
              <button
                key={era.id}
                type="button"
                onClick={() => onSelectEra(era.id)}
                className="flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition-colors"
                style={
                  selected
                    ? {
                        backgroundColor: 'var(--cp-surface)',
                        borderColor: era.accentColor,
                        boxShadow: `0 0 0 1px ${era.accentColor}`,
                      }
                    : {
                        backgroundColor: 'var(--cp-surface)',
                        borderColor: 'var(--cp-border)',
                        opacity: locked ? 0.85 : 1,
                      }
                }
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <EraImage era={era} className="h-full w-full" />
                </div>
                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <p className="font-mono-num text-[11px]" style={{ color: 'var(--cp-ink-soft)' }}>
                      {era.dateRange}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold leading-snug" style={{ color: 'var(--cp-ink)' }}>
                      {era.shortTitle}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px]" style={{ color: 'var(--cp-ink-muted)' }}>
                    {locked ? (
                      <span className="inline-flex items-center gap-1 font-medium" style={{ color: 'var(--cp-amber)' }}>
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>À ouvrir</span>
                      </span>
                    ) : prog.attempts > 0 ? (
                      <span className="font-mono-num">{prog.avgScore}/100</span>
                    ) : (
                      <span className="font-mono-num">{count} défis</span>
                    )}
                    {!locked && prog.badgeUnlocked ? (
                      <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--cp-success)' }} aria-label="Badge obtenu" />
                    ) : !locked && prog.sparks > 0 ? (
                      <span className="inline-flex items-center gap-0.5 font-mono-num">
                        <Sparkles className="h-3 w-3" style={{ color: 'var(--cp-amber)' }} aria-hidden="true" />
                        {prog.sparks}
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
