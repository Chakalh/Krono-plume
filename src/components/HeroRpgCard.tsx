import { useState } from 'react';
import { ChevronDown, ChevronUp, Feather, KeyRound, Shield } from 'lucide-react';
import { AppState, HERO_CLASSES, HeroClassId } from '../types';
import { RELICS } from '../data/rewards';

interface HeroRpgCardProps {
  state: AppState;
  onChangeHeroClass: (heroClass: HeroClassId) => void;
}

const HERO_ORDER: HeroClassId[] = ['scribe', 'eclaireur', 'conteur'];

export function HeroRpgCard({ state, onChangeHeroClass }: HeroRpgCardProps) {
  const [expanded, setExpanded] = useState(false);

  const hero = HERO_CLASSES[state.heroClass] ?? HERO_CLASSES.scribe;
  const rpgLevel = Math.floor(state.xp / 120) + 1;
  const xpInLevel = state.xp % 120;
  const xpPct = Math.min(100, Math.round((xpInLevel / 120) * 100));

  const latestRelicId = state.unlockedRelics[state.unlockedRelics.length - 1];
  const latestRelic = latestRelicId
    ? RELICS.find((r) => r.id === latestRelicId) ?? null
    : null;

  return (
    <div
      className="cp-card mt-5 px-5 py-4"
      style={{
        backgroundColor: 'var(--cp-surface)',
        borderColor: 'var(--cp-border)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <div
            className="font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white"
            style={{ backgroundColor: hero.accentColor }}
            aria-hidden="true"
          >
            {hero.code}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-display text-base font-semibold" style={{ color: 'var(--cp-ink)' }}>
                {hero.title}
              </span>
              <span className="font-mono-num text-xs font-semibold" style={{ color: hero.accentColor }}>
                Niv. RPG {rpgLevel}
              </span>
              <span className="text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
                · {hero.shortRole}
              </span>
            </div>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
              Bonus actif : {hero.bonusLabel}
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <div
                className="h-1.5 w-36 overflow-hidden rounded-full sm:w-44"
                style={{ backgroundColor: 'var(--cp-surface-subtle)' }}
                role="progressbar"
                aria-valuenow={xpInLevel}
                aria-valuemin={0}
                aria-valuemax={120}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(4, xpPct)}%`, backgroundColor: hero.accentColor }}
                />
              </div>
              <span className="font-mono-num text-[11px]" style={{ color: 'var(--cp-ink-soft)' }}>
                {xpInLevel}/120 XP
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <div className="flex items-center gap-1.5" title="Plumes d’or disponibles">
            <Feather className="h-3.5 w-3.5" style={{ color: 'var(--cp-amber)' }} aria-hidden="true" />
            <span className="font-mono-num font-semibold" style={{ color: 'var(--cp-ink)' }}>
              {state.goldFeathers}
            </span>
            <span style={{ color: 'var(--cp-ink-soft)' }}>Plumes</span>
          </div>

          <div className="flex items-center gap-1.5" title="Clés du Temps pour débloquer une époque">
            <KeyRound className="h-3.5 w-3.5" style={{ color: 'var(--cp-accent)' }} aria-hidden="true" />
            <span className="font-mono-num font-semibold" style={{ color: 'var(--cp-ink)' }}>
              {state.timeKeys}
            </span>
            <span style={{ color: 'var(--cp-ink-soft)' }}>Clé{state.timeKeys > 1 ? 's' : ''}</span>
          </div>

          {latestRelic && (
            <div className="hidden items-center gap-1.5 sm:flex" title="Dernière relique équipée">
              <Shield className="h-3.5 w-3.5" style={{ color: 'var(--cp-success)' }} aria-hidden="true" />
              <span className="max-w-[160px] truncate" style={{ color: 'var(--cp-ink-muted)' }}>
                {latestRelic.title}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap font-medium underline-offset-4 hover:underline"
            style={{ color: 'var(--cp-accent)' }}
          >
            <span>Changer de rôle</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div
          className="mt-4 grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-3"
          style={{ borderColor: 'var(--cp-border)' }}
        >
          {HERO_ORDER.map((id) => {
            const def = HERO_CLASSES[id];
            const selected = state.heroClass === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onChangeHeroClass(id);
                  setExpanded(false);
                }}
                className="flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors"
                style={
                  selected
                    ? {
                        backgroundColor: 'var(--cp-accent-soft)',
                        borderColor: def.accentColor,
                      }
                    : {
                        backgroundColor: 'var(--cp-surface)',
                        borderColor: 'var(--cp-border)',
                      }
                }
              >
                <span
                  className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white"
                  style={{ backgroundColor: def.accentColor }}
                  aria-hidden="true"
                >
                  {def.code}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
                    {def.title}
                  </span>
                  <span className="block text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                    {def.shortRole}
                  </span>
                  <span className="mt-1 block text-[11px] font-medium" style={{ color: def.accentColor }}>
                    {def.bonusLabel}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
