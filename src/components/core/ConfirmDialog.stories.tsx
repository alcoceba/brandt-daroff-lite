import type { Meta, StoryObj } from '@storybook/react-vite';
import { RotateCcw } from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';

const meta: Meta<typeof ConfirmDialog> = {
  title: 'Core/ConfirmDialog',
  component: ConfirmDialog,
  parameters: { layout: 'fullscreen' },
  args: {
    open: true,
    title: 'Restart timer?',
    body: 'This will discard your paused progress and start again from cycle 1.',
    confirmLabel: 'Restart',
    cancelLabel: 'Cancel',
    danger: true,
    onConfirm: () => {},
    onCancel: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

export const Danger: Story = {
  args: {
    confirmIcon: <RotateCcw size={18} />,
  },
};

export const Standard: Story = {
  args: {
    title: 'Continue session?',
    body: 'Start the configured interval timer.',
    confirmLabel: 'Continue',
    danger: false,
  },
};
