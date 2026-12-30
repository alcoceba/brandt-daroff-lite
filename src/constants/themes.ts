import type { ThemeId, ThemeMode } from '@/types';

export interface ThemeOption {
  id: ThemeId;
  mode: ThemeMode;
  labelKey: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
  glow: string;
  themeColor: string;
}

export const DEFAULT_THEME: ThemeId = 'sand';

export const THEMES: readonly ThemeOption[] = [
  {
    id: 'indigo',
    mode: 'dark',
    labelKey: 'theme.indigo',
    bgFrom: '#020617',
    bgTo: '#312e81',
    accent: '#818cf8',
    glow: 'rgba(99, 102, 241, 0.45)',
    themeColor: '#020617',
  },
  {
    id: 'emerald',
    mode: 'dark',
    labelKey: 'theme.emerald',
    bgFrom: '#020617',
    bgTo: '#053f30',
    accent: '#34d399',
    glow: 'rgba(16, 185, 129, 0.45)',
    themeColor: '#020617',
  },
  {
    id: 'ocean',
    mode: 'dark',
    labelKey: 'theme.ocean',
    bgFrom: '#020617',
    bgTo: '#0c4a6e',
    accent: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    themeColor: '#020617',
  },
  {
    id: 'amber',
    mode: 'dark',
    labelKey: 'theme.amber',
    bgFrom: '#020617',
    bgTo: '#451a03',
    accent: '#fbbf24',
    glow: 'rgba(245, 158, 11, 0.45)',
    themeColor: '#020617',
  },
  {
    id: 'purple',
    mode: 'dark',
    labelKey: 'theme.purple',
    bgFrom: '#020617',
    bgTo: '#3b0764',
    accent: '#c084fc',
    glow: 'rgba(168, 85, 247, 0.45)',
    themeColor: '#020617',
  },
  {
    id: 'neutral',
    mode: 'dark',
    labelKey: 'theme.neutral',
    bgFrom: '#09090b',
    bgTo: '#18181b',
    accent: '#a1a1aa',
    glow: 'rgba(161, 161, 170, 0.35)',
    themeColor: '#09090b',
  },
  {
    id: 'light',
    mode: 'light',
    labelKey: 'theme.light',
    bgFrom: '#dce6f5',
    bgTo: '#c2d4ee',
    accent: '#4338ca',
    glow: 'rgba(67, 56, 202, 0.28)',
    themeColor: '#dce6f5',
  },
  {
    id: 'sand',
    mode: 'light',
    labelKey: 'theme.sand',
    bgFrom: '#efe4d2',
    bgTo: '#ddcab0',
    accent: '#b45309',
    glow: 'rgba(180, 83, 9, 0.28)',
    themeColor: '#efe4d2',
  },
];

export function isValidTheme(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEMES.some((item) => item.id === value);
}

export function getThemeOption(id: ThemeId): ThemeOption {
  return (
    THEMES.find((item) => item.id === id) ??
    THEMES.find((item) => item.id === DEFAULT_THEME) ??
    THEMES[0]
  );
}
