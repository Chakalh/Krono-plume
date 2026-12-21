import { useState } from 'react';
import {
  BookText,
  Download,
  Lock,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  AppState,
  EraId,
  ParentSettings,
  SCHOOL_LEVEL_LABELS,
  SchoolLevel,
} from '../types';
import { ERAS } from '../data/eras';
import { STARTER_WORDS_SUGGESTIONS } from '../data/challenges/readingRituals';
import {
  buildTextReport,
  computeAverages,
  computeErrorCounts,
  computeStrengthCounts,
  downloadFile,
} from '../engine/storage';

interface ParentDashboardViewProps {
  state: AppState;
  onUpdateParentSettings: (patch: Partial<ParentSettings>) => void;
  onToggleRpgLocks: (enabled: boolean) => void;
  onToggleIncludeParentWords: (enabled: boolean) => void;
  onAddSpellingWord: (word: string, hintSentence?: string, eraId?: EraId) => void;
  onAddBulkSpellingWords: (rawText: string, eraId?: EraId) => number;
  onDeleteSpellingWord: (id: string) => void;
  onResetSpellingWord: (id: string) => void;
  onChangeMinecraftPenalty: (minutes: 0 | 1 | 3 | 5) => void;
  onClearMinecraftCooldown: () => void;
  onResetAll: () => void;
}

const TIME_LIMITS: { value: 0 | 10 | 15 | 20; label: string }[] = [
  { value: 0, label: 'Illimité' },
  { value: 10, label: '10 min' },
  { value: 15, label: '15 min' },
  { value: 20, label: '20 min' },
];

const PENALTY_OPTIONS: { value: 0 | 1 | 3 | 5; label: string }[] = [
  { value: 0, label: 'Aucune' },
  { value: 1, label: '1 min' },
  { value: 3, label: '3 min' },
  { value: 5, label: '5 min' },
];

