import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CycleSessionScreen } from './CycleSessionScreen';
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

describe('CycleSessionScreen', () => {
  const onExit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useTreatmentStore.getState().fullReset();
  });

  it('renders top bar, sitting position, and start button', () => {
    render(<CycleSessionScreen onExit={onExit} />);

    expect(screen.getByRole('button', { name: 'common.back' })).toBeInTheDocument();
    expect(screen.getByText('position.sitting')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cycle\.start/i })).toBeInTheDocument();
  });

  it('advances to lying-right when Start is clicked', () => {
    render(<CycleSessionScreen onExit={onExit} />);

    fireEvent.click(screen.getByRole('button', { name: /cycle\.start/i }));
    expect(screen.getByText('position.lyingRight')).toBeInTheDocument();
  });

  it('calls onExit when back button is clicked', () => {
    render(<CycleSessionScreen onExit={onExit} />);

    fireEvent.click(screen.getByRole('button', { name: 'common.back' }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('shows completion card after completing all cycles', () => {
    useTreatmentStore.getState().setConfig({ cyclesPerSession: 1 });
    render(<CycleSessionScreen onExit={onExit} />);

    fireEvent.click(screen.getByRole('button', { name: /cycle\.start/i }));
    fireEvent.click(screen.getByRole('button', { name: /cycle\.next/i }));
    fireEvent.click(screen.getByRole('button', { name: /cycle\.next/i }));
    fireEvent.click(screen.getByRole('button', { name: /cycle\.next/i }));

    expect(screen.getByText('cycle.completionTitle')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'cycle.done' }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it('toggles sound and handles reset confirmation dialog via top bar menu', () => {
    render(<CycleSessionScreen onExit={onExit} />);

    fireEvent.click(screen.getByRole('button', { name: /cycle\.start/i }));
    fireEvent.click(screen.getByRole('button', { name: 'cycle.moreActions' }));

    fireEvent.click(screen.getByRole('button', { name: 'cycle.mute' }));
    expect(useTreatmentStore.getState().settings.sound).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'cycle.unmute' }));
    expect(useTreatmentStore.getState().settings.sound).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'cycle.resetProcess' }));
    expect(screen.getByRole('dialog', { name: 'cycle.resetProcess' })).toBeInTheDocument();
    fireEvent.click(screen.getByText('common.cancel'));
    expect(screen.queryByRole('dialog', { name: 'cycle.resetProcess' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'cycle.resetProcess' }));
    const confirmBtns = screen.getAllByRole('button', { name: 'cycle.resetProcess' });
    fireEvent.click(confirmBtns[confirmBtns.length - 1]);
    expect(screen.getByText('position.sitting')).toBeInTheDocument();
  });

  it('shows only the resume button on paused recovery until pressed', () => {
    useTreatmentStore.getState().savePausedSession({
      cycleIndex: 0,
      positionIndex: 1,
      secondsRemaining: 19,
      elapsedSeconds: 11,
    });

    render(<CycleSessionScreen onExit={onExit} />);

    const resumeBtn = screen.getByRole('button', { name: /cycle\.resume/i });
    expect(resumeBtn).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'cycle.next' })).not.toBeInTheDocument();

    fireEvent.click(resumeBtn);
    expect(screen.getByRole('button', { name: 'cycle.pause' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'cycle.next' })).toBeInTheDocument();
  });

  it('triggers iris pulse, ring bloom, and directional 3D medallion flip across step changes', () => {
    const { container } = render(<CycleSessionScreen onExit={onExit} />);

    expect(container.querySelector('.animate-step-iris-wave')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /cycle\.start/i }));
    expect(container.querySelector('.animate-step-iris-wave')).toBeInTheDocument();
    expect(container.querySelector('.animate-medallion-flip-right')).toBeInTheDocument();
    expect(container.querySelector('.animate-timer-bloom')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cycle\.next/i }));
    expect(container.querySelector('.animate-medallion-flip-up')).toBeInTheDocument();
    expect(container.querySelector('.animate-timer-pulse')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cycle\.next/i }));
    expect(container.querySelector('.animate-medallion-flip-left')).toBeInTheDocument();
    expect(container.querySelector('.animate-timer-pulse')).toBeInTheDocument();
  });
});
