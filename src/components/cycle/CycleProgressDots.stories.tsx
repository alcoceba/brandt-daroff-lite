import type { Meta, StoryObj } from '@storybook/react-vite';
import { CycleProgressDots } from './CycleProgressDots';

const meta: Meta<typeof CycleProgressDots> = {
  title: 'Cycle/CycleProgressDots',
  component: CycleProgressDots,
};

export default meta;
type Story = StoryObj<typeof CycleProgressDots>;

export const AllStates: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <CycleProgressDots total={5} currentIndex={2} kind="lying-right" />
      <CycleProgressDots total={5} currentIndex={2} kind="rest" />
      <CycleProgressDots total={5} currentIndex={2} kind="long-rest" />
      <CycleProgressDots total={5} currentIndex={2} kind="lying-right" isPaused />
    </div>
  ),
};
