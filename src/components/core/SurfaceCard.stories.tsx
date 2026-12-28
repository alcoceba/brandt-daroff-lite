import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lock, ShieldAlert, BarChart3, MessageSquareHeart } from 'lucide-react';
import { SurfaceCard } from './SurfaceCard';

const meta: Meta<typeof SurfaceCard> = {
  title: 'Core/SurfaceCard',
  component: SurfaceCard,
};

export default meta;
type Story = StoryObj<typeof SurfaceCard>;

export const AllTones: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <SurfaceCard tone="amber" icon={<ShieldAlert size={18} />} title="Amber notice">
        <p className="mt-2.5 text-sm text-slate-300 light:text-slate-700">
          Informational warning card with warm amber rim.
        </p>
      </SurfaceCard>
      <SurfaceCard tone="green" icon={<Lock size={18} />} title="Green privacy">
        <p className="mt-2.5 text-sm text-slate-300 light:text-slate-700">
          100% local preferences with zero accounts.
        </p>
      </SurfaceCard>
      <SurfaceCard tone="red" icon={<MessageSquareHeart size={18} />} title="Red disclaimer">
        <p className="mt-2.5 text-sm text-slate-300 light:text-slate-700">
          Strictly an interval timer, not a medical app.
        </p>
      </SurfaceCard>
      <SurfaceCard tone="slate" icon={<BarChart3 size={18} />} title="Slate neutral">
        <p className="mt-2.5 text-sm text-slate-300 light:text-slate-700">
          Neutral surface card with subtle glass elevation.
        </p>
      </SurfaceCard>
    </div>
  ),
};
