import { useState } from 'react';
import {
  Award,
  ArrowRight,
  Compass,
  Feather,
  Gift,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { ChallengeLevel, SessionSummary, TROPHY_DEFINITIONS } from '../types';
import { ERA_MAP } from '../data/eras';
import { RELICS, RELIC_RARITY_LABELS } from '../data/rewards';
import { playChime } from '../engine/sound';

interface SessionSummaryViewProps {
  summary: SessionSummary;
  currentLevel: ChallengeLevel;
  chestsAvailable: number;
  soundEnabled: boolean;
  isCalibration?: boolean;
  isWordQuiz?: boolean;
  lockedByParent: boolean;
  onOpenChest: (preferEra: SessionSummary['eraId']) => { relicId: string | null; bonusFeathers: number };
  onContinueEra: () => void;
  onChangeEra: () => void;
  onChallengeNextLevel: () => void;
  onGoToRewards: () => void;
}

export function SessionSummaryView({
  summary,
  currentLevel,
  chestsAvailable,
  soundEnabled,
  isCalibration = false,
  isWordQuiz = false,
  lockedByParent,
  onOpenChest,
  onContinueEra,
  onChangeEra,
  onChallengeNextLevel,
  onGoToRewards,
}: SessionSummaryViewProps) {
  const [openedReward, setOpenedReward] = useState<{ relicId: string | null; bonusFeathers: number } | null>(null);

  const era = ERA_MAP[summary.eraId];
  const canLevelUp = !lockedByParent && currentLevel < 4;
  const trophyTitles = (summary.newTrophies ?? [])
    .map((id) => TROPHY_DEFINITIONS.find((t) => t.id === id)?.title)
    .filter(Boolean) as string[];

  const revealedRelic = openedReward?.relicId
    ? RELICS.find((r) => r.id === openedReward.relicId) ?? null
    : null;

  const handleOpen = () => {
    const res = onOpenChest(summary.eraId);
    setOpenedReward(res);
    if (soundEnabled) playChime('level_up');
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="cp-card p-6 sm:p-8">
        <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
          {isCalibration
            ? 'Calibrage terminé'
            : isWordQuiz
              ? 'Quiz des Mots terminé · Dictée & Lecture'
              : summary.isDailyQuest
                ? 'Défi mixte du jour terminé · Bonus +35 XP inclus'
                : `Micro-session terminée · ${era.title}`}
        </p>
        <h1
          className="font-display mt-2 text-3xl font-semibold"
          style={{ color: 'var(--cp-ink)' }}
        >
          {summary.avgTotal >= 80
            ? 'Superbe progression !'
            : summary.avgTotal >= 60
              ? 'Belle session, continue comme ça.'
              : 'Bien joué d’avoir persévéré.'}
        </h1>
        <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--cp-ink-muted)' }}>
          {isCalibration
            ? `Nous te proposons de démarrer au Niveau ${summary.leveledUpTo ?? currentLevel}. Tu pourras l’ajuster librement.`
            : isWordQuiz
              ? `Tu as révisé ${summary.challengeCount} mot${summary.challengeCount > 1 ? 's' : ''} d’orthographe et d’histoire.`
              : summary.isDailyQuest
                ? `Tu as traversé ${summary.challengeCount} époques différentes aujourd’hui.`
                : `Tu as complété ${summary.challengeCount} défis sur ${era.shortTitle}.`}
        </p>

        {/* Key rewards row (4 rich stats) */}
        <div
          className="mt-6 grid grid-cols-2 gap-4 border-y py-5 text-center sm:grid-cols-4"
          style={{ borderColor: 'var(--cp-border)' }}
        >
          <div>
            <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Score moyen</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
              {summary.avgTotal}
              <span className="text-sm font-normal opacity-60">/100</span>
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>XP gagnée</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold" style={{ color: 'var(--cp-accent)' }}>
              +{summary.xpEarned}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Plumes d’or</p>
            <p className="font-mono-num mt-1 inline-flex items-center justify-center gap-1 text-2xl font-semibold" style={{ color: 'var(--cp-amber)' }}>
              <Feather className="h-4 w-4" aria-hidden="true" />
              +{summary.feathersEarned ?? 0}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Étincelles</p>
            <p className="font-mono-num mt-1 inline-flex items-center justify-center gap-1 text-2xl font-semibold" style={{ color: 'var(--cp-success)' }}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {summary.sparksEarned}
            </p>
          </div>
        </div>

        {/* Interactive Reward Chest reveal */}
        {!isCalibration && (chestsAvailable > 0 || openedReward) && (
          <div
            className="mt-6 rounded-xl border p-5"
            style={{
              backgroundColor: 'var(--cp-amber-soft)',
              borderColor: 'color-mix(in srgb, var(--cp-amber) 45%, var(--cp-border))',
            }}
          >
            {!openedReward ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Gift className="mt-0.5 h-6 w-6 shrink-0" style={{ color: 'var(--cp-amber)' }} aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
                      Coffre d’époque prêt à ouvrir !
                    </p>
                    <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                      Découvre une relique historique et des Plumes d’or bonus ({chestsAvailable} en réserve).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleOpen}
                  className="cp-btn-primary cursor-pointer whitespace-nowrap px-4 py-2.5 text-sm font-semibold"
                  style={{ backgroundColor: 'var(--cp-amber)' }}
                >
                  Ouvrir le coffre
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--cp-amber)' }}>
                  <Gift className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {revealedRelic
                      ? `Nouvelle relique · ${RELIC_RARITY_LABELS[revealedRelic.rarity].label}`
                      : 'Coffre des Plumes d’or'}
                  </span>
                </p>
                {revealedRelic ? (
                  <>
                    <p className="font-display text-xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
                      {revealedRelic.title}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                      {revealedRelic.dateLabel} — {revealedRelic.description}
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-medium" style={{ color: 'var(--cp-ink)' }}>
                    Tu possèdes déjà les 12 reliques du musée ! Reçois un trésor de +{openedReward.bonusFeathers} Plumes d’or.
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                  <span className="font-mono-num font-semibold" style={{ color: 'var(--cp-amber)' }}>
                    Bonus : +{openedReward.bonusFeathers} Plumes d’or
                  </span>
                  <button
                    type="button"
                    onClick={onGoToRewards}
                    className="cursor-pointer font-medium underline underline-offset-4"
                    style={{ color: 'var(--cp-accent)' }}
                  >
                    Voir mon musée →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* French vs History balance */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs">
              <span style={{ color: 'var(--cp-ink-muted)' }}>Français (syntaxe & grammaire)</span>
              <span className="font-mono-num font-semibold">{summary.avgFrench}/100</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--cp-surface-subtle)' }}>
              <div className="h-full rounded-full" style={{ width: `${summary.avgFrench}%`, backgroundColor: 'var(--cp-accent)' }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs">
              <span style={{ color: 'var(--cp-ink-muted)' }}>Exactitude historique</span>
              <span className="font-mono-num font-semibold">{summary.avgHistory}/100</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--cp-surface-subtle)' }}>
              <div className="h-full rounded-full" style={{ width: `${summary.avgHistory}%`, backgroundColor: 'var(--cp-success)' }} />
            </div>
          </div>
        </div>

        {/* Unlocked Badge / Trophies / Level-up celebration */}
        {(summary.badgeUnlocked || trophyTitles.length > 0 || summary.leveledUpTo) && (
          <div
            className="mt-6 space-y-2 rounded-xl border p-4 text-sm"
            style={{
              backgroundColor: 'var(--cp-success-soft)',
              borderColor: 'var(--cp-success)',
              color: 'var(--cp-ink)',
            }}
          >
            {summary.badgeUnlocked && (
              <p className="flex items-center gap-2 font-semibold" style={{ color: 'var(--cp-success)' }}>
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Nouveau badge d’époque : {summary.badgeUnlocked}</span>
              </p>
            )}
            {trophyTitles.length > 0 && (
              <p className="flex items-center gap-2 font-semibold" style={{ color: 'var(--cp-success)' }}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Nouveau(x) trophée(s) : {trophyTitles.join(' · ')}</span>
              </p>
            )}
            {summary.leveledUpTo && (
              <p className="flex items-center gap-2 font-semibold" style={{ color: 'var(--cp-success)' }}>
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isCalibration
                    ? `Niveau conseillé : Niveau ${summary.leveledUpTo}`
                    : `Palier débloqué : tu peux passer au Niveau ${summary.leveledUpTo} !`}
                </span>
              </p>
            )}
          </div>
        )}

        {/* The 3 clear required action buttons */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={onContinueEra}
            className="cp-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold"
          >
            <span>{isWordQuiz ? 'Rejouer le quiz' : 'Continuer cette époque'}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onChangeEra}
            className="cp-btn-secondary inline-flex cursor-pointer items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium"
          >
            <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Changer d’époque</span>
          </button>

          <button
            type="button"
            disabled={!canLevelUp}
            onClick={onChallengeNextLevel}
            className="cp-btn-secondary inline-flex cursor-pointer items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium disabled:opacity-45"
          >
            <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Défier le niveau supérieur</span>
          </button>
        </div>
      </div>
    </section>
  );
}
