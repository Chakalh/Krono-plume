import { FocusSettings } from '../types';

interface FocusToolbarProps {
  settings: FocusSettings;
  allowGentleTimer: boolean;
  onChange: (patch: Partial<FocusSettings>) => void;
}

const SIZE_LABELS = ['95 %', '100 %', '112 %', '125 %'];

export function FocusToolbar({ settings, allowGentleTimer, onChange }: FocusToolbarProps) {
  if (!settings.focusMode) return null;

  return (
    <div
      className="border-b"
      style={{
        backgroundColor: 'var(--cp-surface-subtle)',
        borderColor: 'var(--cp-border)',
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 text-xs sm:px-6">
        <span style={{ color: 'var(--cp-ink-muted)' }}>
          Confort de lecture : police Atkinson Hyperlegible · contraste doux
        </span>

        <div className="flex flex-wrap items-center gap-5">
          {/* Font size */}
          <div className="flex items-center gap-2">
            <span style={{ color: 'var(--cp-ink-muted)' }}>Taille</span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  fontSizeStep: Math.max(0, settings.fontSizeStep - 1) as 0 | 1 | 2 | 3,
                })
              }
              disabled={settings.fontSizeStep === 0}
              className="cp-btn-secondary cursor-pointer px-2 py-0.5 font-mono-num text-xs disabled:opacity-40"
              aria-label="Réduire la taille du texte"
            >
              A−
            </button>
            <span className="font-mono-num w-10 text-center font-medium">
              {SIZE_LABELS[settings.fontSizeStep]}
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  fontSizeStep: Math.min(3, settings.fontSizeStep + 1) as 0 | 1 | 2 | 3,
                })
              }
              disabled={settings.fontSizeStep === 3}
              className="cp-btn-secondary cursor-pointer px-2 py-0.5 font-mono-num text-xs disabled:opacity-40"
              aria-label="Agrandir la taille du texte"
            >
              A+
            </button>
          </div>

          {/* Line height */}
          <button
            type="button"
            onClick={() => onChange({ lineHeightRelaxed: !settings.lineHeightRelaxed })}
            className="cursor-pointer whitespace-nowrap underline-offset-4 hover:underline"
            style={{ color: 'var(--cp-ink)' }}
          >
            Interligne : {settings.lineHeightRelaxed ? '1.8×' : '1.6×'}
          </button>

          {/* Audio speed */}
          <div className="flex items-center gap-1.5">
            <span style={{ color: 'var(--cp-ink-muted)' }}>Voix</span>
            {[0.8, 0.95, 1.1].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => onChange({ speechRate: rate })}
                className="cursor-pointer rounded px-1.5 py-0.5 font-mono-num transition-colors"
                style={
                  settings.speechRate === rate
                    ? { backgroundColor: 'var(--cp-accent)', color: '#fff' }
                    : { color: 'var(--cp-ink-muted)' }
                }
              >
                {rate.toFixed(2).replace(/0$/, '')}×
              </button>
            ))}
          </div>

          {/* Gentle chime toggle */}
          <button
            type="button"
            onClick={() => onChange({ soundEnabled: !settings.soundEnabled })}
            className="cursor-pointer whitespace-nowrap underline-offset-4 hover:underline"
            style={{ color: settings.soundEnabled ? 'var(--cp-accent)' : 'var(--cp-ink-muted)' }}
          >
            Sons doux : {settings.soundEnabled ? 'activés' : 'coupés'}
          </button>

          {/* Optional gentle timer */}
          {allowGentleTimer && (
            <button
              type="button"
              onClick={() => onChange({ showGentleTimer: !settings.showGentleTimer })}
              className="cursor-pointer whitespace-nowrap underline-offset-4 hover:underline"
              style={{ color: settings.showGentleTimer ? 'var(--cp-accent)' : 'var(--cp-ink-muted)' }}
            >
              Repère temps : {settings.showGentleTimer ? 'affiché' : 'masqué'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
