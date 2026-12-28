import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, within, act } from '@testing-library/react';
import App from './App';
import { useTreatmentStore } from '@/store/useTreatmentStore';

function passSplash() {
  act(() => vi.advanceTimersByTime(1300));
}

describe('App routing', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
    useTreatmentStore.getState().fullReset();
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    window.history.replaceState(null, '', '/');
    vi.useRealTimers();
  });

  it('shows a splash screen on first render', () => {
    render(<App />);
    expect(screen.getByRole('img', { name: 'app.name' })).toBeInTheDocument();
    expect(screen.queryByText('wizard.disclaimerTitle')).not.toBeInTheDocument();
  });

  it('renders single-step intro after splash when onboarding is not complete', () => {
    render(<App />);
    passSplash();
    expect(screen.getByText('wizard.disclaimerTitle')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'language.title' })).toBeInTheDocument();
  });

  it('renders Home after splash when onboarding is complete', () => {
    useTreatmentStore.getState().completeOnboarding();
    render(<App />);
    passSplash();
    expect(screen.getByRole('button', { name: 'home.start' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'home.reconfigure' })).toBeInTheDocument();
  });

  it('completing the single-step intro navigates straight to home', () => {
    render(<App />);
    passSplash();

    fireEvent.click(screen.getByRole('button', { name: /wizard\.disclaimerContinue/i }));
    expect(screen.getByRole('button', { name: 'home.start' })).toBeInTheDocument();
  });

  it('starting the timer navigates straight to the cycle screen and back to home', () => {
    useTreatmentStore.getState().completeOnboarding();
    render(<App />);
    passSplash();

    fireEvent.click(screen.getByRole('button', { name: 'home.start' }));
    expect(screen.getByText('position.sitting')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'common.back' }));
    expect(screen.getByRole('button', { name: 'home.start' })).toBeInTheDocument();
  });

  it('opens edit timings, feedback sheet, and dedicated privacy page from home and footer', () => {
    useTreatmentStore.getState().completeOnboarding();
    render(<App />);
    passSplash();

    fireEvent.click(screen.getByRole('button', { name: 'home.reconfigure' }));
    const editSheet = screen.getByRole('dialog', { name: 'home.reconfigure' });
    expect(within(editSheet).getByRole('button', { name: /wizard\.save/i })).toBeInTheDocument();
    fireEvent.click(within(editSheet).getByRole('button', { name: 'common.cancel' }));
    expect(screen.queryByRole('dialog', { name: 'home.reconfigure' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'footer.feedback' }));
    const feedbackSheet = screen.getByRole('dialog', { name: 'feedback.title' });
    fireEvent.click(within(feedbackSheet).getByRole('button', { name: 'common.cancel' }));
    expect(screen.queryByRole('dialog', { name: 'feedback.title' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'footer.legal' }));
    expect(screen.getByRole('heading', { name: 'legal.title' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#privacy');

    fireEvent.click(screen.getByRole('button', { name: 'common.back' }));
    expect(screen.getByRole('button', { name: 'home.start' })).toBeInTheDocument();
    expect(window.location.hash).toBe('');
  });

  it('opens privacy page directly when landing on #privacy hash and responds to hashchange', () => {
    useTreatmentStore.getState().completeOnboarding();
    window.history.replaceState(null, '', '#privacy');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'legal.title' })).toBeInTheDocument();

    act(() => {
      window.location.hash = '';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('button', { name: 'home.start' })).toBeInTheDocument();

    act(() => {
      window.location.hash = '#legal';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('heading', { name: 'legal.title' })).toBeInTheDocument();
  });

  it('opens stacked reconfigure sheet and navigates to privacy page from settings sheet', () => {
    useTreatmentStore.getState().completeOnboarding();
    render(<App />);
    passSplash();

    fireEvent.click(screen.getByRole('button', { name: 'home.settings' }));
    const settingsSheet = screen.getByRole('dialog', { name: 'settings.title' });

    fireEvent.click(within(settingsSheet).getByRole('button', { name: /home\.reconfigure/i }));
    const editSheet = screen.getByRole('dialog', { name: 'home.reconfigure' });
    fireEvent.click(within(editSheet).getByRole('button', { name: 'common.cancel' }));
    expect(screen.getByRole('dialog', { name: 'settings.title' })).toBeInTheDocument();

    fireEvent.click(within(settingsSheet).getByRole('button', { name: /settings\.legal/i }));
    expect(screen.getByRole('heading', { name: 'legal.title' })).toBeInTheDocument();
  });

  it('applies selected theme to document root', () => {
    useTreatmentStore.getState().completeOnboarding();
    render(<App />);
    passSplash();

    expect(document.documentElement.dataset.theme).toBe('indigo');

    fireEvent.click(screen.getByRole('button', { name: 'home.settings' }));
    const settingsSheet = screen.getByRole('dialog', { name: 'settings.title' });
    fireEvent.click(within(settingsSheet).getByRole('button', { name: /settings\.theme/i }));
    const themeSheet = screen.getByRole('dialog', { name: 'theme.title' });
    fireEvent.click(within(themeSheet).getByRole('button', { name: 'theme.amber' }));

    expect(document.documentElement.dataset.theme).toBe('amber');
  });

  it('auto-opens feedback sheet on the 3rd home visit and marks dismissed if closed without voting', () => {
    useTreatmentStore.getState().completeOnboarding();
    useTreatmentStore.getState().incrementFeedbackOpenCount();
    useTreatmentStore.getState().incrementFeedbackOpenCount();

    render(<App />);
    passSplash();

    const feedbackDialog = screen.getByRole('dialog', { name: 'feedback.title' });
    expect(feedbackDialog).toBeInTheDocument();

    fireEvent.click(within(feedbackDialog).getByRole('button', { name: 'common.cancel' }));
    expect(useTreatmentStore.getState().feedback.dismissed).toBe(true);
  });

  it('full reset from settings sheet returns to the intro screen', () => {
    useTreatmentStore.getState().completeOnboarding();
    render(<App />);
    passSplash();

    fireEvent.click(screen.getByRole('button', { name: 'home.settings' }));
    const sheet = screen.getByRole('dialog', { name: 'settings.title' });
    fireEvent.click(within(sheet).getByRole('button', { name: /home\.reset/i }));
    const confirmDialog = screen.getByRole('dialog', { name: 'home.resetTitle' });
    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'home.reset' }));

    expect(screen.getByText('wizard.disclaimerTitle')).toBeInTheDocument();
  });

  it('uses document.startViewTransition when available and detects browser languages', async () => {
    const finished = Promise.resolve();
    const startViewTransition = vi.fn((cb: () => void) => {
      cb();
      return { finished };
    });
    Object.defineProperty(document, 'startViewTransition', {
      value: startViewTransition,
      configurable: true,
    });

    const originalLanguage = navigator.language;
    for (const [navLang, expected] of [
      ['ca-ES', 'ca'],
      ['es-ES', 'es'],
      ['eu-ES', 'eu'],
      ['gl-ES', 'gl'],
      ['fr-FR', 'fr'],
      ['de-DE', 'de'],
      ['pt-BR', 'pt'],
      ['ja-JP', 'ja'],
      ['zh-CN', 'zh'],
      ['sv-SE', 'en'],
    ] as const) {
      Object.defineProperty(navigator, 'language', { value: navLang, configurable: true });
      useTreatmentStore.getState().fullReset();
      const { unmount } = render(<App />);
      passSplash();
      expect(useTreatmentStore.getState().language).toBe(expected);
      unmount();
    }

    Object.defineProperty(navigator, 'language', { value: originalLanguage, configurable: true });
    expect(startViewTransition).toHaveBeenCalled();
    await act(async () => {
      await finished;
    });
    delete (document as unknown as { startViewTransition?: unknown }).startViewTransition;
  });

  it('sets iris-in, iris-out, sheet-in, and sheet-out view transition attributes and iris origin variables', async () => {
    const transitions: string[] = [];
    const finished = Promise.resolve();
    const startViewTransition = vi.fn((cb: () => void) => {
      transitions.push(document.documentElement.dataset.transition ?? '');
      cb();
      return { finished };
    });
    Object.defineProperty(document, 'startViewTransition', {
      value: startViewTransition,
      configurable: true,
    });

    useTreatmentStore.getState().completeOnboarding();
    render(<App />);
    passSplash();

    const shell = document.querySelector('.app-shell') as HTMLElement;
    const heroBtn = document.querySelector('[data-iris-origin]') as HTMLElement;
    vi.spyOn(shell, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 0,
      width: 480,
      height: 800,
      right: 580,
      bottom: 800,
      x: 100,
      y: 0,
      toJSON: () => ({}),
    });
    vi.spyOn(heroBtn, 'getBoundingClientRect').mockReturnValue({
      left: 244,
      top: 280,
      width: 192,
      height: 192,
      right: 436,
      bottom: 472,
      x: 244,
      y: 280,
      toJSON: () => ({}),
    });

    fireEvent.click(heroBtn);
    expect(document.documentElement.style.getPropertyValue('--iris-x')).toBe('240.0px');
    expect(document.documentElement.style.getPropertyValue('--iris-y')).toBe('376.0px');
    expect(document.documentElement.style.getPropertyValue('--iris-r')).toBe('96.0px');
    expect(Number.parseFloat(document.documentElement.style.getPropertyValue('--iris-r-max'))).toBeGreaterThan(480);

    fireEvent.click(screen.getByRole('button', { name: 'common.back' }));
    fireEvent.click(screen.getByRole('button', { name: 'footer.legal' }));
    fireEvent.click(screen.getByRole('button', { name: 'common.back' }));

    expect(transitions).toContain('iris-in');
    expect(transitions).toContain('iris-out');
    expect(transitions).toContain('sheet-in');
    expect(transitions).toContain('sheet-out');

    await act(async () => {
      await finished;
    });
    delete (document as unknown as { startViewTransition?: unknown }).startViewTransition;
  });
});
