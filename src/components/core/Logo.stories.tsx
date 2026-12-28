import type { Meta, StoryObj } from '@storybook/react-vite';
import { Logo } from './Logo';

const meta: Meta<typeof Logo> = {
  title: 'Core/Logo',
  component: Logo,
};

export default meta;
type Story = StoryObj<typeof Logo>;

export const Vertical: Story = {
  args: {
    layout: 'vertical',
    showWordmark: true,
  },
};

export const Horizontal: Story = {
  args: {
    layout: 'horizontal',
    showWordmark: true,
  },
};

export const MarkOnly: Story = {
  args: {
    layout: 'vertical',
    showWordmark: false,
  },
};
