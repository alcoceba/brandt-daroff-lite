import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { InstallAppSheet } from './InstallAppSheet';

const meta: Meta<typeof InstallAppSheet> = {
  title: 'Sheets/InstallAppSheet',
  component: InstallAppSheet,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <AppLayout hideFooter>
      <InstallAppSheet {...args} />
    </AppLayout>
  ),
  args: {
    open: true,
    onClose: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof InstallAppSheet>;

export const Default: Story = {};
