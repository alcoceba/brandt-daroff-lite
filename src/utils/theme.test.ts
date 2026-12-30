import { describe, it, expect, beforeEach } from 'vitest';
import { applyTheme } from './theme';
import type { ThemeId } from '@/types';

describe('applyTheme', () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.themeMode;
    document.documentElement.style.colorScheme = '';
    document.body.style.backgroundColor = '';
    document.head.innerHTML = '<meta name="theme-color" content="#020617" />';
  });

  it('sets dataset.theme, themeMode, colorScheme, body background color, and theme-color meta tag', () => {
    applyTheme('neutral');
    expect(document.documentElement.dataset.theme).toBe('neutral');
    expect(document.documentElement.dataset.themeMode).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(document.body.style.backgroundColor).toBe('rgb(9, 9, 11)');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#09090b');

    applyTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.dataset.themeMode).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(document.body.style.backgroundColor).toBe('rgb(220, 230, 245)');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#dce6f5');

    applyTheme('sand');
    expect(document.documentElement.dataset.theme).toBe('sand');
    expect(document.documentElement.dataset.themeMode).toBe('light');
    expect(document.body.style.backgroundColor).toBe('rgb(239, 228, 210)');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe('#efe4d2');
  });

  it('falls back to default theme when given an unknown value and handles missing meta tag', () => {
    document.head.innerHTML = '';
    applyTheme('invalid' as ThemeId);
    expect(document.documentElement.dataset.theme).toBe('sand');
    expect(document.documentElement.dataset.themeMode).toBe('light');
    expect(document.body.style.backgroundColor).toBe('rgb(239, 228, 210)');
  });
});
