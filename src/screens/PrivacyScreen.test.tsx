import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PrivacyScreen } from './PrivacyScreen';

describe('PrivacyScreen', () => {
  it('renders all revised privacy, GoatCounter, feedback, and legal sections', () => {
    const onBack = vi.fn();
    render(<PrivacyScreen onBack={onBack} />);

    expect(screen.getByRole('heading', { name: 'legal.title' })).toBeInTheDocument();
    expect(screen.getByText('legal.medicalDisclaimerTitle')).toBeInTheDocument();
    expect(screen.getByText('legal.privacyTitle')).toBeInTheDocument();
    expect(screen.getByText('legal.analyticsTitle')).toBeInTheDocument();
    expect(screen.getByText('legal.feedbackTitle')).toBeInTheDocument();
    expect(screen.getByText('legal.termsTitle')).toBeInTheDocument();
    expect(screen.getByText('legal.contactTitle')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'common.back' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
