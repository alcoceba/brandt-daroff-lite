import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WizardScreen } from './WizardScreen';
import { useTreatmentStore } from '@/store/useTreatmentStore';

describe('WizardScreen', () => {
  const onDone = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useTreatmentStore.getState().fullReset();
  });

  it('renders intro with bottom-anchored notice and scalable language sheet', () => {
    render(<WizardScreen onDone={onDone} detectedLanguage="en" />);

    expect(screen.getByText('wizard.disclaimerTitle')).toBeInTheDocument();
    expect(screen.getByText('wizard.disclaimerShortBody')).toBeInTheDocument();
    expect(screen.getByText('wizard.storagePrivacyShort')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'language.title' }));
    expect(screen.getByRole('dialog', { name: 'language.title' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Català/i }));
    expect(useTreatmentStore.getState().language).toBe('ca');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /wizard\.disclaimerContinue/i }));
    expect(useTreatmentStore.getState().onboardingComplete).toBe(true);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('falls back to stored language when detectedLanguage is omitted and closes language sheet cleanly', () => {
    useTreatmentStore.getState().setLanguage('fr');
    render(<WizardScreen onDone={onDone} />);

    fireEvent.click(screen.getByRole('button', { name: 'language.title' }));
    expect(screen.getByRole('dialog', { name: 'language.title' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'common.cancel' }));
    expect(screen.queryByRole('dialog', { name: 'language.title' })).not.toBeInTheDocument();
  });

  it('opens theme sheet from intro screen and updates selected theme', () => {
    render(<WizardScreen onDone={onDone} detectedLanguage="en" />);

    fireEvent.click(screen.getByRole('button', { name: 'theme.title' }));
    expect(screen.getByRole('dialog', { name: 'theme.title' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'theme.emerald' }));
    expect(useTreatmentStore.getState().theme).toBe('emerald');

    fireEvent.click(screen.getByRole('button', { name: 'common.cancel' }));
    expect(screen.queryByRole('dialog', { name: 'theme.title' })).not.toBeInTheDocument();
  });
});
