import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import type { Language } from '@/types';
import { LanguageSheet } from './LanguageSheet';

const meta: Meta<typeof LanguageSheet> = {
  title: 'Sheets/LanguageSheet',
  component: LanguageSheet,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof LanguageSheet>;

function InteractiveLanguageSheet() {
  const [language, setLanguage] = useState<Language>('en');
  return (
    <AppLayout hideFooter>
      <LanguageSheet
        open
        currentLanguage={language}
        onSelect={setLanguage}
        onClose={() => {}}
      />
    </AppLayout>
  );
}

export const Default: Story = {
  render: () => <InteractiveLanguageSheet />,
};
