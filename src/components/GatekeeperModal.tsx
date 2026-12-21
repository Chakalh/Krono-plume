import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  KeyRound,
  Lightbulb,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EraId, SpellingWord } from '../types';
import { ERA_MAP } from '../data/eras';
import { ERA_READING_RITUALS } from '../data/challenges/readingRituals';
import { playChime } from '../engine/sound';
import { useSpeech } from '../hooks/useSpeech';

interface GatekeeperModalProps {
  eraId: EraId;
  timeKeys: number;
  speechRate: number;
  voiceHelpEnabled: boolean;
  soundEnabled: boolean;
  spellingWords: SpellingWord[];
  onClose: () => void;
  onUnlock: (eraId: EraId, usedTimeKey: boolean) => void;
}

function normalizeWord(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[.,;:!?«»"'’]/g, '');
}

function stripAccents(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function GatekeeperModal({
  eraId,
  timeKeys,
  speechRate,
  voiceHelpEnabled,
  soundEnabled,
  spellingWords,
  onClose,
  onUnlock,
}: GatekeeperModalProps) {
  const era = ERA_MAP[eraId];
  const ritual = ERA_READING_RITUALS[eraId];
  const speech = useSpeech(speechRate);

  // If the parent added an unmastered word for this era, feature it in step 2!
  const customWord = useMemo(() => {
    const forEra = spellingWords.find((w) => w.eraId === eraId && !w.mastered);
    return forEra ?? null;
  }, [spellingWords, eraId]);

  const targetWord = customWord ? customWord.word : ritual.unlockWord;
  const wordHint = customWord
    ? `Mot ajouté par ton parent / enseignant (${targetWord.length} lettres, commence par « ${targetWord[0]} »).`
    : ritual.unlockWordHint;

  const [step, setStep] = useState<1 | 2>(1);
  const [readConfirmed, setReadConfirmed] = useState(false);
  const [qcmChoice, setQcmChoice] = useState<number | null>(null);
  const [qcmFeedback, setQcmFeedback] = useState('');
  const [wordInput, setWordInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [wordFeedback, setWordFeedback] = useState('');
  const [unlockedDone, setUnlockedDone] = useState(false);

  const handleSelectOption = (idx: number) => {
    setQcmChoice(idx);
    if (idx === ritual.correctIndex) {
      if (soundEnabled) playChime('success');
      setQcmFeedback('Exact ! Tu as bien compris le passage.');
    } else {
      if (soundEnabled) playChime('try_again');
      setQcmFeedback('Relis ou réécoute la phrase tranquillement, puis choisis une autre réponse.');
    }
  };

  const handleCheckWord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = normalizeWord(wordInput);
    const cleanTarget = normalizeWord(targetWord);

    if (!cleanInput) return;

    if (cleanInput === cleanTarget) {
      if (soundEnabled) playChime('level_up');
      setWordFeedback('Parfait ! Le gardien t’ouvre le passage.');
      setUnlockedDone(true);
      return;
    }

    if (stripAccents(cleanInput) === stripAccents(cleanTarget)) {
      if (soundEnabled) playChime('try_again');
      setShowHint(true);
      setWordFeedback('Presque ! Vérifie bien les accents sur ce mot.');
      return;
    }

    if (soundEnabled) playChime('try_again');
    setShowHint(true);
    setWordFeedback('Pas tout à fait. Écoute le mot lentement et utilise l’indice ci-dessous.');
  };

  const canGoStep2 = readConfirmed && qcmChoice === ritual.correctIndex;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(20, 18, 15, 0.55)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gatekeeper-title"
    >
      <div
        className="cp-card max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 sm:p-7"
        style={{ backgroundColor: 'var(--cp-surface)' }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
              {ritual.guardianTitle} · {era.shortTitle}
            </p>
            <h2
              id="gatekeeper-title"
              className="font-display mt-1 text-2xl font-semibold"
              style={{ color: 'var(--cp-ink)' }}
            >
              {unlockedDone ? 'Époque débloquée !' : `Ouvrir le chapitre « ${era.shortTitle} »`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="cursor-pointer rounded-lg p-1.5 transition-opacity hover:opacity-70"
            style={{ color: 'var(--cp-ink-muted)' }}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Step indicator */}
        {!unlockedDone && (
          <div className="mt-4 flex items-center gap-3 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
            <span
              className={step === 1 ? 'font-semibold' : ''}
              style={{ color: step === 1 ? 'var(--cp-accent)' : 'var(--cp-success)' }}
            >
              1. Lecture & compréhension
            </span>
            <span aria-hidden="true">→</span>
            <span
              className={step === 2 ? 'font-semibold' : ''}
              style={{ color: step === 2 ? 'var(--cp-accent)' : 'var(--cp-ink-soft)' }}
            >
              2. Mot de passage
            </span>
          </div>
        )}

        {unlockedDone ? (
          <div className="mt-6 space-y-5">
            <div
              className="rounded-xl border p-5"
              style={{
                backgroundColor: 'var(--cp-success-soft)',
                borderColor: 'var(--cp-success)',
              }}
            >
              <p className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--cp-success)' }}>
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>{ritual.unlockRewardText}</span>
              </p>
              <p className="mt-2 text-xs font-medium" style={{ color: 'var(--cp-ink)' }}>
                Récompense du gardien : +50 XP · +30 Plumes d’or · +1 Coffre d’époque
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUnlock(eraId, false)}
              className="cp-btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-2 px-5 py-3 text-sm font-semibold"
            >
              <span>Entrer dans {era.shortTitle}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : step === 1 ? (
          <div className="mt-5 space-y-5">
            {/* Reading card */}
            <div
              className="rounded-xl border p-5"
              style={{
                backgroundColor: 'var(--cp-surface-subtle)',
                borderColor: 'var(--cp-border)',
              }}
            >
              <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-soft)' }}>
                Lis cette phrase à voix haute (ou écoute-la d’abord) :
              </p>
              <p className="font-display mt-2 text-lg leading-relaxed" style={{ color: 'var(--cp-ink)' }}>
                « {ritual.sentenceToRead} »
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {voiceHelpEnabled && speech.canSpeak && (
                  <button
                    type="button"
                    onClick={() =>
                      speech.isSpeaking
                        ? speech.stopSpeaking()
                        : speech.speak(ritual.sentenceToRead)
                    }
                    className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  >
                    {speech.isSpeaking ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Arrêter</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Écouter la phrase</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled && !readConfirmed) playChime('click');
                    setReadConfirmed(true);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
                  style={
                    readConfirmed
                      ? {
                          backgroundColor: 'var(--cp-success-soft)',
                          borderColor: 'var(--cp-success)',
                          color: 'var(--cp-success)',
                        }
                      : {
                          backgroundColor: 'var(--cp-surface)',
                          borderColor: 'var(--cp-border-strong)',
                          color: 'var(--cp-ink)',
                        }
                  }
                >
                  <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{readConfirmed ? 'Phrase lue ✓' : 'Je l’ai lue à voix haute'}</span>
                </button>

                {voiceHelpEnabled && speech.canListen && !readConfirmed && (
                  <button
                    type="button"
                    onClick={() =>
                      speech.isListening
                        ? speech.stopListening()
                        : speech.startListening(() => setReadConfirmed(true))
                    }
                    className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                    style={speech.isListening ? { color: 'var(--cp-danger)' } : undefined}
                  >
                    {speech.isListening ? (
                      <>
                        <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Arrêter</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Lire au micro</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Comprehension check */}
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
                {ritual.comprehensionQuestion}
              </p>
              <div className="mt-2.5 space-y-2">
                {ritual.options.map((opt, idx) => {
                  const chosen = qcmChoice === idx;
                  const isCorrect = idx === ritual.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-colors"
                      style={
                        chosen && isCorrect
                          ? {
                              backgroundColor: 'var(--cp-success-soft)',
                              borderColor: 'var(--cp-success)',
                              color: 'var(--cp-ink)',
                            }
                          : chosen && !isCorrect
                            ? {
                                backgroundColor: 'var(--cp-danger-soft)',
                                borderColor: 'var(--cp-danger)',
                                color: 'var(--cp-ink)',
                              }
                            : {
                                backgroundColor: 'var(--cp-surface)',
                                borderColor: 'var(--cp-border)',
                                color: 'var(--cp-ink)',
                              }
                      }
                    >
                      <span>{opt}</span>
                      {chosen && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--cp-success)' }} aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
              {qcmFeedback && (
                <p
                  className="mt-2 text-xs font-medium"
                  style={{ color: qcmChoice === ritual.correctIndex ? 'var(--cp-success)' : 'var(--cp-amber)' }}
                >
                  {qcmFeedback}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--cp-border)' }}>
              {timeKeys > 0 ? (
                <button
                  type="button"
                  onClick={() => onUnlock(eraId, true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
                  style={{ color: 'var(--cp-amber)' }}
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ouvrir avec 1 Clé du Temps ({timeKeys})</span>
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                disabled={!canGoStep2}
                onClick={() => setStep(2)}
                className="cp-btn-primary inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-sm font-semibold"
              >
                <span>Passer au mot de passage</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCheckWord} className="mt-5 space-y-5">
            <div
              className="rounded-xl border p-5"
              style={{
                backgroundColor: 'var(--cp-surface-subtle)',
                borderColor: 'var(--cp-border)',
              }}
            >
              <p className="text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
                Écris le mot de passage pour ouvrir « {era.shortTitle} »
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                {customWord
                  ? 'Écoute ce mot choisi pour toi et écris-le sans erreur.'
                  : 'Écoute le mot ou utilise l’indice pour l’écrire correctement.'}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {voiceHelpEnabled && speech.canSpeak && (
                  <button
                    type="button"
                    onClick={() => speech.speak(targetWord)}
                    className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Écouter le mot</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
                  style={{ borderColor: 'var(--cp-amber)', color: 'var(--cp-amber)' }}
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showHint ? 'Masquer l’indice' : 'Voir un indice'}</span>
                </button>
              </div>

              {showHint && (
                <p
                  className="mt-3 rounded-lg border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--cp-amber-soft)',
                    borderColor: 'color-mix(in srgb, var(--cp-amber) 35%, var(--cp-border))',
                    color: 'var(--cp-ink)',
                  }}
                >
                  {wordHint}
                </p>
              )}

              <input
                type="text"
                value={wordInput}
                onChange={(e) => setWordInput(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="Écris le mot ici…"
                className="mt-4 w-full rounded-xl border px-4 py-3 text-base outline-none"
                style={{
                  backgroundColor: 'var(--cp-surface)',
                  borderColor: 'var(--cp-border-strong)',
                  color: 'var(--cp-ink)',
                }}
              />

              {wordFeedback && (
                <p className="mt-2 text-xs font-medium" style={{ color: 'var(--cp-amber)' }}>
                  {wordFeedback}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="cp-btn-secondary cursor-pointer px-4 py-2 text-xs font-medium"
              >
                ← Revoir la phrase
              </button>

              <button
                type="submit"
                disabled={wordInput.trim().length === 0}
                className="cp-btn-primary inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-sm font-semibold"
              >
                <span>Vérifier et débloquer</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