export function ParentDashboardView({
  state,
  onUpdateParentSettings,
  onToggleRpgLocks,
  onToggleIncludeParentWords,
  onAddSpellingWord,
  onAddBulkSpellingWords,
  onDeleteSpellingWord,
  onResetSpellingWord,
  onChangeMinecraftPenalty,
  onClearMinecraftCooldown,
  onResetAll,
}: ParentDashboardViewProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Spelling words manager local state
  const [wordInput, setWordInput] = useState('');
  const [hintInput, setHintInput] = useState('');
  const [eraInput, setEraInput] = useState<EraId | ''>('');
  const [bulkInput, setBulkInput] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const [wordMsg, setWordMsg] = useState('');

  const avg = computeAverages(state.attempts);
  const errors = computeErrorCounts(state.attempts).slice(0, 6);
  const strengths = computeStrengthCounts(state.attempts).slice(0, 6);
  const exploredCount = ERAS.filter((e) => state.eraProgress[e.id].attempts > 0).length;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === state.parentSettings.pin) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Code incorrect. Réessaie.');
    }
  };

  const handleSaveNewPin = () => {
    if (!/^\d{4}$/.test(newPin)) {
      setPinSavedMsg('Le code doit comporter exactement 4 chiffres.');
      return;
    }
    onUpdateParentSettings({ pin: newPin });
    setNewPin('');
    setPinSavedMsg('Nouveau code enregistré.');
    window.setTimeout(() => setPinSavedMsg(''), 3000);
  };

  if (!unlocked) {
    return (
      <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="cp-card p-6 sm:p-8">
          <div className="flex items-center gap-2 text-sm font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Espace réservé</span>
          </div>
          <h1 className="font-display mt-2 text-2xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
            Mode Parent / Enseignant
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--cp-ink-muted)' }}>
            Saisis le code à 4 chiffres pour consulter le bilan, ajuster le niveau ou exporter les progrès.
          </p>
          {state.parentSettings.pin === '1234' && (
            <p className="mt-1.5 text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
              Code initial par défaut : <span className="font-mono-num font-semibold">1234</span> (modifiable à l’intérieur).
            </p>
          )}

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label htmlFor="pin-input" className="block text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
                Code à 4 chiffres
              </label>
              <input
                id="pin-input"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="font-mono-num mt-1.5 w-40 rounded-lg border px-4 py-2.5 text-center text-xl tracking-[0.4em] outline-none"
                style={{
                  backgroundColor: 'var(--cp-surface)',
                  borderColor: 'var(--cp-border-strong)',
                  color: 'var(--cp-ink)',
                }}
              />
            </div>
            {pinError && (
              <p className="text-xs font-medium" style={{ color: 'var(--cp-danger)' }}>
                {pinError}
              </p>
            )}
            <button
              type="submit"
              disabled={pinInput.length !== 4}
              className="cp-btn-primary inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-sm font-semibold"
            >
              <Unlock className="h-4 w-4" aria-hidden="true" />
              <span>Ouvrir le tableau de bord</span>
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-6" style={{ borderColor: 'var(--cp-border)' }}>
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
            <ShieldCheck className="h-4 w-4" style={{ color: 'var(--cp-success)' }} aria-hidden="true" />
            <span>Tableau de bord Parent / Enseignant</span>
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
            Suivi de {state.studentName || 'l’élève'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setUnlocked(false)}
          className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Verrouiller</span>
        </button>
      </div>

      {/* KPI overview row */}
      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="cp-card p-5">
          <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Niveau actuel</p>
          <p className="font-mono-num mt-1 text-2xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
            Niveau {state.currentLevel}
          </p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
            {SCHOOL_LEVEL_LABELS[state.schoolLevel].label}
          </p>
        </div>
        <div className="cp-card p-5">
          <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Périodes explorées</p>
          <p className="font-mono-num mt-1 text-2xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
            {exploredCount} / 6
          </p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
            {state.attempts.length} épreuve(s) réalisée(s)
          </p>
        </div>
        <div className="cp-card p-5">
          <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Score moyen Français</p>
          <p className="font-mono-num mt-1 text-2xl font-semibold" style={{ color: 'var(--cp-accent)' }}>
            {avg.french} / 100
          </p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
            Syntaxe {avg.syntax} · Grammaire {avg.grammar}
          </p>
        </div>
        <div className="cp-card p-5">
          <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>Score moyen Histoire</p>
          <p className="font-mono-num mt-1 text-2xl font-semibold" style={{ color: 'var(--cp-success)' }}>
            {avg.history} / 100
          </p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
            Moyenne globale {avg.total}/100
          </p>
        </div>
      </div>

      {/* French vs History bar chart (clean inline SVG) */}
      <div className="cp-card mt-6 p-6">
        <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--cp-ink)' }}>
          Équilibre par critère pondéré
        </h2>
        <div className="mt-4 space-y-4">
          {[
            { label: 'Syntaxe & ponctuation (25 %)', val: avg.syntax, color: 'var(--cp-accent)' },
            { label: 'Orthographe & grammaire (35 %)', val: avg.grammar, color: '#3B6E9C' },
            { label: 'Exactitude historique (40 %)', val: avg.history, color: 'var(--cp-success)' },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--cp-ink-muted)' }}>{row.label}</span>
                <span className="font-mono-num font-semibold" style={{ color: 'var(--cp-ink)' }}>
                  {row.val} / 100
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--cp-surface-subtle)' }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${row.val}%`, backgroundColor: row.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths & recurring errors */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="cp-card p-6">
          <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--cp-ink)' }}>
            Points forts observés
          </h2>
          {strengths.length === 0 ? (
            <p className="mt-3 text-sm" style={{ color: 'var(--cp-ink-muted)' }}>
              Les points forts apparaîtront après les premières épreuves.
            </p>
          ) : (
            <ul className="mt-3 divide-y text-sm" style={{ borderColor: 'var(--cp-border)' }}>
              {strengths.map((s) => (
                <li key={s.label} className="flex items-center justify-between py-2.5">
                  <span style={{ color: 'var(--cp-ink)' }}>{s.label}</span>
                  <span className="font-mono-num text-xs" style={{ color: 'var(--cp-success)' }}>
                    {s.count}×
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="cp-card p-6">
          <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--cp-ink)' }}>
            Erreurs récurrentes à accompagner
          </h2>
          {errors.length === 0 ? (
            <p className="mt-3 text-sm" style={{ color: 'var(--cp-ink-muted)' }}>
              Aucune erreur récurrente détectée pour le moment.
            </p>
          ) : (
            <ul className="mt-3 divide-y text-sm" style={{ borderColor: 'var(--cp-border)' }}>
              {errors.map((err) => (
                <li key={err.tag} className="flex items-center justify-between py-2.5">
                  <span style={{ color: 'var(--cp-ink)' }}>{err.label}</span>
                  <span className="font-mono-num text-xs" style={{ color: 'var(--cp-amber)' }}>
                    {err.count}×
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Parent Spelling Words Manager ("Mots à savoir écrire") */}
      <div className="cp-card mt-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--cp-accent)' }}>
              <BookText className="h-4 w-4" aria-hidden="true" />
              <span>Dictée & Orthographe</span>
            </p>
            <h2 className="font-display mt-1 text-xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
              Mots à savoir écrire
            </h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
              Ces mots apparaissent dans les micro-sessions et dans le Quiz des Mots bonus (qui rapporte XP, Plumes d’or et Coffres).
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono-num" style={{ color: 'var(--cp-ink-muted)' }}>
              {state.spellingWords.filter((w) => w.mastered).length}/{state.spellingWords.length} maîtrisés
            </span>
          </div>
        </div>

        {/* Toggle auto-include in sessions */}
        <div
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3"
          style={{ backgroundColor: 'var(--cp-surface-subtle)', borderColor: 'var(--cp-border)' }}
        >
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--cp-ink)' }}>
              Glisser automatiquement un mot dans les sessions classiques
            </p>
            <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
              Quand cette option est active, 1 mot non maîtrisé est intégré dans chaque série historique.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleIncludeParentWords(!state.includeParentWordsInSessions)}
            className="cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold"
            style={
              state.includeParentWordsInSessions
                ? { backgroundColor: 'var(--cp-success-soft)', borderColor: 'var(--cp-success)', color: 'var(--cp-success)' }
                : { backgroundColor: 'var(--cp-surface)', borderColor: 'var(--cp-border-strong)', color: 'var(--cp-ink-muted)' }
            }
          >
            {state.includeParentWordsInSessions ? 'Activée' : 'Désactivée'}
          </button>
        </div>

        {/* Add single word form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const cleaned = wordInput.trim();
            if (!cleaned) return;
            onAddSpellingWord(
              cleaned,
              hintInput.trim() || undefined,
              eraInput ? (eraInput as EraId) : undefined
            );
            setWordInput('');
            setHintInput('');
            setWordMsg(`« ${cleaned} » ajouté au carnet.`);
            window.setTimeout(() => setWordMsg(''), 3000);
          }}
          className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12"
        >
          <div className="md:col-span-3">
            <label htmlFor="sw-word" className="block text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
              Mot à apprendre
            </label>
            <input
              id="sw-word"
              type="text"
              value={wordInput}
              onChange={(e) => setWordInput(e.target.value)}
              placeholder="Ex. aqueduc"
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--cp-surface)',
                borderColor: 'var(--cp-border-strong)',
                color: 'var(--cp-ink)',
              }}
            />
          </div>
          <div className="md:col-span-5">
            <label htmlFor="sw-hint" className="block text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
              Phrase d’exemple (optionnelle, lue à voix haute)
            </label>
            <input
              id="sw-hint"
              type="text"
              value={hintInput}
              onChange={(e) => setHintInput(e.target.value)}
              placeholder="Ex. Les Romains bâtissent un aqueduc."
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--cp-surface)',
                borderColor: 'var(--cp-border-strong)',
                color: 'var(--cp-ink)',
              }}
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="sw-era" className="block text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
              Époque (opt.)
            </label>
            <select
              id="sw-era"
              value={eraInput}
              onChange={(e) => setEraInput(e.target.value as EraId | '')}
              className="mt-1 w-full rounded-lg border px-2.5 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--cp-surface)',
                borderColor: 'var(--cp-border-strong)',
                color: 'var(--cp-ink)',
              }}
            >
              <option value="">Toutes</option>
              {ERAS.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.shortTitle}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={wordInput.trim().length === 0}
              className="cp-btn-primary inline-flex w-full cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ajouter</span>
            </button>
          </div>
        </form>

        {/* Bulk paste toggle + starter suggestions */}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setShowBulk((v) => !v)}
            className="cursor-pointer font-medium underline underline-offset-4"
            style={{ color: 'var(--cp-accent)' }}
          >
            {showBulk ? 'Masquer l’ajout en lot' : 'Coller une liste de mots'}
          </button>
          {wordMsg && (
            <span className="font-medium" style={{ color: 'var(--cp-success)' }}>
              {wordMsg}
            </span>
          )}
        </div>

        {showBulk && (
          <div className="mt-3 space-y-2">
            <textarea
              rows={3}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder="Colle plusieurs mots séparés par des virgules ou des retours à la ligne (ex. château, manuscrit, boussole)…"
              className="w-full rounded-lg border p-3 text-sm outline-none"
              style={{
                backgroundColor: 'var(--cp-surface)',
                borderColor: 'var(--cp-border-strong)',
                color: 'var(--cp-ink)',
              }}
            />
            <button
              type="button"
              disabled={bulkInput.trim().length === 0}
              onClick={() => {
                const count = onAddBulkSpellingWords(
                  bulkInput,
                  eraInput ? (eraInput as EraId) : undefined
                );
                setBulkInput('');
                setShowBulk(false);
                setWordMsg(`${count} mot(s) ajouté(s).`);
                window.setTimeout(() => setWordMsg(''), 3000);
              }}
              className="cp-btn-secondary cursor-pointer px-4 py-2 text-xs font-semibold"
            >
              Importer la liste
            </button>
          </div>
        )}

        {/* 1-click starter suggestions */}
        <div className="mt-4 border-t pt-4" style={{ borderColor: 'var(--cp-border)' }}>
          <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-soft)' }}>
            Suggestions rapides par époque (clique pour ajouter) :
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {STARTER_WORDS_SUGGESTIONS.filter(
              (s) => !state.spellingWords.some((w) => w.word.toLowerCase() === s.word.toLowerCase())
            ).map((s) => (
              <button
                key={s.word}
                type="button"
                onClick={() => {
                  onAddSpellingWord(s.word, s.hintSentence, s.eraId);
                  setWordMsg(`« ${s.word} » ajouté.`);
                  window.setTimeout(() => setWordMsg(''), 2500);
                }}
                className="cursor-pointer rounded-md border px-2.5 py-1 text-xs transition-colors hover:opacity-85"
                style={{
                  backgroundColor: 'var(--cp-surface-subtle)',
                  borderColor: 'var(--cp-border)',
                  color: 'var(--cp-ink)',
                }}
              >
                + {s.word}
              </button>
            ))}
          </div>
        </div>

        {/* Saved words list */}
        <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--cp-border)' }}>
          {state.spellingWords.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--cp-ink-muted)' }}>
              Aucun mot enregistré pour le moment. Ajoute des mots de dictée de la semaine ou clique sur une suggestion ci-dessus.
            </p>
          ) : (
            <ul className="divide-y text-sm" style={{ borderColor: 'var(--cp-border)' }}>
              {state.spellingWords.map((sw) => {
                const eraTitle = sw.eraId
                  ? ERAS.find((e) => e.id === sw.eraId)?.shortTitle
                  : 'Toutes époques';
                const statusLabel = sw.mastered
                  ? 'Maîtrisé'
                  : sw.attempts > 0
                    ? 'En cours'
                    : 'À apprendre';
                const statusColor = sw.mastered
                  ? 'var(--cp-success)'
                  : sw.attempts > 0
                    ? 'var(--cp-amber)'
                    : 'var(--cp-ink-soft)';

                return (
                  <li key={sw.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-semibold" style={{ color: 'var(--cp-ink)' }}>
                          {sw.word}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
                          · {eraTitle}
                        </span>
                      </div>
                      {sw.hintSentence && (
                        <p className="truncate text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                          {sw.hintSentence}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-medium" style={{ color: statusColor }}>
                        {statusLabel}
                      </span>
                      <span className="font-mono-num" style={{ color: 'var(--cp-ink-soft)' }}>
                        {sw.successes}/{sw.attempts}
                      </span>
                      {sw.mastered && (
                        <button
                          type="button"
                          onClick={() => onResetSpellingWord(sw.id)}
                          title="Remettre ce mot à réviser"
                          className="cursor-pointer underline-offset-4 hover:underline"
                          style={{ color: 'var(--cp-accent)' }}
                        >
                          Réviser
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteSpellingWord(sw.id)}
                        aria-label={`Supprimer ${sw.word}`}
                        className="cursor-pointer p-1 opacity-70 transition-opacity hover:opacity-100"
                        style={{ color: 'var(--cp-danger)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="cp-card mt-6 p-6">
        <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--cp-ink)' }}>
          Contrôles pédagogiques et ergonomie
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Lock school level */}
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--cp-ink)' }}>
              Verrouiller / forcer un niveau scolaire
            </p>
            <select
              value={state.parentSettings.lockedSchoolLevel ?? ''}
              onChange={(e) =>
                onUpdateParentSettings({
                  lockedSchoolLevel: e.target.value ? (e.target.value as SchoolLevel) : null,
                })
              }
              className="mt-2 w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
              style={{
                backgroundColor: 'var(--cp-surface)',
                borderColor: 'var(--cp-border-strong)',
                color: 'var(--cp-ink)',
              }}
            >
              <option value="">Progression adaptative libre</option>
              {(['cp_ce1', 'ce2_cm2', 'college', 'lycee'] as SchoolLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>
                  Verrouiller sur {SCHOOL_LEVEL_LABELS[lvl].label} (Niveau {SCHOOL_LEVEL_LABELS[lvl].defaultChallengeLevel})
                </option>
              ))}
            </select>
          </div>

          {/* Session time limit */}
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--cp-ink)' }}>
              Limite douce de durée de session
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {TIME_LIMITS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateParentSettings({ sessionTimeLimitMin: opt.value })}
                  className="cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium transition-colors"
                  style={
                    state.parentSettings.sessionTimeLimitMin === opt.value
                      ? {
                          backgroundColor: 'var(--cp-accent-soft)',
                          borderColor: 'var(--cp-accent)',
                          color: 'var(--cp-accent)',
                        }
                      : {
                          backgroundColor: 'var(--cp-surface)',
                          borderColor: 'var(--cp-border)',
                          color: 'var(--cp-ink-muted)',
                        }
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Voice help toggle */}
          <div className="flex items-center justify-between gap-4 border-t pt-4" style={{ borderColor: 'var(--cp-border)' }}>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--cp-ink)' }}>
                Aide vocale (lecture & dictée)
              </p>
              <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                Permet d’écouter les consignes et dicter les phrases
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateParentSettings({ voiceHelpEnabled: !state.parentSettings.voiceHelpEnabled })
              }
              className="cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold"
              style={
                state.parentSettings.voiceHelpEnabled
                  ? { backgroundColor: 'var(--cp-success-soft)', borderColor: 'var(--cp-success)', color: 'var(--cp-success)' }
                  : { backgroundColor: 'var(--cp-surface-subtle)', borderColor: 'var(--cp-border-strong)', color: 'var(--cp-ink-muted)' }
              }
            >
              {state.parentSettings.voiceHelpEnabled ? 'Activée' : 'Désactivée'}
            </button>
          </div>

          {/* Gentle timer toggle */}
          <div className="flex items-center justify-between gap-4 border-t pt-4" style={{ borderColor: 'var(--cp-border)' }}>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--cp-ink)' }}>
                Autoriser le chronomètre doux
              </p>
              <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                Masqué par défaut pour éviter le stress
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateParentSettings({ allowGentleTimer: !state.parentSettings.allowGentleTimer })
              }
              className="cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold"
              style={
                state.parentSettings.allowGentleTimer
                  ? { backgroundColor: 'var(--cp-success-soft)', borderColor: 'var(--cp-success)', color: 'var(--cp-success)' }
                  : { backgroundColor: 'var(--cp-surface-subtle)', borderColor: 'var(--cp-border-strong)', color: 'var(--cp-ink-muted)' }
              }
            >
              {state.parentSettings.allowGentleTimer ? 'Autorisé' : 'Masqué'}
            </button>
          </div>

          {/* RPG Era Locks toggle */}
          <div className="flex items-center justify-between gap-4 border-t pt-4 md:col-span-2" style={{ borderColor: 'var(--cp-border)' }}>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--cp-ink)' }}>
                Verrouiller les époques par chapitres (mode RPG)
              </p>
              <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                Débloquer chaque période par un défi lecture + mot de passage (ou une Clé du Temps). Désactive pour tout ouvrir librement.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleRpgLocks(!state.rpgLocksEnabled)}
              className="cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold"
              style={
                state.rpgLocksEnabled
                  ? { backgroundColor: 'var(--cp-success-soft)', borderColor: 'var(--cp-success)', color: 'var(--cp-success)' }
                  : { backgroundColor: 'var(--cp-surface-subtle)', borderColor: 'var(--cp-border-strong)', color: 'var(--cp-ink-muted)' }
              }
            >
              {state.rpgLocksEnabled ? 'Activé' : 'Accès libre'}
            </button>
          </div>

          {/* Minecraft adventure penalty duration */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-4 md:col-span-2" style={{ borderColor: 'var(--cp-border)' }}>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--cp-ink)' }}>
                Mode Aventure en blocs : pause après une mauvaise réponse
              </p>
              <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                Par défaut : 5 minutes d’attente éducative. Tu peux réduire, couper ou lever une pause en cours.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {PENALTY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeMinecraftPenalty(opt.value)}
                  className="cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium"
                  style={
                    state.minecraftState.penaltyMinutes === opt.value
                      ? {
                          backgroundColor: 'var(--cp-accent-soft)',
                          borderColor: 'var(--cp-accent)',
                          color: 'var(--cp-accent)',
                        }
                      : {
                          backgroundColor: 'var(--cp-surface)',
                          borderColor: 'var(--cp-border)',
                          color: 'var(--cp-ink-muted)',
                        }
                  }
                >
                  {opt.label}
                </button>
              ))}
              {state.minecraftState.cooldownUntil && state.minecraftState.cooldownUntil > Date.now() && (
                <button
                  type="button"
                  onClick={onClearMinecraftCooldown}
                  className="cp-btn-primary cursor-pointer px-3 py-1.5 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--cp-amber)' }}
                >
                  Lever la pause
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Change PIN */}
        <div className="mt-6 flex flex-wrap items-end gap-3 border-t pt-5" style={{ borderColor: 'var(--cp-border)' }}>
          <div>
            <label htmlFor="new-pin" className="block text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
              Modifier le code d’accès (4 chiffres)
            </label>
            <input
              id="new-pin"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="Ex. 4321"
              className="font-mono-num mt-1.5 w-32 rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--cp-surface)',
                borderColor: 'var(--cp-border-strong)',
                color: 'var(--cp-ink)',
              }}
            />
          </div>
          <button
            type="button"
            onClick={handleSaveNewPin}
            className="cp-btn-secondary cursor-pointer px-4 py-2 text-xs font-semibold"
          >
            Enregistrer le code
          </button>
          {pinSavedMsg && (
            <span className="text-xs font-medium" style={{ color: 'var(--cp-success)' }}>
              {pinSavedMsg}
            </span>
          )}
        </div>

        {/* Exports & safe reset */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5" style={{ borderColor: 'var(--cp-border)' }}>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `chronoplume-bilan-${new Date().toISOString().slice(0, 10)}.txt`,
                  buildTextReport(state),
                  'text/plain;charset=utf-8'
                )
              }
              className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exporter en texte (.txt)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `chronoplume-donnees-${new Date().toISOString().slice(0, 10)}.json`,
                  JSON.stringify(state, null, 2),
                  'application/json'
                )
              }
              className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exporter en JSON</span>
            </button>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
              style={{ color: 'var(--cp-danger)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Réinitialiser la progression</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span style={{ color: 'var(--cp-danger)' }}>Confirmer l’effacement ?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="cursor-pointer rounded-md px-3 py-1.5 font-semibold text-white"
                style={{ backgroundColor: 'var(--cp-danger)' }}
              >
                Oui, effacer
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cp-btn-secondary cursor-pointer px-3 py-1.5"
              >
                Annuler
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
