import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppLayout } from '@/layouts/AppLayout';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { HomeScreen } from './HomeScreen';

const meta: Meta<typeof HomeScreen> = {
  title: 'Screens/HomeScreen',
  component: HomeScreen,
  parameters: { layout: 'fullscreen' },
  args: {
    onStartTimer: () => {},
    onEditConfig: () => {},
    onOpenSettings: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof HomeScreen>;

export const Ready: Story = {
  render: (args) => {
    useTreatmentStore.setState({ pausedSession: null });
    return (
      <AppLayout onOpenLegal={() => {}} onOpenFeedback={() => {}}>
        <HomeScreen {...args} />
      </AppLayout>
    );
  },
};

export const WithPausedSession: Story = {
  render: (args) => {
    useTreatmentStore.setState({
      pausedSession: {
        cycleIndex: 2,
        positionIndex: 1,
        secondsRemaining: 19,
        elapsedSeconds: 412,
      },
    });
    return (
      <AppLayout onOpenLegal={() => {}} onOpenFeedback={() => {}}>
        <HomeScreen {...args} />
      </AppLayout>
    );
  },
};
