import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ReconfigureSheet } from './ReconfigureSheet';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { DEFAULT_CONFIG } from '@/constants/treatment';

describe('ReconfigureSheet', () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useTreatmentStore.getState().fullReset();
  });

  it('does not render when closed', () => {
    render(<ReconfigureSheet open={false} onClose={onClose} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders selectable phase tiles, focused editor, cycles control, and save button', () => {
    render(<ReconfigureSheet open onClose={onClose} />);

    expect(screen.getByRole('dialog', { name: 'home.reconfigure' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'home.sequenceTitle' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'wizard.defaults' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /wizard\.save/i })).toBeInTheDocument();
  });

  it('switches phases, applies presets/steppers, updates cycles, and saves to the store', () => {
    render(<ReconfigureSheet open onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: '45s' }));
    fireEvent.click(screen.getByRole('button', { name: 'increase' }));
    fireEvent.click(screen.getByRole('button', { name: 'decrease' }));
    fireEvent.click(screen.getByRole('button', { name: /home\.stepRest/i }));
    fireEvent.click(screen.getByRole('button', { name: /home\.stepLeft/i }));
    fireEvent.click(screen.getByRole('button', { name: /home\.stepLongRest/i }));
    fireEvent.click(screen.getByRole('button', { name: '3m' }));
    fireEvent.click(screen.getByRole('button', { name: 'increase cycles' }));
    fireEvent.click(screen.getByRole('button', { name: 'decrease cycles' }));
    fireEvent.click(screen.getByRole('button', { name: 'increase cycles' }));

    fireEvent.click(screen.getByRole('button', { name: /wizard\.save/i }));

    const config = useTreatmentStore.getState().config;
    expect(config.positionDuration).toBe(45);
    expect(config.restBetweenCycles).toBe(180);
    expect(config.cyclesPerSession).toBe(6);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('restores defaults when restore button is clicked', () => {
    useTreatmentStore.getState().setConfig({ ...DEFAULT_CONFIG, positionDuration: 60 });
    render(<ReconfigureSheet open onClose={onClose} />);

    const restoreBtn = screen.getByRole('button', { name: 'wizard.defaults' });
    expect(restoreBtn).toBeEnabled();
    fireEvent.click(restoreBtn);
    fireEvent.click(screen.getByRole('button', { name: /wizard\.save/i }));

    expect(useTreatmentStore.getState().config.positionDuration).toBe(DEFAULT_CONFIG.positionDuration);
  });
});
