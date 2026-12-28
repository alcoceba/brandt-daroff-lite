import type { Meta, StoryObj } from '@storybook/react-vite';
import { Timer } from './Timer';

const meta: Meta<typeof Timer> = {
  title: 'Cycle/Timer',
  component: Timer,
  args: {
    secondsRemaining: 22,
    totalDuration: 30,
    isRunning: true,
    kind: 'lying-right',
  },
};

export default meta;
type Story = StoryObj<typeof Timer>;

export const LyingPosition: Story = {};

export const ShortRest: Story = {
  args: {
    kind: 'rest',
    secondsRemaining: 18,
    totalDuration: 30,
    isRunning: true,
  },
};

export const LongRest: Story = {
  args: {
    kind: 'long-rest',
    secondsRemaining: 84,
    totalDuration: 120,
    isRunning: true,
  },
};

export const Paused: Story = {
  args: {
    kind: 'lying-left',
    secondsRemaining: 14,
    totalDuration: 30,
    isRunning: false,
  },
};
