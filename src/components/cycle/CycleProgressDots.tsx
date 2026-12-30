import { memo } from 'react';
import type { PositionKind } from '@/types';

interface CycleProgressDotsProps {
  total: number;
  currentIndex: number;
  kind: PositionKind;
  isPaused?: boolean;
}

const PALETTES: Record<
  'active' | 'paused',
  Record<PositionKind, { completed: string; current: string; ring: string }>
> = {
  active: {
    sitting: {
      completed: 'bg-brand-500 light:bg-brand-700',
      current: 'bg-brand-400 light:bg-brand-600',
      ring: 'ring-brand-500 light:ring-brand-700',
    },
    'lying-right': {
      completed: 'bg-brand-500 light:bg-brand-700',
      current: 'bg-brand-400 light:bg-brand-600',
      ring: 'ring-brand-500 light:ring-brand-700',
    },
    'lying-left': {
      completed: 'bg-brand-500 light:bg-brand-700',
      current: 'bg-brand-400 light:bg-brand-600',
      ring: 'ring-brand-500 light:ring-brand-700',
    },
    rest: {
      completed: 'bg-yellow-400 light:bg-amber-600',
      current: 'bg-yellow-300 light:bg-amber-600',
      ring: 'ring-yellow-400 light:ring-amber-700',
    },
    'long-rest': {
      completed: 'bg-red-500 light:bg-red-600',
      current: 'bg-rose-400 light:bg-red-600',
      ring: 'ring-red-500 light:ring-red-700',
    },
  },
  paused: {
    sitting: {
      completed: 'bg-amber-500 light:bg-amber-600',
      current: 'bg-amber-400 light:bg-amber-600',
      ring: 'ring-amber-500 light:ring-amber-700',
    },
    'lying-right': {
      completed: 'bg-amber-500 light:bg-amber-600',
      current: 'bg-amber-400 light:bg-amber-600',
      ring: 'ring-amber-500 light:ring-amber-700',
    },
    'lying-left': {
      completed: 'bg-amber-500 light:bg-amber-600',
      current: 'bg-amber-400 light:bg-amber-600',
      ring: 'ring-amber-500 light:ring-amber-700',
    },
    rest: {
      completed: 'bg-amber-600 light:bg-amber-700',
      current: 'bg-amber-400 light:bg-amber-600',
      ring: 'ring-amber-600 light:ring-amber-800',
    },
    'long-rest': {
      completed: 'bg-red-700',
      current: 'bg-rose-400 light:bg-red-700',
      ring: 'ring-red-700 light:ring-red-800',
    },
  },
};

export const CycleProgressDots = memo(function CycleProgressDots({
  total,
  currentIndex,
  kind,
  isPaused = false,
}: CycleProgressDotsProps) {
  const palette = PALETTES[isPaused ? 'paused' : 'active'][kind];

  return (
    <div className="flex items-center gap-2 sm:gap-2.5">
      {Array.from({ length: total }).map((_, i) => {
        const isCompleted = i < currentIndex;
        const isCurrent = i === currentIndex;
        return (
          <span
            key={i}
            className={`h-2.5 rounded-full transition-all duration-500 ease-out ${
              isCompleted
                ? `w-2.5 ${palette.completed}`
                : isCurrent
                  ? `w-6 ring-2 ${palette.current} ${palette.ring}`
                  : 'w-2.5 bg-slate-700/80 light:bg-slate-400'
            }`}
          />
        );
      })}
    </div>
  );
});
