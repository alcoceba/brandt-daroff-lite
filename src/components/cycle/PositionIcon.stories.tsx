import type { Meta, StoryObj } from '@storybook/react-vite';
import { PositionIcon } from './PositionIcon';
import type { PositionKind } from '@/types';

const KINDS: readonly PositionKind[] = ['sitting', 'lying-right', 'rest', 'lying-left', 'long-rest'];

const meta: Meta<typeof PositionIcon> = {
  title: 'Cycle/PositionIcon',
  component: PositionIcon,
};

export default meta;
type Story = StoryObj<typeof PositionIcon>;

export const ActiveAndPaused: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-around gap-3">
        {KINDS.map((kind) => (
          <div key={kind} className="flex flex-col items-center gap-1.5">
            <div className="btn-rim-slate flex h-14 w-14 items-center justify-center rounded-full">
              <PositionIcon kind={kind} className="h-7 w-7" />
            </div>
            <span className="text-[11px] text-slate-300 light:text-slate-700">{kind}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-around gap-3">
        {KINDS.map((kind) => (
          <div key={`paused-${kind}`} className="flex flex-col items-center gap-1.5">
            <div className="btn-rim-amber flex h-14 w-14 items-center justify-center rounded-full">
              <PositionIcon kind={kind} isPaused className="h-7 w-7" />
            </div>
            <span className="text-[11px] text-slate-400 light:text-slate-600">paused</span>
          </div>
        ))}
      </div>
    </div>
  ),
};
