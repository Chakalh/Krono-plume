import { useState } from 'react';
import { EraMeta } from '../types';

interface EraImageProps {
  era: EraMeta;
  className?: string;
}

export function EraImage({ era, className = '' }: EraImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-4 text-center ${className}`}
        style={{
          background: `linear-gradient(135deg, var(--cp-surface-subtle) 0%, color-mix(in srgb, ${era.accentColor} 18%, var(--cp-surface)) 100%)`,
          color: 'var(--cp-ink)',
        }}
        role="img"
        aria-label={era.title}
      >
        <span className="font-mono-num text-xs font-medium opacity-70">{era.dateRange}</span>
        <span className="font-display mt-1 text-base font-semibold">{era.shortTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={era.imageUrl}
      alt={`Illustration de la période ${era.title}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
