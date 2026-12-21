import { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  focusMode: boolean;
  onNavigate: (view: AppView) => void;
  onToggleFocus: () => void;
}

export function Header({ activeView, focusMode, onNavigate, onToggleFocus }: HeaderProps) {
  const navItems: { view: AppView; label: string }[] = [
    { view: 'timeline', label: 'Frise' },
    { view: 'minecraft', label: 'Aventure' },
    { view: 'badges', label: 'Récompenses' },
    { view: 'parents', label: 'Parents' },
  ];

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-sm"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--cp-bg) 92%, transparent)',
        borderColor: 'var(--cp-border)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('timeline')}
          className="font-display cursor-pointer whitespace-nowrap shrink-0 text-xl font-semibold tracking-tight"
          style={{ color: 'var(--cp-ink)' }}
        >
          ChronoPlume
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav aria-label="Navigation principale" className="flex items-center gap-6">
          {navItems.map((item) => {
            const isActive =
              activeView === item.view ||
              (item.view === 'timeline' && (activeView === 'exercise' || activeView === 'summary'));
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className="cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors"
                style={{
                  color: isActive ? 'var(--cp-ink)' : 'var(--cp-ink-muted)',
                  borderColor: isActive ? 'var(--cp-accent)' : 'transparent',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Focus / Calm toggle */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleFocus}
            aria-pressed={focusMode}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors"
            style={
              focusMode
                ? {
                    backgroundColor: 'var(--cp-accent)',
                    borderColor: 'var(--cp-accent)',
                    color: '#ffffff',
                  }
                : {
                    backgroundColor: 'var(--cp-surface)',
                    borderColor: 'var(--cp-border-strong)',
                    color: 'var(--cp-ink)',
                  }
            }
          >
            {focusMode ? 'Mode Focus actif' : 'Mode Focus'}
          </button>
        </div>
      </div>
    </header>
  );
}
