import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmDialog } from './ConfirmDialog';

describe('ConfirmDialog drawer', () => {
  const defaultProps = {
    open: true,
    title: 'Test Title',
    body: 'Test Body',
    confirmLabel: 'Confirm Option',
    cancelLabel: 'Cancel Option',
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing if open is false', () => {
    const { container } = render(<ConfirmDialog {...defaultProps} open={false} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders inside a bottom sheet with title, body, and action buttons', () => {
    render(<ConfirmDialog {...defaultProps} />);

    expect(screen.getByRole('dialog', { name: 'Test Title' })).toBeInTheDocument();
    expect(screen.getByText('Test Body')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm Option' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel Option' })).toBeInTheDocument();
  });

  it('uses default i18n labels when labels are not provided', () => {
    render(
      <ConfirmDialog
        open={true}
        title="Title"
        body="Body"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'common.confirm' })).toBeInTheDocument();
    expect(screen.getByText('common.cancel')).toBeInTheDocument();
  });

  it('triggers onConfirm and onCancel via buttons, overlay click, and Escape', () => {
    render(<ConfirmDialog {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Option' }));
    expect(defaultProps.onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel Option' }));
    fireEvent.click(screen.getByRole('dialog', { name: 'Test Title' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(defaultProps.onCancel).toHaveBeenCalledTimes(3);
  });

  it('applies solid-danger class when danger is true and primary rim-glow when false', () => {
    const { rerender } = render(<ConfirmDialog {...defaultProps} danger nested />);
    expect(screen.getByRole('button', { name: 'Confirm Option' })).toHaveClass('btn-solid-red');

    rerender(<ConfirmDialog {...defaultProps} danger={false} />);
    expect(screen.getByRole('button', { name: 'Confirm Option' })).toHaveClass('btn-rim-gyr');
  });
});
