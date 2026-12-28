import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { FeedbackSheet } from './FeedbackSheet';

const meta: Meta<typeof FeedbackSheet> = {
  title: 'Sheets/FeedbackSheet',
  component: FeedbackSheet,
  parameters: { layout: 'fullscreen' },
  args: {
    open: true,
    onClose: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof FeedbackSheet>;

export const Prompt: Story = {
  render: (args) => {
    useTreatmentStore.setState({
      feedback: { openCount: 3, submitted: false, dismissed: false, rating: null },
    });
    return (
      <AppLayout hideFooter>
        <FeedbackSheet {...args} />
      </AppLayout>
    );
  },
};

export const Submitted: Story = {
  render: (args) => {
    useTreatmentStore.setState({
      feedback: { openCount: 3, submitted: true, dismissed: false, rating: 'great' },
    });
    return (
      <AppLayout hideFooter>
        <FeedbackSheet {...args} />
      </AppLayout>
    );
  },
};
