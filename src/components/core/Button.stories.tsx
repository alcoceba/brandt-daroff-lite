import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, Play, RotateCcw, Settings } from 'lucide-react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Core/Button',
  component: Button,
  args: {
    children: 'Continue',
    variant: 'primary',
    size: 'md',
    fullWidth: false,
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    variant: 'primary',
    children: (
      <>
        <span>Start session</span>
        <ArrowRight size={18} />
      </>
    ),
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Button variant="primary" fullWidth>
        <Play size={18} />
        Primary
      </Button>
      <Button variant="secondary" fullWidth>
        <Settings size={18} />
        Secondary
      </Button>
      <Button variant="success" fullWidth>
        Success rim
      </Button>
      <Button variant="warning" fullWidth>
        Warning rim
      </Button>
      <Button variant="danger" fullWidth>
        <RotateCcw size={18} />
        Danger rim
      </Button>
      <Button variant="solid-success" fullWidth>
        Solid success
      </Button>
      <Button variant="solid-warning" fullWidth>
        Solid warning
      </Button>
      <Button variant="solid-danger" fullWidth>
        Solid danger
      </Button>
    </div>
  ),
};
