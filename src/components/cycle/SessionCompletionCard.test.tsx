import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SessionCompletionCard } from './SessionCompletionCard';

describe('SessionCompletionCard', () => {
  const defaultProps = {
    elapsedSeconds: 615,
    onDone: vi.fn(),
  };

  it('renders completion title, body, and elapsed time', () => {
    render(<SessionCompletionCard {...defaultProps} />);

    expect(screen.getByText('cycle.title')).toBeInTheDocument();
    expect(screen.getByText('cycle.completionTitle')).toBeInTheDocument();
    expect(screen.getByText('cycle.completionBody')).toBeInTheDocument();
    expect(screen.getByText('10m 15s')).toBeInTheDocument();
  });

  it('calls onDone when the done button is clicked', () => {
    const onDone = vi.fn();
    render(<SessionCompletionCard {...defaultProps} onDone={onDone} />);

    fireEvent.click(screen.getByRole('button', { name: 'cycle.done' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
