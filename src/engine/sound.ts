let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, startOffset: number, volume = 0.06) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Gentle, warm wooden-harp chimes tailored for ADHD-calm positive feedback */
export function playChime(kind: 'success' | 'try_again' | 'level_up' | 'click') {
  try {
    if (kind === 'click') {
      playTone(523.25, 0.08, 0, 0.03); // soft C5
    } else if (kind === 'success') {
      playTone(523.25, 0.24, 0, 0.055); // C5
      playTone(659.25, 0.28, 0.09, 0.05); // E5
    } else if (kind === 'level_up') {
      playTone(523.25, 0.24, 0, 0.05); // C5
      playTone(659.25, 0.24, 0.1, 0.05); // E5
      playTone(783.99, 0.42, 0.2, 0.06); // G5
    } else if (kind === 'try_again') {
      // Soft neutral reminder (never a harsh buzzer!)
      playTone(392.0, 0.2, 0, 0.035); // gentle G4
    }
  } catch {
    // Ignore audio errors silently
  }
}
