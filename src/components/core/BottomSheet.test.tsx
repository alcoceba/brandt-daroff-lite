import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { BottomSheet } from './BottomSheet';

describe('BottomSheet', () => {
  it('renders nothing when closed and renders dialog when open', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <BottomSheet open={false} onClose={onClose} title="Sheet title">
        <div>Body</div>
      </BottomSheet>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <BottomSheet open onClose={onClose} title="Sheet title">
        <div>Body</div>
      </BottomSheet>,
    );
    expect(screen.getByRole('dialog', { name: 'Sheet title' })).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
  });

  it('calls onClose on close button, backdrop click, and Escape', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open onClose={onClose} title="Sheet title">
        <div>Body</div>
      </BottomSheet>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'common.cancel' }));
    fireEvent.click(screen.getByRole('dialog'));
    fireEvent.keyDown(window, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('applies stacked receding styles, honors disableEscape, and animates close when matchMedia exists', () => {
    vi.useFakeTimers();
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as typeof window.matchMedia;

    const onClose = vi.fn();
    const { rerender } = render(
      <BottomSheet
        open
        stacked
        nested
        disableEscape
        headerAction={<span>Action</span>}
        onClose={onClose}
        title="Parent sheet"
      >
        <div>Parent body</div>
      </BottomSheet>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Parent sheet' });
    expect(dialog.querySelector('[class*="scale-[0.94]"]')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('Parent body'));
    expect(onClose).not.toHaveBeenCalled();

    rerender(
      <BottomSheet open={false} onClose={onClose} title="Parent sheet">
        <div>Parent body</div>
      </BottomSheet>,
    );
    expect(screen.getByRole('dialog', { hidden: true })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument();

    window.matchMedia = originalMatchMedia;
    vi.useRealTimers();
  });
});
