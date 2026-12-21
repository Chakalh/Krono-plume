import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Mic,
  MicOff,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AttemptRecord,
  Challenge,
  ChronologyEvent,
  DIFFICULTY_TIER_LABELS,
  EvaluationResult,
  OrderChallenge,
} from '../types';
import { ERA_MAP } from '../data/eras';
import { evaluateChallenge } from '../engine/evaluator';
import { playChime } from '../engine/sound';
import { useSpeech } from '../hooks/useSpeech';

interface ExerciseViewProps {
  challenges: Challenge[];
  isCalibration: boolean;
  isDailyQuest?: boolean;
  isWordQuiz?: boolean;
  voiceHelpEnabled: boolean;
  soundEnabled: boolean;
  speechRate: number;
  showGentleTimer: boolean;
  sessionTimeLimitMin: 0 | 10 | 15 | 20;
  onExit: () => void;
  onFinish: (attempts: AttemptRecord[], xpEarned: number, sparksEarned: number) => void;
}

const SCOPE_LABELS = {
  france: 'France',
  francophonie: 'Francophonie',
  monde: 'Monde',
};

function shuffleTokens(tokens: string[]): string[] {
  const arr = [...tokens];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure it's not accidentally already solved
  if (arr.every((t, i) => t === tokens[i]) && arr.length > 1) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function ExerciseView({
  challenges,
  isCalibration,
  isDailyQuest = false,
  isWordQuiz = false,
  voiceHelpEnabled,
  soundEnabled,
  speechRate,
  showGentleTimer,
  sessionTimeLimitMin,
  onExit,
  onFinish,
}: ExerciseViewProps) {
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [isSecondAttempt, setIsSecondAttempt] = useState(false);
  const [showScaffolding, setShowScaffolding] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Elapsed seconds (only shown subtly if showGentleTimer is true or parent set time limit warning)
  const [elapsedSec, setElapsedSec] = useState(0);

  // Interactive states per exercise type
  const [availableTokens, setAvailableTokens] = useState<string[]>([]);
  const [chosenTokens, setChosenTokens] = useState<string[]>([]);
  const [dragTokenIdx, setDragTokenIdx] = useState<number | null>(null);

  const [blankValues, setBlankValues] = useState<string[]>([]);
  const [availEvents, setAvailEvents] = useState<ChronologyEvent[]>([]);
  const [chosenEvents, setChosenEvents] = useState<ChronologyEvent[]>([]);
  const [qcmChoice, setQcmChoice] = useState<number | null>(null);
  const [qcmValidated, setQcmValidated] = useState(false);
  const [textValue, setTextValue] = useState('');
  const [sessionStreak, setSessionStreak] = useState(0);

  const speech = useSpeech(speechRate);
  const challenge = challenges[index];
  const era = ERA_MAP[challenge.eraId];
  const firstRenderRef = useRef(true);

  useEffect(() => {
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Reset local exercise state when challenge changes
  useEffect(() => {
    setEvaluation(null);
    setIsSecondAttempt(false);
    setShowScaffolding(false);
    setTextValue('');
    setQcmChoice(null);
    setQcmValidated(false);
    speech.stopSpeaking();
    speech.stopListening();
    speech.clearSpeechError();

    if (challenge.type === 'order') {
      setAvailableTokens(shuffleTokens((challenge as OrderChallenge).tokens));
      setChosenTokens([]);
      setAvailEvents([]);
      setChosenEvents([]);
    } else if (challenge.type === 'chronology') {
      const shuffled = [...challenge.events];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      setAvailEvents(shuffled);
      setChosenEvents([]);
      setAvailableTokens([]);
      setChosenTokens([]);
    } else if (challenge.type === 'fill_blank') {
      const blanksCount = challenge.sentenceTemplate.split('___').length - 1;
      setBlankValues(Array(blanksCount).fill(''));
      setAvailEvents([]);
      setChosenEvents([]);
    } else {
      setAvailableTokens([]);
      setChosenTokens([]);
      setBlankValues([]);
      setAvailEvents([]);
      setChosenEvents([]);
    }
    firstRenderRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge.id]);

  const timeLimitReached =
    sessionTimeLimitMin > 0 && elapsedSec >= sessionTimeLimitMin * 60;

  const formattedTime = useMemo(() => {
    const m = Math.floor(elapsedSec / 60);
    const s = elapsedSec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }, [elapsedSec]);

  const canSubmit = useMemo(() => {
    if (challenge.type === 'order') {
      return chosenTokens.length === challenge.correctOrder.length;
    }
    if (challenge.type === 'chronology') {
      return chosenEvents.length === challenge.events.length;
    }
    if (challenge.type === 'fill_blank') {
      return blankValues.every((v) => v.length > 0);
    }
    if (challenge.type === 'qcm_correct') {
      return qcmValidated && textValue.trim().length > 3;
    }
    if (challenge.type === 'spell_word') {
      return textValue.trim().length > 0;
    }
    return textValue.trim().length > 4;
  }, [challenge, chosenTokens, chosenEvents, blankValues, qcmValidated, textValue]);

  const handleValidate = async () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);

    const userResponse =
      challenge.type === 'order'
        ? chosenTokens.join(' ')
        : challenge.type === 'chronology'
          ? chosenEvents.map((e) => e.label).join(' → ')
          : challenge.type === 'fill_blank'
            ? blankValues.join(' / ')
            : textValue.trim();

    const result = await evaluateChallenge(challenge, {
      orderedTokens: chosenTokens,
      selectedBlanks: blankValues,
      orderedEventIds: chosenEvents.map((e) => e.id),
      qcmSelectedIndex: qcmChoice,
      textResponse: textValue,
    });

    if (soundEnabled) {
      if (result.score.total >= 80) playChime('level_up');
      else if (result.passed) playChime('success');
      else playChime('try_again');
    }

    if (result.score.total >= 75) setSessionStreak((s) => s + 1);
    else setSessionStreak(0);

    setEvaluation(result);
    if (result.needsScaffolding && !isSecondAttempt) {
      setShowScaffolding(true);
    }

    const record: AttemptRecord = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      challengeId: challenge.id,
      eraId: challenge.eraId,
      level: challenge.level,
      type: challenge.type,
      scope: challenge.scope,
      score: result.score,
      errorTags: result.errorTags,
      strengths: result.strengths,
      isSecondAttempt,
      userResponse,
    };

    // Replace previous first attempt of same challenge if this is an immediate 2nd retry
    setAttempts((prev) => {
      if (isSecondAttempt && prev.length > 0 && prev[prev.length - 1].challengeId === challenge.id) {
        return [...prev.slice(0, -1), record];
      }
      return [...prev, record];
    });
    setSubmitting(false);
  };

  const handleRetryImmediate = () => {
    setEvaluation(null);
    setIsSecondAttempt(true);
    setShowScaffolding(true);
    if (challenge.type === 'order') {
      setAvailableTokens(shuffleTokens(challenge.tokens));
      setChosenTokens([]);
    }
    if (challenge.type === 'chronology') {
      setAvailEvents([...challenge.events]);
      setChosenEvents([]);
    }
    if (challenge.type === 'fill_blank') {
      setBlankValues(Array(challenge.correctWords.length).fill(''));
    }
    if (challenge.type === 'spell_word') {
      setTextValue('');
    }
  };

  const handleNext = () => {
    if (index + 1 < challenges.length) {
      setIndex((i) => i + 1);
    } else {
      const xpEarned = attempts.reduce((sum, a) => sum + Math.max(15, Math.round(a.score.total * 0.45)), 0);
      const sparksEarned = attempts.filter((a) => a.score.total >= 75).length;
      onFinish(attempts, xpEarned, sparksEarned);
    }
  };

  const handlePickToken = (token: string, idx: number) => {
    setAvailableTokens((prev) => prev.filter((_, i) => i !== idx));
    setChosenTokens((prev) => [...prev, token]);
  };

  const handleRemoveChosen = (token: string, idx: number) => {
    setChosenTokens((prev) => prev.filter((_, i) => i !== idx));
    setAvailableTokens((prev) => [...prev, token]);
  };

  const handleDropReorder = (targetIdx: number) => {
    if (dragTokenIdx === null || dragTokenIdx === targetIdx) return;
    setChosenTokens((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(dragTokenIdx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
    setDragTokenIdx(null);
  };

  const handlePickWordBank = (word: string) => {
    const existingIdx = blankValues.indexOf(word);
    if (existingIdx !== -1) {
      setBlankValues((prev) => prev.map((v, i) => (i === existingIdx ? '' : v)));
      return;
    }
    const emptyIdx = blankValues.indexOf('');
    if (emptyIdx !== -1) {
      setBlankValues((prev) => prev.map((v, i) => (i === emptyIdx ? word : v)));
    }
  };

  const readAloudText = () => {
    if (challenge.type === 'spell_word') {
      if (speech.isSpeaking) {
        speech.stopSpeaking();
      } else {
        speech.speak(`${challenge.targetWord}. ${challenge.spokenSentence}`);
      }
      return;
    }
    const parts = [challenge.title, challenge.contextNote, challenge.instruction];
    if (challenge.type === 'qcm_correct' && qcmValidated) {
      parts.push(`Phrase à corriger : ${challenge.faultySentence}`);
    }
    if (speech.isSpeaking) {
      speech.stopSpeaking();
    } else {
      speech.speak(parts.join('. '));
    }
  };

  const progressPct = ((index + (evaluation ? 1 : 0)) / challenges.length) * 100;

  return (
    <section className="mx-auto max-w-3xl px-4 py-7 sm:px-6 sm:py-10">
      {/* Top quiet session bar */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-medium transition-opacity hover:opacity-75"
          style={{ color: 'var(--cp-ink-muted)' }}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{isCalibration ? 'Annuler le test' : 'Retour à la frise'}</span>
        </button>

        <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
          {showGentleTimer && (
            <span className="font-mono-num" aria-label="Temps écoulé">
              {formattedTime}
              {sessionTimeLimitMin > 0 ? ` / ${sessionTimeLimitMin}:00` : ''}
            </span>
          )}
          <span className="font-mono-num font-medium" style={{ color: 'var(--cp-ink)' }}>
            Défi {index + 1} / {challenges.length}
          </span>
        </div>
      </div>

      {/* Calm linear progress bar */}
      <div
        className="mb-7 h-1.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--cp-surface-subtle)' }}
        role="progressbar"
        aria-valuenow={Math.round(progressPct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${Math.max(8, progressPct)}%`,
            backgroundColor: 'var(--cp-accent)',
          }}
        />
      </div>

      {/* Parent session time limit gentle notice */}
      {timeLimitReached && (
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--cp-amber-soft)',
            borderColor: 'var(--cp-amber)',
            color: 'var(--cp-ink)',
          }}
        >
          <span>Pause conseillée : le temps prévu pour cette session est écoulé.</span>
          <button
            type="button"
            onClick={() => {
              const xpEarned = attempts.reduce((sum, a) => sum + Math.max(15, Math.round(a.score.total * 0.45)), 0);
              const sparksEarned = attempts.filter((a) => a.score.total >= 75).length;
              onFinish(attempts, xpEarned, sparksEarned);
            }}
            className="cursor-pointer font-semibold underline underline-offset-4"
            style={{ color: 'var(--cp-amber)' }}
          >
            Terminer maintenant
          </button>
        </div>
      )}

      {/* SINGLE FOCUSED TASK CARD */}
      <div className="cp-card p-6 sm:p-8">
        {/* Quiet unboxed metadata line */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
            <span>
              {isCalibration
                ? 'Test rapide'
                : isWordQuiz
                  ? `Quiz des Mots · ${era.shortTitle}`
                  : isDailyQuest
                    ? `Défi du jour · ${era.shortTitle}`
                    : era.shortTitle}
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono-num">{challenge.dateLabel}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{SCOPE_LABELS[challenge.scope]}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>
              Niv. {challenge.level}
              {challenge.difficultyTier ? ` · ${DIFFICULTY_TIER_LABELS[challenge.difficultyTier]}` : ''}
            </span>
            {sessionStreak >= 2 && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                <span style={{ color: 'var(--cp-amber)' }}>Série : {sessionStreak}</span>
              </>
            )}
          </p>

          {voiceHelpEnabled && speech.canSpeak && (
            <button
              type="button"
              onClick={readAloudText}
              className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-medium"
            >
              {speech.isSpeaking ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Arrêter</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Écouter la consigne</span>
                </>
              )}
            </button>
          )}
        </div>

        <h1
          className="font-display mt-3 text-2xl font-semibold sm:text-3xl"
          style={{ color: 'var(--cp-ink)' }}
        >
          {challenge.title}
        </h1>

        <p className="mt-2.5 text-sm sm:text-base" style={{ color: 'var(--cp-ink-muted)' }}>
          {challenge.contextNote}
        </p>

        <p
          className="mt-5 border-t pt-5 text-base font-semibold"
          style={{ borderColor: 'var(--cp-border)', color: 'var(--cp-ink)' }}
        >
          {challenge.instruction}
        </p>

        {/* --- TYPE 1: ORDER TOKENS (drag & drop + click) --- */}
        {challenge.type === 'order' && (
          <div className="mt-5 space-y-4">
            <div
              className="min-h-16 rounded-xl border p-3.5"
              style={{
                backgroundColor: 'var(--cp-surface-subtle)',
                borderColor: chosenTokens.length > 0 ? 'var(--cp-border-strong)' : 'var(--cp-border)',
              }}
              aria-label="Zone de construction de la phrase"
            >
              {chosenTokens.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--cp-ink-soft)' }}>
                  Clique sur les étiquettes ci-dessous dans l’ordre (ou glisse-les pour réorganiser).
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {chosenTokens.map((tok, i) => (
                    <button
                      key={`chosen-${i}-${tok}`}
                      type="button"
                      draggable={!evaluation}
                      onDragStart={() => setDragTokenIdx(i)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropReorder(i)}
                      onClick={() => !evaluation && handleRemoveChosen(tok, i)}
                      className="cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-medium transition-transform hover:-translate-y-0.5"
                      style={{
                        backgroundColor: 'var(--cp-accent-soft)',
                        borderColor: 'var(--cp-accent)',
                        color: 'var(--cp-ink)',
                      }}
                      title="Cliquer pour retirer ou glisser pour déplacer"
                    >
                      {tok}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {availableTokens.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {availableTokens.map((tok, i) => (
                  <button
                    key={`avail-${i}-${tok}`}
                    type="button"
                    disabled={Boolean(evaluation)}
                    onClick={() => handlePickToken(tok, i)}
                    className="cp-btn-secondary cursor-pointer px-3.5 py-2 text-sm font-medium"
                  >
                    {tok}
                  </button>
                ))}
              </div>
            )}

            {chosenTokens.length > 0 && !evaluation && (
              <button
                type="button"
                onClick={() => {
                  setAvailableTokens(shuffleTokens(challenge.tokens));
                  setChosenTokens([]);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs underline-offset-4 hover:underline"
                style={{ color: 'var(--cp-ink-muted)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tout remettre</span>
              </button>
            )}
          </div>
        )}

        {/* --- TYPE 1B: CHRONOLOGY ORDERING --- */}
        {challenge.type === 'chronology' && (
          <div className="mt-5 space-y-4">
            <div
              className="space-y-2 rounded-xl border p-4"
              style={{
                backgroundColor: 'var(--cp-surface-subtle)',
                borderColor: chosenEvents.length > 0 ? 'var(--cp-border-strong)' : 'var(--cp-border)',
              }}
            >
              <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-soft)' }}>
                Du plus ancien (1) au plus récent ({challenge.events.length})
              </p>
              {chosenEvents.length === 0 ? (
                <p className="py-2 text-sm" style={{ color: 'var(--cp-ink-soft)' }}>
                  Clique sur les événements ci-dessous dans l’ordre chronologique.
                </p>
              ) : (
                <div className="space-y-2 pt-1">
                  {chosenEvents.map((ev, i) => (
                    <button
                      key={ev.id}
                      type="button"
                      disabled={Boolean(evaluation)}
                      onClick={() => {
                        setChosenEvents((prev) => prev.filter((item) => item.id !== ev.id));
                        setAvailEvents((prev) => [...prev, ev]);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default"
                      style={{
                        backgroundColor: 'var(--cp-accent-soft)',
                        borderColor: 'var(--cp-accent)',
                        color: 'var(--cp-ink)',
                      }}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                          style={{ backgroundColor: 'var(--cp-accent)' }}
                        >
                          {i + 1}
                        </span>
                        <span className="font-medium">{ev.label}</span>
                      </span>
                      {evaluation && (
                        <span className="font-mono-num shrink-0 text-xs font-semibold" style={{ color: 'var(--cp-accent)' }}>
                          {ev.dateReveal}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {availEvents.length > 0 && (
              <div className="space-y-2">
                {availEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    disabled={Boolean(evaluation)}
                    onClick={() => {
                      if (soundEnabled) playChime('click');
                      setAvailEvents((prev) => prev.filter((item) => item.id !== ev.id));
                      setChosenEvents((prev) => [...prev, ev]);
                    }}
                    className="cp-btn-secondary flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm font-medium"
                  >
                    <span>{ev.label}</span>
                    <span className="text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
                      Placer →
                    </span>
                  </button>
                ))}
              </div>
            )}

            {chosenEvents.length > 0 && !evaluation && (
              <button
                type="button"
                onClick={() => {
                  setAvailEvents([...challenge.events]);
                  setChosenEvents([]);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs underline-offset-4 hover:underline"
                style={{ color: 'var(--cp-ink-muted)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tout remettre</span>
              </button>
            )}
          </div>
        )}

        {/* --- TYPE 2: FILL BLANK --- */}
        {challenge.type === 'fill_blank' && (
          <div className="mt-5 space-y-5">
            <div
              className="rounded-xl border p-5 text-lg leading-relaxed"
              style={{
                backgroundColor: 'var(--cp-surface-subtle)',
                borderColor: 'var(--cp-border)',
                color: 'var(--cp-ink)',
              }}
            >
              {challenge.sentenceTemplate.split('___').map((part, i, arr) => (
                <span key={i}>
                  {part}
                  {i < arr.length - 1 && (
                    <button
                      type="button"
                      disabled={Boolean(evaluation)}
                      onClick={() =>
                        setBlankValues((prev) => prev.map((v, idx) => (idx === i ? '' : v)))
                      }
                      className="mx-1.5 inline-flex min-w-24 cursor-pointer items-center justify-center rounded-md border-b-2 px-2.5 py-0.5 font-semibold transition-colors"
                      style={
                        blankValues[i]
                          ? {
                              backgroundColor: 'var(--cp-accent-soft)',
                              borderColor: 'var(--cp-accent)',
                              color: 'var(--cp-accent)',
                            }
                          : {
                              backgroundColor: 'var(--cp-surface)',
                              borderColor: 'var(--cp-border-strong)',
                              color: 'var(--cp-ink-soft)',
                            }
                      }
                    >
                      {blankValues[i] || '___'}
                    </button>
                  )}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                Banque de mots :
              </span>
              {challenge.wordBank.map((word) => {
                const used = blankValues.includes(word);
                return (
                  <button
                    key={word}
                    type="button"
                    disabled={Boolean(evaluation)}
                    onClick={() => handlePickWordBank(word)}
                    className="cursor-pointer rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors"
                    style={
                      used
                        ? {
                            backgroundColor: 'var(--cp-surface-subtle)',
                            borderColor: 'var(--cp-border)',
                            color: 'var(--cp-ink-soft)',
                            textDecoration: 'line-through',
                          }
                        : {
                            backgroundColor: 'var(--cp-surface)',
                            borderColor: 'var(--cp-border-strong)',
                            color: 'var(--cp-ink)',
                          }
                    }
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* --- TYPE 3: QCM + SENTENCE CORRECTION --- */}
        {challenge.type === 'qcm_correct' && (
          <div className="mt-5 space-y-6">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
                Étape 1 · Repère historique
              </p>
              <p className="mt-1 text-base font-medium" style={{ color: 'var(--cp-ink)' }}>
                {challenge.qcmQuestion}
              </p>
              <div className="mt-3 space-y-2">
                {challenge.qcmOptions.map((opt, idx) => {
                  const chosen = qcmChoice === idx;
                  const isCorrect = idx === challenge.qcmCorrectIndex;
                  let border = 'var(--cp-border)';
                  let bg = 'var(--cp-surface)';
                  if (qcmValidated) {
                    if (isCorrect) {
                      border = 'var(--cp-success)';
                      bg = 'var(--cp-success-soft)';
                    } else if (chosen) {
                      border = 'var(--cp-danger)';
                      bg = 'var(--cp-danger-soft)';
                    }
                  } else if (chosen) {
                    border = 'var(--cp-accent)';
                    bg = 'var(--cp-accent-soft)';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={qcmValidated}
                      onClick={() => {
                        setQcmChoice(idx);
                        setQcmValidated(true);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default"
                      style={{ backgroundColor: bg, borderColor: border, color: 'var(--cp-ink)' }}
                    >
                      <span>{opt}</span>
                      {qcmValidated && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--cp-success)' }} aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
              {qcmValidated && (
                <p className="mt-2.5 text-sm" style={{ color: qcmChoice === challenge.qcmCorrectIndex ? 'var(--cp-success)' : 'var(--cp-amber)' }}>
                  {challenge.qcmFeedback}
                </p>
              )}
            </div>

            {qcmValidated && (
              <div className="border-t pt-5" style={{ borderColor: 'var(--cp-border)' }}>
                <p className="text-sm font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
                  Étape 2 · Corrige la phrase ({challenge.errorFocus})
                </p>
                <div
                  className="mt-2 rounded-xl border px-4 py-3 text-base"
                  style={{
                    backgroundColor: 'var(--cp-surface-subtle)',
                    borderColor: 'var(--cp-border)',
                    color: 'var(--cp-ink)',
                  }}
                >
                  « {challenge.faultySentence} »
                </div>

                <div className="mt-3">
                  <textarea
                    rows={2}
                    value={textValue}
                    disabled={Boolean(evaluation)}
                    onChange={(e) => setTextValue(e.target.value)}
                    placeholder="Réécris ici la phrase corrigée…"
                    className="w-full rounded-xl border p-3.5 text-base outline-none transition-colors"
                    style={{
                      backgroundColor: 'var(--cp-surface)',
                      borderColor: 'var(--cp-border-strong)',
                      color: 'var(--cp-ink)',
                    }}
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      disabled={Boolean(evaluation)}
                      onClick={() => setTextValue(challenge.faultySentence)}
                      className="cursor-pointer underline-offset-4 hover:underline"
                      style={{ color: 'var(--cp-accent)' }}
                    >
                      Copier la phrase de départ dans la zone
                    </button>

                    {voiceHelpEnabled && speech.canListen && !evaluation && (
                      <button
                        type="button"
                        onClick={() =>
                          speech.isListening
                            ? speech.stopListening()
                            : speech.startListening((t) =>
                                setTextValue((prev) => (prev ? `${prev} ${t}` : t))
                              )
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 font-medium"
                        style={{ color: speech.isListening ? 'var(--cp-danger)' : 'var(--cp-accent)' }}
                      >
                        {speech.isListening ? (
                          <>
                            <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Arrêter la dictée</span>
                          </>
                        ) : (
                          <>
                            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Dicter ma phrase</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- TYPE 4 & 5: GUIDED / COMPLEX WRITING --- */}
        {(challenge.type === 'guided_write' || challenge.type === 'complex_write') && (
          <div className="mt-5 space-y-4">
            {/* Clean inline checklist of constraints (no candy pills!) */}
            <div
              className="rounded-xl border px-4 py-3.5 text-sm"
              style={{
                backgroundColor: 'var(--cp-surface-subtle)',
                borderColor: 'var(--cp-border)',
                color: 'var(--cp-ink)',
              }}
            >
              <p>
                <span className="font-semibold">Mots-clés attendus :</span>{' '}
                {challenge.requiredKeywords.join(', ')}
              </p>
              <p className="mt-1">
                <span className="font-semibold">Connecteur (au choix) :</span>{' '}
                {challenge.requiredConnectors.join(' · ')}
              </p>
              {challenge.type === 'complex_write' && (
                <p className="mt-1">
                  <span className="font-semibold">Temps imposé :</span> {challenge.tenseLabel}
                </p>
              )}
            </div>

            <textarea
              rows={3}
              value={textValue}
              disabled={Boolean(evaluation)}
              onChange={(e) => setTextValue(e.target.value)}
              placeholder="Écris ta phrase ici (majuscule au début, point à la fin)…"
              className="w-full rounded-xl border p-4 text-base outline-none transition-colors"
              style={{
                backgroundColor: 'var(--cp-surface)',
                borderColor: 'var(--cp-border-strong)',
                color: 'var(--cp-ink)',
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
              <span className="font-mono-num">
                {textValue.trim() ? textValue.trim().split(/\s+/).length : 0} mot(s) · conseillé : {challenge.minWords}+
              </span>

              {voiceHelpEnabled && speech.canListen && !evaluation && (
                <button
                  type="button"
                  onClick={() =>
                    speech.isListening
                      ? speech.stopListening()
                      : speech.startListening((t) =>
                          setTextValue((prev) => (prev ? `${prev} ${t}` : t))
                        )
                  }
                  className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  style={
                    speech.isListening
                      ? { borderColor: 'var(--cp-danger)', color: 'var(--cp-danger)' }
                      : undefined
                  }
                >
                  {speech.isListening ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Écoute en cours… arrêter</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Dictée vocale (optionnelle)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* --- TYPE 6: SPELL WORD (DICTÉE & LECTURE) --- */}
        {challenge.type === 'spell_word' && (
          <div className="mt-5 space-y-4">
            <div
              className="flex flex-wrap items-center gap-2.5 rounded-xl border p-4"
              style={{
                backgroundColor: 'var(--cp-surface-subtle)',
                borderColor: 'var(--cp-border)',
              }}
            >
              {voiceHelpEnabled && speech.canSpeak ? (
                <>
                  <button
                    type="button"
                    onClick={() => speech.speak(challenge.targetWord)}
                    className="cp-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Écouter le mot</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speech.speak(challenge.targetWord, 0.78)}
                    className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Vitesse lente (0.8×)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speech.speak(challenge.spokenSentence)}
                    className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Écouter la phrase</span>
                  </button>
                </>
              ) : (
                <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                  Indice : {challenge.scaffolding.reducedTemplate} ({challenge.targetWord.length} lettres)
                </p>
              )}
            </div>

            <input
              type="text"
              value={textValue}
              disabled={Boolean(evaluation)}
              onChange={(e) => setTextValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && canSubmit && !evaluation && !submitting) {
                  handleValidate();
                }
              }}
              autoComplete="off"
              spellCheck={false}
              placeholder="Écris le mot entendu ici…"
              className="w-full rounded-xl border px-4 py-3.5 text-lg font-medium outline-none transition-colors"
              style={{
                backgroundColor: 'var(--cp-surface)',
                borderColor: 'var(--cp-border-strong)',
                color: 'var(--cp-ink)',
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
              <span className="font-mono-num">
                {textValue.trim().length} / {challenge.targetWord.length} lettre(s)
              </span>

              {voiceHelpEnabled && speech.canListen && !evaluation && (
                <button
                  type="button"
                  onClick={() =>
                    speech.isListening
                      ? speech.stopListening()
                      : speech.startListening((t) => setTextValue(t.replace(/[.,!?]/g, '').trim()))
                  }
                  className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  style={
                    speech.isListening
                      ? { borderColor: 'var(--cp-danger)', color: 'var(--cp-danger)' }
                      : undefined
                  }
                >
                  {speech.isListening ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Arrêter</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Épeler / dicter</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {speech.speechError && (
          <p className="mt-2 text-xs" style={{ color: 'var(--cp-amber)' }}>
            {speech.speechError}
          </p>
        )}

        {/* Optional hint toggle before validation */}
        {!evaluation && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5" style={{ borderColor: 'var(--cp-border)' }}>
            <button
              type="button"
              onClick={() => setShowScaffolding((s) => !s)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
              style={{ color: 'var(--cp-amber)' }}
            >
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              <span>{showScaffolding ? 'Masquer l’aide' : 'Besoin d’un indice ?'}</span>
            </button>

            <button
              type="button"
              disabled={!canSubmit || submitting}
              onClick={handleValidate}
              className="cp-btn-primary inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-6 py-2.5 text-sm font-semibold"
            >
              <span>Valider ma réponse</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Adaptive scaffolding block (shown on hint click OR score < 60) */}
        {showScaffolding && (
          <div
            className="mt-5 rounded-xl border p-4 text-sm"
            style={{
              backgroundColor: 'var(--cp-amber-soft)',
              borderColor: 'color-mix(in srgb, var(--cp-amber) 40%, var(--cp-border))',
              color: 'var(--cp-ink)',
            }}
          >
            <p className="flex items-center gap-2 font-semibold" style={{ color: 'var(--cp-amber)' }}>
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              <span>Soutien guidé</span>
            </p>
            <ul className="mt-2 space-y-1.5">
              <li>
                <span className="font-medium">Indice :</span> {challenge.scaffolding.lexicalHint}
              </li>
              <li>
                <span className="font-medium">Modèle réduit :</span> « {challenge.scaffolding.reducedTemplate} »
              </li>
              <li>
                <span className="font-medium">Règle :</span> {challenge.scaffolding.oneLineRule}
              </li>
            </ul>
          </div>
        )}

        {/* --- FEEDBACK & WEIGHTED RUBRIC (25% / 35% / 40%) --- */}
        {evaluation && (
          <div
            className="mt-6 rounded-xl border p-5"
            style={{
              backgroundColor: evaluation.passed ? 'var(--cp-success-soft)' : 'var(--cp-surface-subtle)',
              borderColor: evaluation.passed ? 'var(--cp-success)' : 'var(--cp-amber)',
            }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="flex items-center gap-2 text-base font-semibold" style={{ color: evaluation.passed ? 'var(--cp-success)' : 'var(--cp-amber)' }}>
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {evaluation.score.total >= 80
                    ? 'Maîtrisé'
                    : evaluation.passed
                      ? 'Encouragé · Bien joué'
                      : 'À consolider ensemble'}
                </span>
              </p>
              <span className="font-mono-num text-2xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
                {evaluation.score.total} / 100
              </span>
            </div>

            <p className="mt-2.5 text-sm sm:text-base" style={{ color: 'var(--cp-ink)' }}>
              {evaluation.feedbackShort}
            </p>

            {/* Instant playful micro-rewards */}
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
              <span className="font-mono-num" style={{ color: 'var(--cp-accent)' }}>
                +{Math.max(15, Math.round(evaluation.score.total * 0.45))} XP
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num" style={{ color: 'var(--cp-amber)' }}>
                +{8 + Math.round(evaluation.score.total / 12) + (isSecondAttempt && evaluation.score.total >= 60 ? 6 : 0)} Plumes d’or
              </span>
              {evaluation.score.total >= 75 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: 'var(--cp-success)' }}>+1 étincelle</span>
                </>
              )}
              {sessionStreak >= 2 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: 'var(--cp-amber)' }}>Série ×{sessionStreak} !</span>
                </>
              )}
            </p>

            {/* Transparent weighted rubric */}
            <div className="mt-4 grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-3" style={{ borderColor: 'color-mix(in srgb, var(--cp-border) 80%, transparent)' }}>
              <div>
                <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                  Syntaxe & ponctuation (25 %)
                </p>
                <p className="font-mono-num mt-0.5 text-sm font-semibold">{evaluation.score.syntax} / 100</p>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                  <div className="h-full rounded-full" style={{ width: `${evaluation.score.syntax}%`, backgroundColor: 'var(--cp-accent)' }} />
                </div>
              </div>
              <div>
                <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                  Orthographe & grammaire (35 %)
                </p>
                <p className="font-mono-num mt-0.5 text-sm font-semibold">{evaluation.score.grammar} / 100</p>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                  <div className="h-full rounded-full" style={{ width: `${evaluation.score.grammar}%`, backgroundColor: 'var(--cp-accent)' }} />
                </div>
              </div>
              <div>
                <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                  Exactitude historique (40 %)
                </p>
                <p className="font-mono-num mt-0.5 text-sm font-semibold">{evaluation.score.history} / 100</p>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                  <div className="h-full rounded-full" style={{ width: `${evaluation.score.history}%`, backgroundColor: 'var(--cp-success)' }} />
                </div>
              </div>
            </div>

            {evaluation.correctionDetail && (!evaluation.needsScaffolding || isSecondAttempt) && (
              <div className="mt-4 border-t pt-3 text-sm" style={{ borderColor: 'color-mix(in srgb, var(--cp-border) 80%, transparent)' }}>
                <span className="font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
                  Proposition modèle :{' '}
                </span>
                <span style={{ color: 'var(--cp-ink)' }}>« {evaluation.correctionDetail} »</span>
                {voiceHelpEnabled && speech.canSpeak && (
                  <button
                    type="button"
                    onClick={() => speech.speak(evaluation.correctionDetail!)}
                    className="ml-2 inline-flex cursor-pointer items-center gap-1 text-xs underline underline-offset-2"
                    style={{ color: 'var(--cp-accent)' }}
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Écouter
                  </button>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              {evaluation.needsScaffolding && !isSecondAttempt && (
                <button
                  type="button"
                  onClick={handleRetryImmediate}
                  className="cp-btn-primary inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2.5 text-sm font-semibold"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Réessayer avec l’aide</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className={
                  evaluation.needsScaffolding && !isSecondAttempt
                    ? 'cp-btn-secondary inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2.5 text-sm font-medium'
                    : 'cp-btn-primary inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2.5 text-sm font-semibold'
                }
              >
                <span>{index + 1 < challenges.length ? 'Défi suivant' : 'Voir mon bilan'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
