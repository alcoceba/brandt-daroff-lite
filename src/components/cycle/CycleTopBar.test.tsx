import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CycleTopBar } from './CycleTopBar';

describe('CycleTopBar', () => {
  const defaultProps = {
    onBack: vi.fn(),
    onReset: vi.fn(),
    soundEnabled: true,
    onToggleSound: vi.fn(),
    muteLabel: 'Mute',
    unmuteLabel: 'Unmute',
    resetLabel: 'Reset',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('always displays sound toggle and reset buttons and triggers callbacks', () => {
    const { rerender } = render(<CycleTopBar {...defaultProps} title="Timer" />);

    expect(screen.getByRole('heading', { name: 'Timer' })).toBeInTheDocument();

    const muteBtn = screen.getByRole('button', { name: 'Mute' });
    expect(muteBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(muteBtn);
    expect(defaultProps.onToggleSound).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(defaultProps.onReset).toHaveBeenCalledTimes(1);

    rerender(<CycleTopBar {...defaultProps} soundEnabled={false} />);
    const unmuteBtn = screen.getByRole('button', { name: 'Unmute' });
    expect(unmuteBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(unmuteBtn);
    expect(defaultProps.onToggleSound).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole('button', { name: 'common.back' }));
    expect(defaultProps.onBack).toHaveBeenCalledTimes(1);
  });
});
