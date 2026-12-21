import { useState } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { SCHOOL_LEVEL_LABELS, SchoolLevel } from '../types';
import { ERA_MAP } from '../data/eras';
import { EraImage } from './EraImage';

interface OnboardingViewProps {
  initialName: string;
  initialSchoolLevel: SchoolLevel;
  onComplete: (name: string, schoolLevel: SchoolLevel) => void;
  onStartCalibration: (name: string, schoolLevel: SchoolLevel) => void;
}

const LEVELS: SchoolLevel[] = ['cp_ce1', 'ce2_cm2', 'college', 'lycee'];

export function OnboardingView({
  initialName,
  initialSchoolLevel,
  onComplete,
  onStartCalibration,
}: OnboardingViewProps) {
  const [name, setName] = useState(initialName);
  const [level, setLevel] = useState<SchoolLevel>(initialSchoolLevel);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left: Calm introduction & controls */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
            Français et histoire · Micro-sessions calmes de 3 à 5 min
          </p>
          <h1
            className="font-display mt-3 text-4xl font-semibold leading-tight sm:text-5xl"
            style={{ color: 'var(--cp-ink)' }}
          >
            Écrire l’histoire, une phrase claire à la fois.
          </h1>
          <p className="mt-4 max-w-xl text-base" style={{ color: 'var(--cp-ink-muted)' }}>
            Progresse en grammaire, ponctuation et culture historique dans un espace apaisé,
            sans chronomètre stressant, avec lecture audio et dictée vocale optionnelles.
          </p>

          <div className="mt-8 space-y-6">
            <div>
              <label
                htmlFor="student-name"
                className="block text-sm font-medium"
                style={{ color: 'var(--cp-ink)' }}
              >
                Prénom (facultatif)
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. : Camille"
                className="mt-2 w-full max-w-xs rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-colors"
                style={{
                  backgroundColor: 'var(--cp-surface)',
                  borderColor: 'var(--cp-border-strong)',
                  color: 'var(--cp-ink)',
                }}
              />
            </div>

            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--cp-ink)' }}>
                Choisis ton niveau scolaire
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {LEVELS.map((key) => {
                  const info = SCHOOL_LEVEL_LABELS[key];
                  const active = level === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setLevel(key)}
                      className="cursor-pointer rounded-xl border px-4 py-3 text-left transition-colors"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--cp-accent-soft)',
                              borderColor: 'var(--cp-accent)',
                              color: 'var(--cp-ink)',
                            }
                          : {
                              backgroundColor: 'var(--cp-surface)',
                              borderColor: 'var(--cp-border)',
                              color: 'var(--cp-ink)',
                            }
                      }
                    >
                      <span className="block text-sm font-semibold">{info.label}</span>
                      <span
                        className="mt-0.5 block text-xs"
                        style={{ color: 'var(--cp-ink-muted)' }}
                      >
                        {info.sub} · Niveau {info.defaultChallengeLevel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onComplete(name.trim(), level)}
                className="cp-btn-primary inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-3 text-sm font-semibold"
              >
                <span>Découvrir la frise</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onStartCalibration(name.trim(), level)}
                className="cp-btn-secondary inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-3 text-sm font-medium"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Test rapide (2 défis)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Calm museum artwork preview */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div className="cp-card overflow-hidden">
            <EraImage era={ERA_MAP.renaissance} className="aspect-[4/3] w-full lg:h-80" />
            <div className="p-5">
              <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
                6 époques · 96 défis progressifs
              </p>
              <p className="font-display mt-1 text-lg font-semibold" style={{ color: 'var(--cp-ink)' }}>
                De la Préhistoire au monde contemporain
              </p>
              <p className="mt-1.5 text-sm" style={{ color: 'var(--cp-ink-muted)' }}>
                Histoire de France, francophonie et grands repères mondiaux, réunis dans une frise
                claire et apaisante.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
