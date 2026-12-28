import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { POSITIONS, getDurationSeconds } from '@/constants/positions';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { useCountdown } from '@/hooks/useCountdown';
import { useWakeLock } from '@/hooks/useWakeLock';
import { unlockAudio } from '@/utils/sound';
import { buildStepTimeline, createCueScheduler, triggerCue, type CueScheduler, type TimelineEvent } from '@/utils/cues';
import type { PositionDef } from '@/types';

type Dialog = 'none' | 'reset';

interface UseCycleSessionParams {
  onExit: () => void;
}

export function useCycleSession({ onExit }: UseCycleSessionParams) {
  const config = useTreatmentStore((s) => s.config);
  const settings = useTreatmentStore((s) => s.settings);
  const savePausedSession = useTreatmentStore((s) => s.savePausedSession);
  const clearPausedSession = useTreatmentStore((s) => s.clearPausedSession);

  const [validInitialPaused] = useState(() => {
    const p = useTreatmentStore.getState().pausedSession;
    return p && p.cycleIndex < config.cyclesPerSession && p.positionIndex < POSITIONS.length
      ? p
      : null;
  });

  const [cycleIndex, setCycleIndex] = useState(validInitialPaused?.cycleIndex ?? 0);
  const [positionIndex, setPositionIndex] = useState(validInitialPaused?.positionIndex ?? 0);
  const [dialog, setDialog] = useState<Dialog>('none');
  const [showCompletion, setShowCompletion] = useState(false);
  const [intentionallyPaused, setIntentionallyPaused] = useState(Boolean(validInitialPaused));
  const [awaitingResume, setAwaitingResume] = useState(Boolean(validInitialPaused));
  const restoredStepKeyRef = useRef<string | null>(
    validInitialPaused
      ? `${validInitialPaused.cycleIndex}:${validInitialPaused.positionIndex}`
      : null,
  );
  const elapsedBeforeRunRef = useRef(validInitialPaused?.elapsedSeconds ?? 0);
  const activeRunStartRef = useRef<number | null>(null);
  const completedDurationRef = useRef<number | null>(null);
  const { secondsRemaining, isRunning, start, setPaused, resume, pause, stop, halt, setOnComplete, getRemaining } =
    useCountdown();

  useEffect(() => {
    if (!validInitialPaused && activeRunStartRef.current === null) {
      activeRunStartRef.current = performance.now();
    }
  }, [validInitialPaused]);

  const position: PositionDef = POSITIONS[positionIndex];
  const isTransition = position.durationKind === 'transition';
  const duration = getDurationSeconds(position, config);
  const cycleNumber = cycleIndex + 1;

  const sessionElapsedSeconds = useCallback(() => {
    if (completedDurationRef.current !== null) {
      return completedDurationRef.current;
    }
    const activeDelta =
      activeRunStartRef.current !== null
        ? (performance.now() - activeRunStartRef.current) / 1000
        : 0;
    return Math.max(0, Math.round(elapsedBeforeRunRef.current + activeDelta));
  }, []);

  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  const [scheduler] = useState<CueScheduler>(() => createCueScheduler());
  const timelineRef = useRef<TimelineEvent[]>([]);

  useWakeLock(!showCompletion);

  const finishSession = useCallback(() => {
    stop();
    scheduler.cancel();
    clearPausedSession();
    triggerCue('complete', settingsRef.current);
    const elapsed = sessionElapsedSeconds();
    completedDurationRef.current = elapsed;
    activeRunStartRef.current = null;
    setShowCompletion(true);
  }, [stop, scheduler, clearPausedSession, sessionElapsedSeconds]);

  const handleBack = useCallback(() => {
    if (!showCompletion && !isTransition && (cycleIndex > 0 || positionIndex > 0)) {
      const remaining = getRemaining();
      savePausedSession({
        cycleIndex,
        positionIndex,
        secondsRemaining: Math.max(remaining > 0 ? remaining : secondsRemaining, 1),
        elapsedSeconds: sessionElapsedSeconds(),
      });
    } else {
      clearPausedSession();
    }
    halt();
    scheduler.cancel();
    onExit();
  }, [
    showCompletion,
    isTransition,
    cycleIndex,
    positionIndex,
    getRemaining,
    secondsRemaining,
    savePausedSession,
    clearPausedSession,
    sessionElapsedSeconds,
    halt,
    scheduler,
    onExit,
  ]);

  const advance = useCallback((skipTransition = false) => {
    unlockAudio();
    if (showCompletion) return;
    restoredStepKeyRef.current = null;
    setAwaitingResume(false);
    setIntentionallyPaused(false);
    if (activeRunStartRef.current === null) {
      activeRunStartRef.current = performance.now();
    }
    if (positionIndex < POSITIONS.length - 1) {
      const isLastCycle = cycleIndex === config.cyclesPerSession - 1;
      const isBeforeLongRest = positionIndex === POSITIONS.length - 2;
      if (isLastCycle && isBeforeLongRest) {
        finishSession();
        return;
      }
      setPositionIndex(positionIndex + 1);
      return;
    }
    if (cycleIndex < config.cyclesPerSession - 1) {
      const nextCycle = cycleIndex + 1;
      const comingFromEnd = positionIndex === POSITIONS.length - 1;
      const firstPosEmpty = getDurationSeconds(POSITIONS[0], config) === 0;
      const nextPos = skipTransition || (comingFromEnd && firstPosEmpty) ? 1 : 0;
      setCycleIndex(nextCycle);
      setPositionIndex(nextPos);
      return;
    }
    finishSession();
  }, [showCompletion, positionIndex, cycleIndex, config, finishSession]);

  const advanceRef = useRef(advance);
  useLayoutEffect(() => {
    advanceRef.current = advance;
  }, [advance]);

  useEffect(() => {
    setOnComplete(() => advanceRef.current());
  }, [setOnComplete]);

  const bypassRef = useRef(false);

  useLayoutEffect(() => {
    if (showCompletion) return;
    if (isTransition) {
      restoredStepKeyRef.current = null;
      return;
    }
    if (duration <= 0) {
      restoredStepKeyRef.current = null;
      if (bypassRef.current) return;
      bypassRef.current = true;
      advanceRef.current();
      bypassRef.current = false;
      return;
    }
    const kind = position.kind;
    const isRestPosition = kind === 'rest' || kind === 'long-rest';
    timelineRef.current = buildStepTimeline(duration, isRestPosition);
    const currentStepKey = `${cycleIndex}:${positionIndex}`;
    if (restoredStepKeyRef.current === currentStepKey && validInitialPaused) {
      const restoredRemaining = Math.min(Math.max(validInitialPaused.secondsRemaining, 1), duration);
      setPaused(restoredRemaining);
      return;
    }
    triggerCue(kind === 'long-rest' ? 'longRest' : kind === 'rest' ? 'sit' : 'lie', settingsRef.current);
    start(duration);
    scheduler.scheduleRemaining(timelineRef.current, duration, settingsRef.current);
  }, [cycleIndex, positionIndex, position.kind, isTransition, duration, start, setPaused, showCompletion, scheduler, validInitialPaused]);

  useEffect(() => {
    if (!isRunning || isTransition || showCompletion) {
      scheduler.cancel();
      return;
    }
    scheduler.scheduleRemaining(timelineRef.current, getRemaining(), settings);
  }, [isRunning, isTransition, showCompletion, settings, getRemaining, scheduler]);

  useEffect(() => () => scheduler.cancel(), [scheduler]);

  const handlePauseResume = () => {
    unlockAudio();
    if (isRunning) {
      triggerCue('pause', settings);
      if (activeRunStartRef.current !== null) {
        elapsedBeforeRunRef.current += (performance.now() - activeRunStartRef.current) / 1000;
        activeRunStartRef.current = null;
      }
      pause();
      setIntentionallyPaused(true);
    } else {
      restoredStepKeyRef.current = null;
      setAwaitingResume(false);
      triggerCue('resume', settings);
      if (activeRunStartRef.current === null) {
        activeRunStartRef.current = performance.now();
      }
      resume();
      setIntentionallyPaused(false);
    }
  };

  const confirmReset = () => {
    stop();
    scheduler.cancel();
    clearPausedSession();
    restoredStepKeyRef.current = null;
    setAwaitingResume(false);
    elapsedBeforeRunRef.current = 0;
    activeRunStartRef.current = performance.now();
    completedDurationRef.current = null;
    setIntentionallyPaused(false);
    setShowCompletion(false);
    setCycleIndex(0);
    setPositionIndex(0);
  };

  const isPaused = intentionallyPaused && !isRunning && !isTransition;
  const startingStep = !isTransition && !intentionallyPaused && !isRunning && secondsRemaining === 0 && duration > 0;
  const displayIsRunning = isRunning || startingStep;
  const displaySecondsRemaining = startingStep ? duration : secondsRemaining;

  return {
    config,
    position,
    isTransition,
    duration,
    isRunning: displayIsRunning,
    isPaused,
    awaitingResume,
    secondsRemaining: displaySecondsRemaining,
    cycleIndex,
    cycleNumber,
    positionIndex,
    dialog,
    setDialog,
    showCompletion,
    advance,
    handleBack,
    handlePauseResume,
    confirmReset,
    sessionElapsedSeconds,
  };
}
