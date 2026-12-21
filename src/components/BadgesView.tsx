import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Feather,
  Flame,
  Gift,
  Palette,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { AppState, TROPHY_DEFINITIONS, getPlumeRank } from '../types';
import { ERA_MAP, ERAS } from '../data/eras';
import {
  MINI_QUESTS,
  NOTEBOOK_THEMES,
  RELICS,
  RELIC_RARITY_LABELS,
} from '../data/rewards';
import { computeMiniQuestProgress } from '../engine/storage';
import { playChime } from '../engine/sound';
import { EraImage } from './EraImage';

interface BadgesViewProps {
  state: AppState;
  onExploreEra: (eraId: (typeof ERAS)[number]['id']) => void;
  onOpenChest: () => { relicId: string | null; bonusFeathers: number };
  onBuyRelic: (relicId: string, cost: number) => void;
  onSelectOrBuyTheme: (themeId: string, cost: number) => void;
  onClaimQuest: (questId: string, rewardFeathers: number, rewardXp: number) => void;
}

export function BadgesView({
  state,
  onExploreEra,
  onOpenChest,
  onBuyRelic,
  onSelectOrBuyTheme,
  onClaimQuest,
}: BadgesViewProps) {
  const [chestFeedback, setChestFeedback] = useState<string | null>(null);
  const unlockedBadgesCount = ERAS.filter((e) => state.eraProgress[e.id].badgeUnlocked).length;
  const rank = getPlumeRank(state.xp);
  const unlockedTrophies = new Set(state.unlockedTrophies);
  const unlockedRelics = new Set(state.unlockedRelics);
  const questProgress = computeMiniQuestProgress(state);

  const handleOpenChestHere = () => {
    const res = onOpenChest();
    if (state.focusSettings.soundEnabled) playChime('level_up');
    if (res.relicId) {
      const r = RELICS.find((item) => item.id === res.relicId);
      setChestFeedback(`Découverte : ${r?.title ?? 'Relique'} (+${res.bonusFeathers} Plumes d’or)`);
    } else if (res.bonusFeathers > 0) {
      setChestFeedback(`Coffre bonus : +${res.bonusFeathers} Plumes d’or !`);
    }
    window.setTimeout(() => setChestFeedback(null), 5000);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Plume Rank + Gold Feathers + Chest Bank */}
      <div className="cp-card p-6 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
              Grade {rank.current.id.replace('r', '')}/10 ·{' '}
              <span className="font-mono-num">{unlockedRelics.size}</span>/12 reliques ·{' '}
              <span className="font-mono-num">{unlockedBadgesCount}</span>/6 badges ·{' '}
              <span className="font-mono-num">{unlockedTrophies.size}</span>/{TROPHY_DEFINITIONS.length} trophées
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
              {rank.current.title}
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--cp-ink-muted)' }}>
              {rank.current.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-right">
            <div>
              <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Plumes d’or</p>
              <p className="font-mono-num inline-flex items-center gap-1 text-xl font-semibold" style={{ color: 'var(--cp-amber)' }}>
                <Feather className="h-4 w-4" aria-hidden="true" />
                {state.goldFeathers}
              </p>
            </div>
            {state.streakDays > 0 && (
              <div>
                <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Série calme</p>
                <p className="font-mono-num inline-flex items-center gap-1 text-xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
                  <Flame className="h-4 w-4" style={{ color: 'var(--cp-amber)' }} aria-hidden="true" />
                  {state.streakDays} j.
                </p>
              </div>
            )}
            <div>
              <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Expérience</p>
              <p className="font-mono-num text-xl font-semibold" style={{ color: 'var(--cp-accent)' }}>
                {state.xp} XP
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
            <span>Progression vers le grade suivant</span>
            <span className="font-mono-num">
              {rank.next ? `${state.xp} / ${rank.next.minXp} XP → ${rank.next.title}` : 'Grade maximal atteint'}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--cp-surface-subtle)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.max(5, rank.progressPct)}%`, backgroundColor: 'var(--cp-accent)' }}
            />
          </div>
        </div>

        {/* Chest quick opener */}
        {(state.chestsAvailable > 0 || chestFeedback) && (
          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3"
            style={{
              backgroundColor: 'var(--cp-amber-soft)',
              borderColor: 'color-mix(in srgb, var(--cp-amber) 45%, var(--cp-border))',
            }}
          >
            <div className="flex items-center gap-2.5 text-sm">
              <Gift className="h-5 w-5 shrink-0" style={{ color: 'var(--cp-amber)' }} aria-hidden="true" />
              <span style={{ color: 'var(--cp-ink)' }}>
                {chestFeedback
                  ? chestFeedback
                  : `Tu as ${state.chestsAvailable} coffre${state.chestsAvailable > 1 ? 's' : ''} d’époque à ouvrir !`}
              </span>
            </div>
            {state.chestsAvailable > 0 && (
              <button
                type="button"
                onClick={handleOpenChestHere}
                className="cp-btn-primary cursor-pointer whitespace-nowrap px-4 py-2 text-xs font-semibold"
                style={{ backgroundColor: 'var(--cp-amber)' }}
              >
                Ouvrir 1 coffre
              </button>
            )}
          </div>
        )}
      </div>

      {/* Mini-quests / Missions */}
      <div className="mt-9">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
            Missions à récompenses
          </h2>
          <span className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
            Des objectifs courts pour gagner des Plumes d’or et de l’XP
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {MINI_QUESTS.map((q) => {
            const prog = questProgress.find((p) => p.id === q.id)!;
            const pct = Math.round((prog.progress / prog.target) * 100);
            return (
              <div
                key={q.id}
                className="cp-card flex flex-col justify-between p-4"
                style={
                  prog.claimed
                    ? { backgroundColor: 'var(--cp-success-soft)', borderColor: 'var(--cp-success)' }
                    : undefined
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
                      {q.title}
                    </span>
                    <span className="font-mono-num text-[11px]" style={{ color: 'var(--cp-amber)' }}>
                      +{q.rewardFeathers} Pl. · +{q.rewardXp} XP
                    </span>
                  </div>
                  <p className="mt-1 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                    {q.goalLabel}
                  </p>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--cp-ink-soft)' }}>
                    <span className="font-mono-num">
                      {prog.progress} / {prog.target}
                    </span>
                    {prog.claimed ? (
                      <span style={{ color: 'var(--cp-success)' }}>Récupérée</span>
                    ) : prog.completed ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (state.focusSettings.soundEnabled) playChime('level_up');
                          onClaimQuest(q.id, q.rewardFeathers, q.rewardXp);
                        }}
                        className="cursor-pointer font-semibold underline underline-offset-2"
                        style={{ color: 'var(--cp-accent)' }}
                      >
                        Récupérer →
                      </button>
                    ) : (
                      <span>En cours</span>
                    )}
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--cp-surface-subtle)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: prog.completed ? 'var(--cp-success)' : 'var(--cp-accent)',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Museum of 12 Collectible Relics */}
      <div className="mt-10">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
            Musée des 12 reliques historiques
          </h2>
          <span className="text-xs font-mono-num" style={{ color: 'var(--cp-ink-muted)' }}>
            {unlockedRelics.size} / 12 exposées
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RELICS.map((relic) => {
            const owned = unlockedRelics.has(relic.id);
            const era = ERA_MAP[relic.eraId];
            const rarityInfo = RELIC_RARITY_LABELS[relic.rarity];
            const canAfford = state.goldFeathers >= relic.cost;

            return (
              <div
                key={relic.id}
                className="flex flex-col justify-between rounded-xl border p-4"
                style={
                  owned
                    ? {
                        backgroundColor: 'var(--cp-surface)',
                        borderColor: era.accentColor,
                      }
                    : {
                        backgroundColor: 'var(--cp-surface)',
                        borderColor: 'var(--cp-border)',
                      }
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono-num flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold"
                      style={
                        owned
                          ? { backgroundColor: era.accentColor, color: '#ffffff' }
                          : { backgroundColor: 'var(--cp-surface-subtle)', color: 'var(--cp-ink-soft)' }
                      }
                    >
                      {relic.shortCode}
                    </span>
                    <span className="text-[11px] font-medium" style={{ color: rarityInfo.color }}>
                      {rarityInfo.label}
                    </span>
                  </div>
                  <p
                    className="font-display mt-3 text-base font-semibold"
                    style={{ color: owned ? 'var(--cp-ink)' : 'var(--cp-ink-muted)' }}
                  >
                    {relic.title}
                  </p>
                  <p className="mt-0.5 text-[11px] font-mono-num" style={{ color: 'var(--cp-ink-soft)' }}>
                    {era.shortTitle} · {relic.dateLabel}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--cp-ink-muted)' }}>
                    {owned ? relic.description : 'Ouvre un coffre d’époque ou échange des Plumes d’or.'}
                  </p>
                </div>

                <div className="mt-3.5 border-t pt-3" style={{ borderColor: 'var(--cp-border)' }}>
                  {owned ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--cp-success)' }}>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Dans ta collection
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        if (state.focusSettings.soundEnabled) playChime('level_up');
                        onBuyRelic(relic.id, relic.cost);
                      }}
                      className="cp-btn-secondary inline-flex w-full cursor-pointer items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold disabled:opacity-45"
                    >
                      <Feather className="h-3.5 w-3.5" style={{ color: 'var(--cp-amber)' }} aria-hidden="true" />
                      <span>Débloquer · {relic.cost}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unlockable Calm Notebook Themes */}
      <div className="mt-10">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display inline-flex items-center gap-2 text-xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
            <Palette className="h-5 w-5" aria-hidden="true" />
            <span>Papiers de carnet à débloquer</span>
          </h2>
          <span className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
            Des ambiances douces pour personnaliser ton espace de lecture
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NOTEBOOK_THEMES.map((theme) => {
            const owned = state.unlockedThemes.includes(theme.id);
            const active = state.activeTheme === theme.id;
            const canAfford = state.goldFeathers >= theme.cost;

            return (
              <div
                key={theme.id}
                className="flex flex-col justify-between rounded-xl border p-4"
                style={{
                  backgroundColor: 'var(--cp-surface)',
                  borderColor: active ? 'var(--cp-accent)' : 'var(--cp-border)',
                  boxShadow: active ? '0 0 0 1px var(--cp-accent)' : undefined,
                }}
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-8 w-8 rounded-lg border"
                      style={{ backgroundColor: theme.swatchBg, borderColor: 'var(--cp-border-strong)' }}
                    />
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: theme.swatchAccent }}
                    />
                  </div>
                  <p className="font-display mt-3 text-base font-semibold" style={{ color: 'var(--cp-ink)' }}>
                    {theme.title}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                    {theme.description}
                  </p>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    disabled={!owned && !canAfford}
                    onClick={() => {
                      if (state.focusSettings.soundEnabled) playChime(owned ? 'click' : 'level_up');
                      onSelectOrBuyTheme(theme.id, theme.cost);
                    }}
                    className={
                      active
                        ? 'cp-btn-primary w-full cursor-pointer px-3 py-2 text-xs font-semibold'
                        : 'cp-btn-secondary w-full cursor-pointer px-3 py-2 text-xs font-semibold disabled:opacity-45'
                    }
                  >
                    {active ? 'Actif' : owned ? 'Choisir' : `Débloquer · ${theme.cost} Plumes`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Era badges grid */}
      <h2 className="font-display mt-10 text-xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
        Badges d’époque
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ERAS.map((era) => {
          const prog = state.eraProgress[era.id];
          return (
            <div key={era.id} className="cp-card overflow-hidden">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <EraImage
                  era={era}
                  className={`h-full w-full transition-opacity ${prog.badgeUnlocked ? 'opacity-100' : 'opacity-50 grayscale'}`}
                />
              </div>
              <div className="p-4">
                <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                  {era.shortTitle} · {era.dateRange}
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="font-display text-lg font-semibold" style={{ color: 'var(--cp-ink)' }}>
                    {era.badgeTitle}
                  </p>
                  {prog.badgeUnlocked && (
                    <Award className="h-5 w-5 shrink-0" style={{ color: 'var(--cp-success)' }} aria-label="Badge débloqué" />
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--cp-amber)' }} aria-hidden="true" />
                    {prog.sparks} étincelle{prog.sparks > 1 ? 's' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => onExploreEra(era.id)}
                    className="cursor-pointer font-medium underline-offset-4 hover:underline"
                    style={{ color: 'var(--cp-accent)' }}
                  >
                    {prog.badgeUnlocked ? 'Rejouer' : 'Explorer'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 18 Mastery Trophies */}
      <h2 className="font-display mt-10 text-xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
        18 trophées de maîtrise
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TROPHY_DEFINITIONS.map((t) => {
          const done = unlockedTrophies.has(t.id);
          return (
            <div
              key={t.id}
              className="flex items-start gap-3 rounded-xl border p-4 transition-colors"
              style={
                done
                  ? {
                      backgroundColor: 'var(--cp-success-soft)',
                      borderColor: 'var(--cp-success)',
                    }
                  : {
                      backgroundColor: 'var(--cp-surface)',
                      borderColor: 'var(--cp-border)',
                      opacity: 0.72,
                    }
              }
            >
              <Trophy
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: done ? 'var(--cp-success)' : 'var(--cp-ink-soft)' }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="flex items-center justify-between gap-2 text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
                  <span>{t.title}</span>
                  {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--cp-success)' }} aria-label="Obtenu" />}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--cp-ink-muted)' }}>
                  {t.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
