import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { SettingsSheet } from './SettingsSheet';

const meta: Meta<typeof SettingsSheet> = {
  title: 'Sheets/SettingsSheet',
  component: SettingsSheet,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <AppLayout hideFooter>
      <SettingsSheet {...args} />
    </AppLayout>
  ),
  args: {
    open: true,
    onClose: () => {},
    onFullReset: () => {},
    onOpenPrivacy: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof SettingsSheet>;

export const Default: Story = {};
