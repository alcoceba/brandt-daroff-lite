import type { ThemeId } from '@/types';
import { DEFAULT_THEME, getThemeOption, isValidTheme } from '@/constants/themes';

export function applyTheme(theme: ThemeId): void {
  if (typeof document === 'undefined') return;
  const validTheme = isValidTheme(theme) ? theme : DEFAULT_THEME;
  const option = getThemeOption(validTheme);

  document.documentElement.dataset.theme = validTheme;
  document.documentElement.dataset.themeMode = option.mode;
  document.documentElement.style.colorScheme = option.mode;
  if (document.body) {
    document.body.style.backgroundColor = option.bgFrom;
  }

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', option.themeColor);
  }
}
