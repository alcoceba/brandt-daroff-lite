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
      completed: 'bg-brand-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] light:bg-brand-700 light:shadow-none',
      current: 'bg-brand-400 shadow-[0_0_10px_rgba(74,222,128,0.8)] light:bg-brand-600 light:shadow-none',
      ring: 'ring-brand-500 light:ring-brand-700',
    },
    'lying-right': {
      completed: 'bg-brand-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] light:bg-brand-700 light:shadow-none',
      current: 'bg-brand-400 shadow-[0_0_10px_rgba(74,222,128,0.8)] light:bg-brand-600 light:shadow-none',
      ring: 'ring-brand-500 light:ring-brand-700',
    },
    'lying-left': {
      completed: 'bg-brand-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] light:bg-brand-700 light:shadow-none',
      current: 'bg-brand-400 shadow-[0_0_10px_rgba(74,222,128,0.8)] light:bg-brand-600 light:shadow-none',
      ring: 'ring-brand-500 light:ring-brand-700',
    },
    rest: {
      completed: 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.55)] light:bg-amber-600 light:shadow-none',
      current: 'bg-yellow-300 shadow-[0_0_10px_rgba(253,224,71,0.8)] light:bg-amber-600 light:shadow-none',
      ring: 'ring-yellow-400 light:ring-amber-700',
    },
    'long-rest': {
      completed: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.55)] light:bg-red-600 light:shadow-none',
      current: 'bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.8)] light:bg-red-600 light:shadow-none',
      ring: 'ring-red-500 light:ring-red-700',
    },
  },
  paused: {
    sitting: {
      completed: 'bg-amber-500 light:bg-amber-600',
      current: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)] light:bg-amber-600 light:shadow-none',
      ring: 'ring-amber-500 light:ring-amber-700',
    },
    'lying-right': {
      completed: 'bg-amber-500 light:bg-amber-600',
      current: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)] light:bg-amber-600 light:shadow-none',
      ring: 'ring-amber-500 light:ring-amber-700',
    },
    'lying-left': {
      completed: 'bg-amber-500 light:bg-amber-600',
      current: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)] light:bg-amber-600 light:shadow-none',
      ring: 'ring-amber-500 light:ring-amber-700',
    },
    rest: {
      completed: 'bg-amber-600 light:bg-amber-700',
      current: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)] light:bg-amber-600 light:shadow-none',
      ring: 'ring-amber-600 light:ring-amber-800',
    },
    'long-rest': {
      completed: 'bg-red-700',
      current: 'bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.75)] light:bg-red-700 light:shadow-none',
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
