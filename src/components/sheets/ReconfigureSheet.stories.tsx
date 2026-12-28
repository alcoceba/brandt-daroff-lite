import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { ReconfigureSheet } from './ReconfigureSheet';

const meta: Meta<typeof ReconfigureSheet> = {
  title: 'Sheets/ReconfigureSheet',
  component: ReconfigureSheet,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <AppLayout hideFooter>
      <ReconfigureSheet {...args} />
    </AppLayout>
  ),
  args: {
    open: true,
    onClose: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof ReconfigureSheet>;

export const Default: Story = {};
