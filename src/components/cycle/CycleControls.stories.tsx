import type { Meta, StoryObj } from '@storybook/react-vite';
import { CycleControls } from './CycleControls';

const meta: Meta<typeof CycleControls> = {
  title: 'Cycle/CycleControls',
  component: CycleControls,
  args: {
    kind: 'lying-right',
    isTransition: false,
    isAwaitingResume: false,
    isRunning: true,
    isPaused: false,
    startLabel: 'Start',
    pauseLabel: 'Pause',
    resumeLabel: 'Resume',
    nextLabel: 'Next',
    onAdvance: () => {},
    onAdvanceSkip: () => {},
    onPauseResume: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof CycleControls>;

export const RunningPosition: Story = {};

export const ShortRest: Story = {
  args: {
    kind: 'rest',
  },
};

export const LongRest: Story = {
  args: {
    kind: 'long-rest',
  },
};

export const Paused: Story = {
  args: {
    isRunning: false,
    isPaused: true,
  },
};

export const SittingTransition: Story = {
  args: {
    kind: 'sitting',
    isTransition: true,
    isRunning: false,
  },
};
