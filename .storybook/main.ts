import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  framework: '@storybook/react-vite',
  viteFinal: async (viteConfig) => {
    const filterPlugins = (plugins: unknown[] = []): unknown[] =>
      plugins.flatMap((plugin) => {
        if (Array.isArray(plugin)) {
          return [filterPlugins(plugin)];
        }
        if (
          plugin &&
          typeof plugin === 'object' &&
          'name' in plugin &&
          typeof plugin.name === 'string' &&
          plugin.name.startsWith('vite-plugin-pwa')
        ) {
          return [];
        }
        return [plugin];
      });

    return {
      ...viteConfig,
      plugins: filterPlugins(viteConfig.plugins as unknown[]),
    };
  },
};

export default config;
