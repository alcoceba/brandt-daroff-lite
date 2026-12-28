import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { SessionCompletionCard } from './SessionCompletionCard';

const meta: Meta<typeof SessionCompletionCard> = {
  title: 'Cycle/SessionCompletionCard',
  component: SessionCompletionCard,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <AppLayout hideFooter showAmbientGlow={false}>
      <SessionCompletionCard {...args} />
    </AppLayout>
  ),
  args: {
    elapsedSeconds: 930,
    onDone: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof SessionCompletionCard>;

export const Default: Story = {};
