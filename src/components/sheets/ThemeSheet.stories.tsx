import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { applyTheme } from '@/utils/theme';
import type { ThemeId } from '@/types';
import { ThemeSheet } from './ThemeSheet';

const meta: Meta<typeof ThemeSheet> = {
  title: 'Sheets/ThemeSheet',
  component: ThemeSheet,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof ThemeSheet>;

function InteractiveThemeSheet({ initialTheme }: { initialTheme: ThemeId }) {
  const [selected, setSelected] = useState<ThemeId>(initialTheme);

  const handleSelect = (theme: ThemeId) => {
    setSelected(theme);
    applyTheme(theme);
  };

  return (
    <AppLayout hideFooter>
      <ThemeSheet
        open
        currentTheme={selected}
        onSelect={handleSelect}
        onClose={() => {}}
      />
    </AppLayout>
  );
}

export const Interactive: Story = {
  render: (_args, { globals }) => (
    <InteractiveThemeSheet initialTheme={(globals.theme as ThemeId | undefined) ?? 'indigo'} />
  ),
};
