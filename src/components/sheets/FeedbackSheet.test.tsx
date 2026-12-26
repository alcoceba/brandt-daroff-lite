import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FeedbackSheet } from './FeedbackSheet';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import * as feedbackUtils from '@/utils/feedback';

describe('FeedbackSheet', () => {
  const onClose = vi.fn();

  beforeEach(() => {
    useTreatmentStore.getState().fullReset();
    vi.clearAllMocks();
    vi.spyOn(feedbackUtils, 'submitAnonymousFeedback').mockResolvedValue({ sent: true });
  });

  it('does not render when closed', () => {
    render(<FeedbackSheet open={false} onClose={onClose} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('submits a rating, saves it to store, and shows clean thank-you message', () => {
    render(<FeedbackSheet open onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /feedback\.ratingGreat/i }));

    expect(useTreatmentStore.getState().feedback.submitted).toBe(true);
    expect(useTreatmentStore.getState().feedback.rating).toBe('great');
    expect(feedbackUtils.submitAnonymousFeedback).toHaveBeenCalledWith({ rating: 'great' });
    expect(screen.getByText('feedback.thanksBody')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('dismisses prompt only when closed during an auto-prompt without voting', () => {
    const { rerender } = render(<FeedbackSheet open onClose={onClose} isAutoPrompt={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'common.cancel' }));
    expect(useTreatmentStore.getState().feedback.dismissed).toBe(false);

    rerender(<FeedbackSheet open onClose={onClose} isAutoPrompt />);
    fireEvent.click(screen.getByRole('button', { name: 'common.cancel' }));
    expect(useTreatmentStore.getState().feedback.dismissed).toBe(true);
  });
});
