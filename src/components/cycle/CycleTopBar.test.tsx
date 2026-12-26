import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CycleTopBar } from './CycleTopBar';

describe('CycleTopBar', () => {
  const defaultProps = {
    onBack: vi.fn(),
    onReset: vi.fn(),
    soundEnabled: true,
    onToggleSound: vi.fn(),
    moreActionsLabel: 'More actions',
    muteLabel: 'Mute',
    unmuteLabel: 'Unmute',
    resetLabel: 'Reset',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('toggles overflow menu and triggers reset, sound toggle, and back callbacks', () => {
    const { rerender } = render(<CycleTopBar {...defaultProps} title="Timer" />);

    expect(screen.getByRole('heading', { name: 'Timer' })).toBeInTheDocument();

    const moreBtn = screen.getByRole('button', { name: 'More actions' });
    expect(moreBtn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(moreBtn);
    expect(moreBtn).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(defaultProps.onReset).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Mute' }));
    expect(defaultProps.onToggleSound).toHaveBeenCalledTimes(1);

    rerender(<CycleTopBar {...defaultProps} soundEnabled={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Unmute' }));
    expect(defaultProps.onToggleSound).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole('button', { name: 'common.back' }));
    expect(defaultProps.onBack).toHaveBeenCalledTimes(1);
  });
});
