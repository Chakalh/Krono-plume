import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Feather,
  Gift,
  KeyRound,
  Lightbulb,
  Lock,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppState, EraId } from '../types';
import {
  MINECRAFT_ERA_ORDER,
  MINECRAFT_WORLDS,
  MinecraftStage,
  isWalkableTile,
} from '../data/minecraftWorlds';
import {
  HeroPixelSprite,
  StagePixelSprite,
  TileDecor,
  getTileStyle,
} from './MinecraftSprites';
import { playChime } from '../engine/sound';
import { useSpeech } from '../hooks/useSpeech';

interface MinecraftGameViewProps {
  state: AppState;
  onBackToTimeline: () => void;
  onWrongAnswerPenalty: (reason: string) => void;
  onClearCooldown: () => void;
  onCompleteStageReward: (xp: number, feathers: number) => void;
  onCompleteChapter: (eraId: EraId) => void;
}

function normalizeAnswer(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[.,;:!?«»"'’]/g, '');
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function MinecraftGameView({
  state,
  onBackToTimeline,
  onWrongAnswerPenalty,
  onClearCooldown,
  onCompleteStageReward,
  onCompleteChapter,
}: MinecraftGameViewProps) {
  // Default to Révolution française as featured chapter
  const [selectedEra, setSelectedEra] = useState<EraId>('revolution');
  const world = MINECRAFT_WORLDS[selectedEra];
  const speech = useSpeech(state.focusSettings.speechRate);

  const [pos, setPos] = useState(world.spawn);
  const [clearedStageIds, setClearedStageIds] = useState<string[]>([]);
  const [activeStage, setActiveStage] = useState<MinecraftStage | null>(null);
  const [chapterWon, setChapterWon] = useState(false);

  // Chase NPC animation step (e.g. Louis XVI moves along road until caught!)
  const [chaseStep, setChaseStep] = useState(0);

  // Live 5-minute cooldown countdown ticker
  const [now, setNow] = useState(() => Date.now());
  const cooldownRemainingMs =
    state.minecraftState.cooldownUntil && state.minecraftState.cooldownUntil > now
      ? state.minecraftState.cooldownUntil - now
      : 0;
  const isLockedByCooldown = cooldownRemainingMs > 0;

  // Parent PIN unlock modal while on cooldown
  const [showPinUnlock, setShowPinUnlock] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Active stage prompt local state
  const [dateInput, setDateInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [readingConfirmed, setReadingConfirmed] = useState(false);
  const [readingChoice, setReadingChoice] = useState<number | null>(null);
  const [stageNotice, setStageNotice] = useState<string>('');

  // Switch world cleanly
  const loadWorld = useCallback((eraId: EraId) => {
    const nextWorld = MINECRAFT_WORLDS[eraId];
    setSelectedEra(eraId);
    setPos(nextWorld.spawn);
    setClearedStageIds([]);
    setActiveStage(null);
    setChapterWon(false);
    setChaseStep(0);
    setStageNotice('');
  }, []);

  // Live countdown ticker every second when cooldown is active
  useEffect(() => {
    if (!state.minecraftState.cooldownUntil) return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (state.minecraftState.cooldownUntil && t >= state.minecraftState.cooldownUntil) {
        onClearCooldown();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [state.minecraftState.cooldownUntil, onClearCooldown]);

  // Moving Louis XVI NPC waypoint ticker when stage 1 is cleared and stage 2 not yet cleared
  useEffect(() => {
    if (!world.chaseNpc || isLockedByCooldown || activeStage || chapterWon) return;
    const stage1Done = clearedStageIds.includes(world.stages[0].id);
    const stage2Done = clearedStageIds.includes(world.stages[1].id);
    if (!stage1Done || stage2Done) return;

    const timer = window.setInterval(() => {
      setChaseStep((s) => (s + 1) % world.chaseNpc!.waypoints.length);
    }, 1600);
    return () => window.clearInterval(timer);
  }, [world, clearedStageIds, isLockedByCooldown, activeStage, chapterWon]);

  // Compute live stage coordinates (incorporating chasing NPC position)
  const stageCoords = useMemo(() => {
    return world.stages.map((s) => {
      if (
        world.chaseNpc &&
        s.order === world.chaseNpc.stageOrder &&
        clearedStageIds.includes(world.stages[0].id) &&
        !clearedStageIds.includes(s.id)
      ) {
        const wp = world.chaseNpc.waypoints[chaseStep % world.chaseNpc.waypoints.length];
        return { stage: s, x: wp.x, y: wp.y };
      }
      return { stage: s, x: s.x, y: s.y };
    });
  }, [world, chaseStep, clearedStageIds]);

  const currentTargetStage = useMemo(() => {
    return world.stages.find((s) => !clearedStageIds.includes(s.id)) ?? null;
  }, [world, clearedStageIds]);

  const openStageModal = useCallback(
    (stage: MinecraftStage) => {
      if (isLockedByCooldown || chapterWon) return;
      if (clearedStageIds.includes(stage.id)) return;
      // Enforce playful chapter order so player experiences Bastille → Louis XVI → Déclaration
      if (currentTargetStage && stage.order > currentTargetStage.order) {
        if (state.focusSettings.soundEnabled) playChime('try_again');
        setStageNotice(`Termine d’abord l’étape ${currentTargetStage.order} : « ${currentTargetStage.title} ».`);
        window.setTimeout(() => setStageNotice(''), 3200);
        return;
      }
      setActiveStage(stage);
      setDateInput('');
      setShowHint(false);
      setReadingConfirmed(false);
      setReadingChoice(null);
      speech.stopSpeaking();
    },
    [isLockedByCooldown, chapterWon, clearedStageIds, currentTargetStage, state.focusSettings.soundEnabled, speech]
  );

  const tryMove = useCallback(
    (dx: number, dy: number) => {
      if (isLockedByCooldown || activeStage || chapterWon) return;
      const nx = pos.x + dx;
      const ny = pos.y + dy;
      if (ny < 0 || ny >= world.grid.length || nx < 0 || nx >= world.grid[0].length) return;
      const tile = world.grid[ny][nx];
      if (!isWalkableTile(tile)) return;

      // Check if stepping onto a stage block / NPC
      const hit = stageCoords.find((sc) => sc.x === nx && sc.y === ny);
      setPos({ x: nx, y: ny });
      if (state.focusSettings.soundEnabled) playChime('click');
      if (hit && !clearedStageIds.includes(hit.stage.id)) {
        openStageModal(hit.stage);
      }
    },
    [isLockedByCooldown, activeStage, chapterWon, pos, world.grid, stageCoords, clearedStageIds, state.focusSettings.soundEnabled, openStageModal]
  );

  // Keyboard support (Arrows + WASD + ZQSD for French AZERTY keyboards!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w' || k === 'z') {
        e.preventDefault();
        tryMove(0, -1);
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        tryMove(0, 1);
      } else if (k === 'arrowleft' || k === 'a' || k === 'q') {
        e.preventDefault();
        tryMove(-1, 0);
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        tryMove(1, 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tryMove]);

  const handleTileClick = (x: number, y: number) => {
    if (isLockedByCooldown || activeStage || chapterWon) return;
    const hit = stageCoords.find((sc) => sc.x === x && sc.y === y);
    if (hit && !clearedStageIds.includes(hit.stage.id)) {
      setPos({ x, y });
      openStageModal(hit.stage);
      return;
    }
    if (!isWalkableTile(world.grid[y][x])) return;
    if (state.focusSettings.soundEnabled) playChime('click');
    setPos({ x, y });
  };

  const handleStageSuccess = (stage: MinecraftStage) => {
    if (state.focusSettings.soundEnabled) playChime('level_up');
    onCompleteStageReward(stage.rewardXp, stage.rewardFeathers);
    const nextCleared = [...clearedStageIds, stage.id];
    setClearedStageIds(nextCleared);
    setActiveStage(null);
    setStageNotice(stage.successMessage);
    window.setTimeout(() => setStageNotice(''), 4000);

    if (nextCleared.length >= world.stages.length) {
      setChapterWon(true);
      onCompleteChapter(world.eraId);
    }
  };

  const handleStageWrong = (stage: MinecraftStage) => {
    if (state.focusSettings.soundEnabled) playChime('try_again');
    setActiveStage(null);
    if (state.minecraftState.penaltyMinutes > 0) {
      onWrongAnswerPenalty(`${stage.title} — ${stage.wrongExplanation}`);
    } else {
      setStageNotice(`Indice : ${stage.wrongExplanation}`);
      window.setTimeout(() => setStageNotice(''), 4500);
    }
  };

  const handleSubmitDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStage || activeStage.kind !== 'date_input') return;
    const norm = normalizeAnswer(dateInput);
    if (!norm) return;
    const ok = (activeStage.acceptedAnswers ?? []).some((a) => normalizeAnswer(a) === norm);
    if (ok) handleStageSuccess(activeStage);
    else handleStageWrong(activeStage);
  };

  const handleSubmitChoice = (idx: number) => {
    if (!activeStage || activeStage.kind !== 'choice') return;
    if (idx === activeStage.correctIndex) handleStageSuccess(activeStage);
    else handleStageWrong(activeStage);
  };

  const handleSubmitReading = () => {
    if (!activeStage || activeStage.kind !== 'read_unlock') return;
    if (!readingConfirmed || readingChoice === null) return;
    if (readingChoice === activeStage.readingCorrectIndex) handleStageSuccess(activeStage);
    else handleStageWrong(activeStage);
  };

  const handlePinUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === state.parentSettings.pin) {
      onClearCooldown();
      setShowPinUnlock(false);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('Code incorrect.');
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9">
      {/* Header & Era Chapter selector */}
      <div
        className="flex flex-col justify-between gap-4 border-b pb-5 lg:flex-row lg:items-end"
        style={{ borderColor: 'var(--cp-border)' }}
      >
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
            Mode Aventure · Blocs & Histoire · Héros :{' '}
            <strong style={{ color: 'var(--cp-ink)' }}>{world.heroName}</strong>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>
              {state.minecraftState.penaltyMinutes > 0
                ? `Pause de ${state.minecraftState.penaltyMinutes} min en cas d’erreur`
                : 'Mode sans pause'}
            </span>
          </p>
          <h1
            className="font-display mt-1.5 text-3xl font-semibold sm:text-4xl"
            style={{ color: 'var(--cp-ink)' }}
          >
            {world.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm" style={{ color: 'var(--cp-ink-muted)' }}>
            {world.introLine}
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToTimeline}
          className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 self-start whitespace-nowrap px-4 py-2 text-xs font-semibold lg:self-auto"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retour à la frise</span>
        </button>
      </div>

      {/* Era chapter tabs */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        {MINECRAFT_ERA_ORDER.map((id) => {
          const w = MINECRAFT_WORLDS[id];
          const active = id === selectedEra;
          const done = state.minecraftState.completedChapters.includes(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => loadWorld(id)}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
              style={
                active
                  ? {
                      backgroundColor: 'var(--cp-accent)',
                      borderColor: 'var(--cp-accent)',
                      color: '#ffffff',
                    }
                  : {
                      backgroundColor: 'var(--cp-surface)',
                      borderColor: 'var(--cp-border)',
                      color: 'var(--cp-ink-muted)',
                    }
              }
            >
              {done && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{w.title}</span>
            </button>
          );
        })}
      </div>

      {/* Status notice banner */}
      {stageNotice && (
        <div
          className="mt-4 rounded-xl border px-4 py-3 text-sm font-medium"
          style={{
            backgroundColor: 'var(--cp-success-soft)',
            borderColor: 'var(--cp-success)',
            color: 'var(--cp-ink)',
          }}
        >
          {stageNotice}
        </div>
      )}

      {/* Main layout: Voxel Diorama (left) + Quest Checklist / Controls (right) */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="cp-card relative overflow-hidden p-3 sm:p-4">
            {/* Sky & Diorama frame */}
            <div
              className="rounded-xl p-2.5 sm:p-3.5"
              style={{
                background: `linear-gradient(180deg, ${world.skyTop} 0%, ${world.skyBottom} 100%)`,
                border: '2px solid rgba(40, 35, 28, 0.25)',
              }}
            >
              {/* Blocky 10x6 voxel grid */}
              <div
                className="grid grid-cols-10 gap-1 sm:gap-1.5"
                role="grid"
                aria-label={`Carte aventure ${world.title}`}
              >
                {world.grid.map((row, y) =>
                  row.map((tile, x) => {
                    const isHero = pos.x === x && pos.y === y;
                    const stageHere = stageCoords.find((sc) => sc.x === x && sc.y === y);
                    const cleared = stageHere
                      ? clearedStageIds.includes(stageHere.stage.id)
                      : false;
                    const isNextTarget =
                      stageHere && currentTargetStage?.id === stageHere.stage.id;
                    const walkable = isWalkableTile(tile);

                    return (
                      <button
                        key={`${x}-${y}`}
                        type="button"
                        disabled={isLockedByCooldown || (!walkable && !stageHere)}
                        onClick={() => handleTileClick(x, y)}
                        aria-label={
                          stageHere
                            ? `${stageHere.stage.title} (${cleared ? 'terminé' : 'à explorer'})`
                            : `Case ${x + 1}, ${y + 1}`
                        }
                        className="relative flex aspect-square items-center justify-center rounded-sm transition-transform active:scale-95 disabled:cursor-default"
                        style={{
                          ...getTileStyle(tile),
                          outline: isNextTarget ? '2px solid #FACC15' : undefined,
                          outlineOffset: isNextTarget ? '-2px' : undefined,
                        }}
                      >
                        {!isHero && !stageHere && <TileDecor tile={tile} />}

                        {stageHere && !isHero && (
                          <div
                            className={`h-[86%] w-[86%] ${isNextTarget ? 'animate-bounce' : ''}`}
                            title={stageHere.stage.title}
                          >
                            <StagePixelSprite kind={stageHere.stage.spriteKind} cleared={cleared} />
                          </div>
                        )}

                        {isHero && (
                          <div className="z-10 h-[92%] w-[92%]" title={world.heroName}>
                            <HeroPixelSprite eraId={selectedEra} />
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* 5-MINUTE COOLDOWN LOCK OVERLAY */}
            {isLockedByCooldown && (
              <div
                className="absolute inset-0 z-20 flex items-center justify-center p-4"
                style={{ backgroundColor: 'rgba(28, 25, 22, 0.84)' }}
                role="alert"
              >
                <div
                  className="w-full max-w-md rounded-2xl border p-6 text-center"
                  style={{
                    backgroundColor: 'var(--cp-surface)',
                    borderColor: 'var(--cp-amber)',
                  }}
                >
                  <Clock className="mx-auto h-9 w-9" style={{ color: 'var(--cp-amber)' }} aria-hidden="true" />
                  <h2 className="font-display mt-3 text-2xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
                    Repos forcé après une erreur
                  </h2>
                  <p className="mt-1.5 text-sm" style={{ color: 'var(--cp-ink-muted)' }}>
                    Tu ne peux pas agir dans le monde des blocs pendant :
                  </p>
                  <p
                    className="font-mono-num mt-3 text-4xl font-semibold"
                    style={{ color: 'var(--cp-amber)' }}
                  >
                    {formatCountdown(cooldownRemainingMs)}
                  </p>

                  {state.minecraftState.lastCooldownReason && (
                    <div
                      className="mt-4 rounded-xl border p-3.5 text-left text-xs leading-relaxed"
                      style={{
                        backgroundColor: 'var(--cp-amber-soft)',
                        borderColor: 'color-mix(in srgb, var(--cp-amber) 35%, var(--cp-border))',
                        color: 'var(--cp-ink)',
                      }}
                    >
                      <strong className="block" style={{ color: 'var(--cp-amber)' }}>
                        À retenir pendant la pause :
                      </strong>
                      {state.minecraftState.lastCooldownReason}
                    </div>
                  )}

                  {!showPinUnlock ? (
                    <button
                      type="button"
                      onClick={() => setShowPinUnlock(true)}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium underline underline-offset-4"
                      style={{ color: 'var(--cp-ink-muted)' }}
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Débloquer la pause (Parent / Enseignant)</span>
                    </button>
                  ) : (
                    <form onSubmit={handlePinUnlock} className="mt-4 flex flex-col items-center gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={pinInput}
                          onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          placeholder="Code PIN"
                          className="font-mono-num w-28 rounded-lg border px-3 py-1.5 text-center text-sm outline-none"
                          style={{
                            backgroundColor: 'var(--cp-surface)',
                            borderColor: 'var(--cp-border-strong)',
                            color: 'var(--cp-ink)',
                          }}
                        />
                        <button
                          type="submit"
                          className="cp-btn-primary cursor-pointer px-3 py-1.5 text-xs font-semibold"
                        >
                          Lever
                        </button>
                      </div>
                      {pinError && (
                        <span className="text-xs" style={{ color: 'var(--cp-danger)' }}>
                          {pinError}
                        </span>
                      )}
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* VICTORY OVERLAY */}
            {chapterWon && (
              <div
                className="absolute inset-0 z-20 flex items-center justify-center p-4"
                style={{ backgroundColor: 'rgba(20, 35, 25, 0.78)' }}
              >
                <div
                  className="w-full max-w-md rounded-2xl border p-6 text-center"
                  style={{
                    backgroundColor: 'var(--cp-surface)',
                    borderColor: 'var(--cp-success)',
                  }}
                >
                  <Sparkles className="mx-auto h-9 w-9" style={{ color: 'var(--cp-success)' }} aria-hidden="true" />
                  <h2 className="font-display mt-3 text-2xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
                    Chapitre remporté !
                  </h2>
                  <p className="mt-2 text-sm" style={{ color: 'var(--cp-ink-muted)' }}>
                    {world.finaleMessage}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1" style={{ color: 'var(--cp-accent)' }}>
                      +50 XP bonus
                    </span>
                    <span className="inline-flex items-center gap-1" style={{ color: 'var(--cp-amber)' }}>
                      <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                      +35 Plumes
                    </span>
                    <span className="inline-flex items-center gap-1" style={{ color: 'var(--cp-success)' }}>
                      <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                      +1 Coffre
                    </span>
                    <span className="inline-flex items-center gap-1" style={{ color: 'var(--cp-accent)' }}>
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      +1 Clé du Temps
                    </span>
                  </div>
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => loadWorld(selectedEra)}
                      className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-xs font-semibold"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rejouer</span>
                    </button>
                    <button
                      type="button"
                      onClick={onBackToTimeline}
                      className="cp-btn-primary cursor-pointer px-4 py-2 text-xs font-semibold"
                    >
                      Retour à la frise
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Quick legend + mobile D-pad */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
              <span>Déplace-toi avec les flèches / ZQSD ou clique directement sur une case.</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isLockedByCooldown}
                  onClick={() => tryMove(-1, 0)}
                  aria-label="Aller à gauche"
                  className="cp-btn-secondary flex h-9 w-9 cursor-pointer items-center justify-center"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={isLockedByCooldown}
                    onClick={() => tryMove(0, -1)}
                    aria-label="Aller en haut"
                    className="cp-btn-secondary flex h-9 w-9 cursor-pointer items-center justify-center"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isLockedByCooldown}
                    onClick={() => tryMove(0, 1)}
                    aria-label="Aller en bas"
                    className="cp-btn-secondary flex h-9 w-9 cursor-pointer items-center justify-center"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  disabled={isLockedByCooldown}
                  onClick={() => tryMove(1, 0)}
                  aria-label="Aller à droite"
                  className="cp-btn-secondary flex h-9 w-9 cursor-pointer items-center justify-center"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right mission panel */}
        <div className="space-y-4 lg:col-span-4">
          <div className="cp-card p-5">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 shrink-0 rounded-lg border p-1" style={{ backgroundColor: 'var(--cp-surface-subtle)', borderColor: 'var(--cp-border)' }}>
                <HeroPixelSprite eraId={selectedEra} />
              </div>
              <div>
                <p className="font-display text-lg font-semibold" style={{ color: 'var(--cp-ink)' }}>
                  {world.heroName}
                </p>
                <p className="text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
                  {world.heroSubtitle} · {clearedStageIds.length}/3 étapes
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-2.5">
              {world.stages.map((s) => {
                const done = clearedStageIds.includes(s.id);
                const isNext = currentTargetStage?.id === s.id;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      disabled={isLockedByCooldown || done}
                      onClick={() => openStageModal(s)}
                      className="flex w-full cursor-pointer items-start justify-between gap-2.5 rounded-xl border p-3 text-left transition-colors disabled:cursor-default"
                      style={
                        done
                          ? {
                              backgroundColor: 'var(--cp-success-soft)',
                              borderColor: 'var(--cp-success)',
                            }
                          : isNext
                            ? {
                                backgroundColor: 'var(--cp-amber-soft)',
                                borderColor: 'var(--cp-amber)',
                              }
                            : {
                                backgroundColor: 'var(--cp-surface)',
                                borderColor: 'var(--cp-border)',
                                opacity: 0.75,
                              }
                      }
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold" style={{ color: 'var(--cp-ink)' }}>
                          {s.order}. {s.title}
                        </p>
                        <p className="mt-0.5 text-[11px]" style={{ color: 'var(--cp-ink-muted)' }}>
                          {s.npcLabel}
                        </p>
                      </div>
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--cp-success)' }} aria-hidden="true" />
                      ) : isNext ? (
                        <span className="whitespace-nowrap text-[11px] font-semibold" style={{ color: 'var(--cp-amber)' }}>
                          Ouvrir →
                        </span>
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--cp-ink-soft)' }} aria-hidden="true" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>

            {world.chaseNpc && clearedStageIds.includes(world.stages[0].id) && !clearedStageIds.includes(world.stages[1].id) && (
              <p className="mt-3 text-xs font-medium" style={{ color: 'var(--cp-amber)' }}>
                Louis XVI se déplace sur le chemin ! Clique sur lui ou rattrape-le avec les flèches.
              </p>
            )}
          </div>

          <div className="cp-card p-4 text-xs" style={{ color: 'var(--cp-ink-muted)' }}>
            <p className="font-semibold" style={{ color: 'var(--cp-ink)' }}>
              Règle du défi
            </p>
            <p className="mt-1 leading-relaxed">
              {state.minecraftState.penaltyMinutes > 0
                ? `Chaque mauvaise réponse déclenche une pause réelle de ${state.minecraftState.penaltyMinutes} minutes avant de pouvoir rejouer. Utilise l’indice si tu hésites !`
                : 'Le mode sans pause est actif : réessaie librement jusqu’à trouver la bonne réponse.'}
            </p>
          </div>
        </div>
      </div>

      {/* QUEST INTERACTION MODAL */}
      {activeStage && !isLockedByCooldown && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(20, 18, 15, 0.55)' }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="cp-card max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 sm:p-7"
            style={{ backgroundColor: 'var(--cp-surface)' }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 shrink-0 rounded-lg border p-1.5" style={{ backgroundColor: 'var(--cp-surface-subtle)', borderColor: 'var(--cp-border)' }}>
                  <StagePixelSprite kind={activeStage.spriteKind} cleared={false} />
                </div>
                <div>
                  <p className="text-xs font-medium" style={{ color: 'var(--cp-ink-muted)' }}>
                    Étape {activeStage.order} · {activeStage.npcLabel}
                  </p>
                  <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--cp-ink)' }}>
                    {activeStage.title}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveStage(null)}
                aria-label="Fermer"
                className="cursor-pointer rounded-lg p-1 hover:opacity-75"
                style={{ color: 'var(--cp-ink-muted)' }}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-xs" style={{ color: 'var(--cp-ink-soft)' }}>
              {activeStage.contextLine}
            </p>
            <p className="mt-2 text-base font-semibold" style={{ color: 'var(--cp-ink)' }}>
              {activeStage.prompt}
            </p>

            {state.minecraftState.penaltyMinutes > 0 && (
              <p className="mt-1.5 text-xs font-medium" style={{ color: 'var(--cp-amber)' }}>
                Attention : une mauvaise réponse entraîne {state.minecraftState.penaltyMinutes} minutes d’attente.
              </p>
            )}

            {/* TYPE 1: DATE INPUT */}
            {activeStage.kind === 'date_input' && (
              <form onSubmit={handleSubmitDate} className="mt-5 space-y-4">
                <input
                  type="text"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  placeholder="Ex. 14 juillet 1789"
                  autoComplete="off"
                  className="w-full rounded-xl border px-4 py-3 text-base outline-none"
                  style={{
                    backgroundColor: 'var(--cp-surface)',
                    borderColor: 'var(--cp-border-strong)',
                    color: 'var(--cp-ink)',
                  }}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
                    style={{ color: 'var(--cp-amber)' }}
                  >
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showHint ? 'Masquer l’indice' : 'Besoin d’un indice ?'}</span>
                  </button>
                  <button
                    type="submit"
                    disabled={dateInput.trim().length === 0}
                    className="cp-btn-primary cursor-pointer px-5 py-2.5 text-sm font-semibold"
                  >
                    Valider la date
                  </button>
                </div>
              </form>
            )}

            {/* TYPE 2: MULTIPLE CHOICE */}
            {activeStage.kind === 'choice' && (
              <div className="mt-5 space-y-2.5">
                {(activeStage.options ?? []).map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSubmitChoice(idx)}
                    className="cp-btn-secondary flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm font-medium"
                  >
                    <span>{opt}</span>
                    <ArrowRight className="h-4 w-4 opacity-50" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
                  style={{ color: 'var(--cp-amber)' }}
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showHint ? 'Masquer l’indice' : 'Besoin d’un indice ?'}</span>
                </button>
              </div>
            )}

            {/* TYPE 3: READ ALOUD TO UNLOCK */}
            {activeStage.kind === 'read_unlock' && (
              <div className="mt-5 space-y-4">
                <div
                  className="rounded-xl border p-4"
                  style={{
                    backgroundColor: 'var(--cp-surface-subtle)',
                    borderColor: 'var(--cp-border)',
                  }}
                >
                  <p className="text-xs font-semibold" style={{ color: 'var(--cp-accent)' }}>
                    {activeStage.readingTitle}
                  </p>
                  <div className="font-display mt-2 space-y-1.5 text-base leading-relaxed" style={{ color: 'var(--cp-ink)' }}>
                    {(activeStage.readingLines ?? []).map((line) => (
                      <p key={line}>« {line} »</p>
                    ))}
                  </div>
                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    {state.parentSettings.voiceHelpEnabled && speech.canSpeak && (
                      <button
                        type="button"
                        onClick={() =>
                          speech.isSpeaking
                            ? speech.stopSpeaking()
                            : speech.speak((activeStage.readingLines ?? []).join(' '))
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
                            <span>Écouter</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setReadingConfirmed(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                      style={
                        readingConfirmed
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
                      <span>{readingConfirmed ? 'Lecture validée ✓' : 'Je l’ai lu à voix haute'}</span>
                    </button>

                    {state.parentSettings.voiceHelpEnabled && speech.canListen && !readingConfirmed && (
                      <button
                        type="button"
                        onClick={() =>
                          speech.isListening
                            ? speech.stopListening()
                            : speech.startListening(() => setReadingConfirmed(true))
                        }
                        className="cp-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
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

                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--cp-ink)' }}>
                    {activeStage.readingQuestion}
                  </p>
                  <div className="mt-2 space-y-2">
                    {(activeStage.readingOptions ?? []).map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setReadingChoice(idx)}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-colors"
                        style={
                          readingChoice === idx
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
                        <span>{opt}</span>
                        {readingChoice === idx && (
                          <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--cp-accent)' }} aria-hidden="true" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--cp-border)' }}>
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
                    style={{ color: 'var(--cp-amber)' }}
                  >
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showHint ? 'Masquer l’indice' : 'Indice'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!readingConfirmed || readingChoice === null}
                    onClick={handleSubmitReading}
                    className="cp-btn-primary cursor-pointer px-5 py-2.5 text-sm font-semibold"
                  >
                    Proclamer et débloquer
                  </button>
                </div>
              </div>
            )}

            {showHint && (
              <p
                className="mt-4 rounded-xl border px-3.5 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--cp-amber-soft)',
                  borderColor: 'color-mix(in srgb, var(--cp-amber) 35%, var(--cp-border))',
                  color: 'var(--cp-ink)',
                }}
              >
                Indice : {activeStage.hint}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
