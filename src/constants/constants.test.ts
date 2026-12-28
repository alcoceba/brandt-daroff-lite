import { describe, it, expect } from 'vitest';
import { LANGUAGES } from './languages';
import { DEFAULT_THEME, THEMES, getThemeOption, isValidTheme } from './themes';
import { DEFAULT_CONFIG, DEFAULT_SETTINGS } from './treatment';
import { POSITIONS, getDurationSeconds, getEstimatedSessionSeconds } from './positions';
import type { ThemeId } from '@/types';

describe('constants', () => {
  it('defines 15 supported languages', () => {
    expect(LANGUAGES.map((l) => l.code)).toEqual([
      'en',
      'ca',
      'es',
      'eu',
      'gl',
      'fr',
      'de',
      'pt',
      'it',
      'nl',
      'pl',
      'zh',
      'ja',
      'ko',
      'hi',
    ]);
  });

  it('defines 8 selectable themes with helpers', () => {
    expect(DEFAULT_THEME).toBe('indigo');
    expect(THEMES.map((t) => t.id)).toEqual([
      'indigo',
      'emerald',
      'ocean',
      'amber',
      'purple',
      'neutral',
      'light',
      'sand',
    ]);
    expect(isValidTheme('emerald')).toBe(true);
    expect(isValidTheme('light')).toBe(true);
    expect(isValidTheme('sand')).toBe(true);
    expect(isValidTheme('unknown')).toBe(false);
    expect(isValidTheme(null)).toBe(false);
    expect(getThemeOption('ocean').mode).toBe('dark');
    expect(getThemeOption('light').mode).toBe('light');
    expect(getThemeOption('sand').labelKey).toBe('theme.sand');
    expect(getThemeOption('unknown' as ThemeId).id).toBe('indigo');
  });

  it('provides Brandt-Daroff default timer values', () => {
    expect(DEFAULT_CONFIG).toEqual({
      positionDuration: 30,
      restBetweenPositions: 30,
      restBetweenCycles: 120,
      cyclesPerSession: 5,
    });
    expect(DEFAULT_SETTINGS).toEqual({
      sound: true,
      vibration: true,
    });
  });

  it('computes position durations and estimated session duration', () => {
    expect(POSITIONS).toHaveLength(5);
    expect(getDurationSeconds(POSITIONS[0], DEFAULT_CONFIG)).toBe(0);
    expect(getDurationSeconds(POSITIONS[1], DEFAULT_CONFIG)).toBe(30);
    expect(getDurationSeconds(POSITIONS[2], DEFAULT_CONFIG)).toBe(30);
    expect(getDurationSeconds(POSITIONS[3], DEFAULT_CONFIG)).toBe(30);
    expect(getDurationSeconds(POSITIONS[4], DEFAULT_CONFIG)).toBe(120);
    expect(getEstimatedSessionSeconds(DEFAULT_CONFIG)).toBe(930);
  });
});
