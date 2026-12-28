import { useEffect } from 'react';
import type { Preview } from '@storybook/react-vite';
import i18n from '../src/i18n';
import '../src/index.css';
import { DEFAULT_THEME, THEMES } from '../src/constants/themes';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../src/constants/languages';
import { applyTheme } from '../src/utils/theme';
import { useTreatmentStore } from '../src/store/useTreatmentStore';
import type { Language, ThemeId } from '../src/types';

const THEME_LABELS: Record<ThemeId, string> = {
  indigo: 'Indigo (Dark)',
  emerald: 'Emerald (Dark)',
  ocean: 'Ocean (Dark)',
  amber: 'Amber (Dark)',
  purple: 'Purple (Dark)',
  neutral: 'Neutral (Dark)',
  light: 'Daylight (Light)',
  sand: 'Sand (Light)',
};

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'App theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: THEMES.map((item) => ({
          value: item.id,
          title: THEME_LABELS[item.id],
        })),
        dynamicTitle: true,
      },
    },
    locale: {
      description: 'App language',
      toolbar: {
        title: 'Language',
        icon: 'globe',
        items: LANGUAGES.map((lang) => ({
          value: lang.code,
          title: lang.label,
        })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: DEFAULT_THEME,
    locale: DEFAULT_LANGUAGE,
  },
  parameters: {
    layout: 'centered',
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const theme = (context.globals.theme as ThemeId | undefined) ?? DEFAULT_THEME;
      const locale = (context.globals.locale as Language | undefined) ?? DEFAULT_LANGUAGE;
      const isFullscreen = context.parameters.layout === 'fullscreen';

      useEffect(() => {
        applyTheme(theme);
        useTreatmentStore.setState({ theme });
      }, [theme]);

      useEffect(() => {
        void i18n.changeLanguage(locale);
        document.documentElement.lang = locale;
        useTreatmentStore.setState({ language: locale });
      }, [locale]);

      if (isFullscreen) {
        return <Story />;
      }

      return (
        <div className="app-gradient min-w-[320px] max-w-[440px] rounded-3xl border border-[var(--shell-border)] p-6 shadow-xl">
          <Story />
        </div>
      );
    },
  ],
};

export default preview;
