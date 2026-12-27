import { describe, it, expect } from 'vitest';
import { LANGUAGES } from './languages';
import { DEFAULT_CONFIG, DEFAULT_SETTINGS } from './treatment';
import { POSITIONS, getDurationSeconds, getEstimatedSessionSeconds } from './positions';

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
