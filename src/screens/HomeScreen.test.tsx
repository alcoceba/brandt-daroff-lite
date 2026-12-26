import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { HomeScreen } from './HomeScreen';
import { useTreatmentStore } from '@/store/useTreatmentStore';

describe('HomeScreen', () => {
  const onStartTimer = vi.fn();
  const onEditConfig = vi.fn();
  const onOpenSettings = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useTreatmentStore.getState().fullReset();
  });

  it('renders hero start button, edit button, and top bar controls', () => {
    render(
      <HomeScreen
        onStartTimer={onStartTimer}
        onEditConfig={onEditConfig}
        onOpenSettings={onOpenSettings}
      />,
    );

    expect(screen.getByRole('button', { name: 'home.start' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'home.reconfigure' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'home.settings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'cycle.mute' })).toBeInTheDocument();
  });

  it('invokes callbacks and toggles sound', () => {
    render(
      <HomeScreen
        onStartTimer={onStartTimer}
        onEditConfig={onEditConfig}
        onOpenSettings={onOpenSettings}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'home.start' }));
    expect(onStartTimer).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'home.reconfigure' }));
    expect(onEditConfig).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'home.settings' }));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);

    expect(useTreatmentStore.getState().settings.sound).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'cycle.mute' }));
    expect(useTreatmentStore.getState().settings.sound).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'cycle.unmute' }));
    expect(useTreatmentStore.getState().settings.sound).toBe(true);
  });

  it('shows continue hero and restart pill when a paused session exists', () => {
    useTreatmentStore.getState().savePausedSession({
      cycleIndex: 1,
      positionIndex: 1,
      secondsRemaining: 18,
      elapsedSeconds: 95,
    });

    render(
      <HomeScreen
        onStartTimer={onStartTimer}
        onEditConfig={onEditConfig}
        onOpenSettings={onOpenSettings}
      />,
    );

    const continueBtn = screen.getByRole('button', { name: 'home.resume' });
    expect(continueBtn).toBeInTheDocument();
    fireEvent.click(continueBtn);
    expect(onStartTimer).toHaveBeenCalledTimes(1);

    const restartBtn = screen.getByRole('button', { name: 'home.restartShort' });
    expect(restartBtn).toBeInTheDocument();
    fireEvent.click(restartBtn);

    const confirmDrawer = screen.getByRole('dialog', { name: 'home.confirmRestartTitle' });
    expect(confirmDrawer).toBeInTheDocument();
    expect(useTreatmentStore.getState().pausedSession).not.toBeNull();

    fireEvent.click(within(confirmDrawer).getByText('common.cancel'));
    expect(useTreatmentStore.getState().pausedSession).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'home.restartShort' }));
    const confirmDrawerAgain = screen.getByRole('dialog', { name: 'home.confirmRestartTitle' });
    fireEvent.click(within(confirmDrawerAgain).getByRole('button', { name: /home\.restartShort/i }));

    expect(useTreatmentStore.getState().pausedSession).toBeNull();
    expect(screen.getByRole('button', { name: 'home.start' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'home.restartShort' })).not.toBeInTheDocument();
  });
});
