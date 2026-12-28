import type { Meta, StoryObj } from '@storybook/react-vite';
import { CycleTopBar } from './CycleTopBar';

const meta: Meta<typeof CycleTopBar> = {
  title: 'Cycle/CycleTopBar',
  component: CycleTopBar,
  args: {
    title: 'Exercise Timer',
    soundEnabled: true,
    muteLabel: 'Mute sound',
    unmuteLabel: 'Unmute sound',
    resetLabel: 'Restart',
    onBack: () => {},
    onReset: () => {},
    onToggleSound: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof CycleTopBar>;

export const SoundOn: Story = {};

export const Muted: Story = {
  args: {
    soundEnabled: false,
  },
};
