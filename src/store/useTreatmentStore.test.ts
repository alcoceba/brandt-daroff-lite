import { describe, it, expect, beforeEach } from 'vitest';
import { useTreatmentStore } from './useTreatmentStore';
import { DEFAULT_CONFIG, DEFAULT_SETTINGS } from '@/constants/treatment';

describe('useTreatmentStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useTreatmentStore.getState().fullReset();
  });

  it('initializes with default state', () => {
    const state = useTreatmentStore.getState();
    expect(state.language).toBe('en');
    expect(state.theme).toBe('indigo');
    expect(state.config).toEqual(DEFAULT_CONFIG);
    expect(state.settings).toEqual(DEFAULT_SETTINGS);
    expect(state.onboardingComplete).toBe(false);
  });

  it('updates language, theme, and config', () => {
    useTreatmentStore.getState().setLanguage('ca');
    useTreatmentStore.getState().setTheme('emerald');
    useTreatmentStore.getState().setConfig({ positionDuration: 45, cyclesPerSession: 3 });

    const state = useTreatmentStore.getState();
    expect(state.language).toBe('ca');
    expect(state.theme).toBe('emerald');
    expect(state.config.positionDuration).toBe(45);
    expect(state.config.cyclesPerSession).toBe(3);
    expect(state.config.restBetweenPositions).toBe(DEFAULT_CONFIG.restBetweenPositions);

    const persisted = JSON.parse(localStorage.getItem('brandt-daroff-lite-store') || '{}');
    expect(persisted.state?.theme).toBe('emerald');
  });

  it('completes onboarding and toggles audio/vibration settings', () => {
    useTreatmentStore.getState().completeOnboarding();
    useTreatmentStore.getState().toggleSound();
    useTreatmentStore.getState().toggleVibration();

    const state = useTreatmentStore.getState();
    expect(state.onboardingComplete).toBe(true);
    expect(state.settings.sound).toBe(false);
    expect(state.settings.vibration).toBe(false);
  });

  it('fullReset restores initial defaults', () => {
    useTreatmentStore.getState().setLanguage('es');
    useTreatmentStore.getState().setTheme('purple');
    useTreatmentStore.getState().setConfig({ cyclesPerSession: 8 });
    useTreatmentStore.getState().completeOnboarding();
    useTreatmentStore.getState().toggleSound();

    useTreatmentStore.getState().fullReset();

    const state = useTreatmentStore.getState();
    expect(state.language).toBe('en');
    expect(state.theme).toBe('indigo');
    expect(state.config).toEqual(DEFAULT_CONFIG);
    expect(state.settings).toEqual(DEFAULT_SETTINGS);
    expect(state.onboardingComplete).toBe(false);
    expect(state.pausedSession).toBeNull();
  });

  it('keeps pausedSession in memory only and clears it on config edit or fullReset', () => {
    useTreatmentStore.getState().savePausedSession({
      cycleIndex: 1,
      positionIndex: 2,
      secondsRemaining: 14,
      elapsedSeconds: 80,
    });

    expect(useTreatmentStore.getState().pausedSession).toEqual({
      cycleIndex: 1,
      positionIndex: 2,
      secondsRemaining: 14,
      elapsedSeconds: 80,
    });

    const persisted = JSON.parse(localStorage.getItem('brandt-daroff-lite-store') || '{}');
    expect(persisted.state?.pausedSession).toBeUndefined();

    useTreatmentStore.getState().setConfig({ positionDuration: 45 });
    expect(useTreatmentStore.getState().pausedSession).toBeNull();

    useTreatmentStore.getState().savePausedSession({
      cycleIndex: 0,
      positionIndex: 1,
      secondsRemaining: 20,
      elapsedSeconds: 10,
    });
    useTreatmentStore.getState().clearPausedSession();
    expect(useTreatmentStore.getState().pausedSession).toBeNull();
  });
});
