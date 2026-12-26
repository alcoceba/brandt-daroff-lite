import { StrictMode } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCycleSession } from './useCycleSession';
import { useTreatmentStore } from '@/store/useTreatmentStore';

vi.mock('@/hooks/useWakeLock', () => ({ useWakeLock: vi.fn() }));
vi.mock('@/utils/sound', () => ({ unlockAudio: vi.fn() }));
vi.mock('@/utils/cues', () => ({
  triggerCue: vi.fn(),
  buildStepTimeline: vi.fn(() => []),
  createCueScheduler: vi.fn(() => ({
    scheduleRemaining: vi.fn(),
    cancel: vi.fn(),
  })),
}));

describe('useCycleSession', () => {
  const onExit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useTreatmentStore.getState().fullReset();
  });

  it('starts at cycle 1, position 0 (sitting transition)', () => {
    const { result } = renderHook(() => useCycleSession({ onExit }));

    expect(result.current.cycleNumber).toBe(1);
    expect(result.current.positionIndex).toBe(0);
    expect(result.current.isTransition).toBe(true);
    expect(result.current.showCompletion).toBe(false);
  });

  it('advances through positions and finishes after the last cycle without trailing long rest', () => {
    useTreatmentStore.getState().setConfig({ cyclesPerSession: 1 });
    const { result } = renderHook(() => useCycleSession({ onExit }));

    act(() => result.current.advance());
    expect(result.current.positionIndex).toBe(1);

    act(() => result.current.advance());
    expect(result.current.positionIndex).toBe(2);

    act(() => result.current.advance());
    expect(result.current.positionIndex).toBe(3);

    act(() => result.current.advance());
    expect(result.current.showCompletion).toBe(true);
  });

  it('restarts back to cycle 1 position 0 on confirmReset', () => {
    const { result } = renderHook(() => useCycleSession({ onExit }));

    act(() => result.current.advance());
    expect(result.current.positionIndex).toBe(1);

    act(() => result.current.confirmReset());
    expect(result.current.cycleIndex).toBe(0);
    expect(result.current.positionIndex).toBe(0);
    expect(result.current.showCompletion).toBe(false);
  });

  it('calls onExit on handleBack without saving when on initial sitting screen', () => {
    const { result } = renderHook(() => useCycleSession({ onExit }));
    act(() => result.current.handleBack());
    expect(onExit).toHaveBeenCalledTimes(1);
    expect(useTreatmentStore.getState().pausedSession).toBeNull();
  });

  it('saves paused session on handleBack mid-session and restores paused on next mount', () => {
    const { result, unmount } = renderHook(() => useCycleSession({ onExit }));

    act(() => result.current.advance());
    expect(result.current.positionIndex).toBe(1);

    act(() => result.current.handleBack());
    expect(onExit).toHaveBeenCalledTimes(1);

    const saved = useTreatmentStore.getState().pausedSession;
    expect(saved).not.toBeNull();
    expect(saved?.cycleIndex).toBe(0);
    expect(saved?.positionIndex).toBe(1);
    expect(saved?.secondsRemaining).toBeGreaterThan(0);

    unmount();

    const { result: resumed } = renderHook(() => useCycleSession({ onExit }), {
      wrapper: StrictMode,
    });
    expect(resumed.current.cycleIndex).toBe(0);
    expect(resumed.current.positionIndex).toBe(1);
    expect(resumed.current.isRunning).toBe(false);
    expect(resumed.current.isPaused).toBe(true);
    expect(resumed.current.secondsRemaining).toBeCloseTo(saved!.secondsRemaining, 1);

    act(() => resumed.current.handlePauseResume());
    expect(resumed.current.isRunning).toBe(true);
    expect(resumed.current.isPaused).toBe(false);
    expect(resumed.current.awaitingResume).toBe(false);

    act(() => resumed.current.handlePauseResume());
    expect(resumed.current.isRunning).toBe(false);
    expect(resumed.current.isPaused).toBe(true);

    act(() => resumed.current.confirmReset());
    expect(useTreatmentStore.getState().pausedSession).toBeNull();
    expect(resumed.current.cycleIndex).toBe(0);
    expect(resumed.current.positionIndex).toBe(0);
  });

  it('advances across multiple cycles including long rest and bypasses zero-duration phases', () => {
    useTreatmentStore.getState().setConfig({
      cyclesPerSession: 2,
      positionDuration: 30,
      restBetweenPositions: 0,
      restBetweenCycles: 60,
    });
    const { result } = renderHook(() => useCycleSession({ onExit }));

    act(() => result.current.advance());
    expect(result.current.positionIndex).toBe(1);

    act(() => result.current.advance());
    expect(result.current.positionIndex).toBe(3);

    act(() => result.current.advance());
    expect(result.current.positionIndex).toBe(4);

    act(() => result.current.advance());
    expect(result.current.cycleIndex).toBe(1);
    expect(result.current.positionIndex).toBe(1);

    act(() => result.current.advance());
    expect(result.current.positionIndex).toBe(3);

    act(() => result.current.advance());
    expect(result.current.showCompletion).toBe(true);
    expect(result.current.sessionElapsedSeconds()).toBeGreaterThanOrEqual(0);

    act(() => result.current.advance());
    expect(result.current.showCompletion).toBe(true);
  });
});
