import { memo } from 'react';
import { PositionIcon } from '@/components/cycle/PositionIcon';
import { Timer } from '@/components/cycle/Timer';
import { CycleProgressDots } from '@/components/cycle/CycleProgressDots';
import type { PositionDef, PositionKind } from '@/types';

interface CyclePositionViewProps {
  position: PositionDef;
  isTransition: boolean;
  isPaused: boolean;
  secondsRemaining: number;
  duration: number;
  isRunning: boolean;
  cycleNumber: number;
  totalCycles: number;
  label: string;
  cycleLabel: string;
}

const MEDALLION_CLASS: Record<PositionKind, string> = {
  sitting: 'btn-rim-amber',
  'lying-right': 'btn-rim-green',
  'lying-left': 'btn-rim-green',
  rest: 'btn-rim-amber',
  'long-rest': 'btn-rim-red',
};

export const CyclePositionView = memo(function CyclePositionView({
  position,
  isTransition,
  isPaused,
  secondsRemaining,
  duration,
  isRunning,
  cycleNumber,
  totalCycles,
  label,
  cycleLabel,
}: CyclePositionViewProps) {
  const medallionClass = isPaused ? 'btn-rim-amber' : MEDALLION_CLASS[position.kind];

  return (
    <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5">
      <div
        className={`pointer-events-none flex h-20 w-20 items-center justify-center rounded-full sm:h-24 sm:w-24 ${medallionClass}`}
      >
        <PositionIcon
          kind={position.kind}
          isPaused={isPaused}
          className="h-9 w-9 sm:h-11 sm:w-11"
        />
      </div>

      <p className="flex h-14 items-center justify-center whitespace-pre-line text-center text-xl font-bold leading-7 tracking-tight text-white sm:h-16 sm:text-2xl sm:leading-8">
        {label}
      </p>

      {!isTransition && (
        <>
          <Timer
            secondsRemaining={secondsRemaining}
            totalDuration={duration}
            isRunning={isRunning}
            kind={position.kind}
          />

          <div className="inline-flex flex-col items-center gap-2 rounded-3xl border border-slate-700/50 bg-slate-950/55 px-6 py-3 text-center shadow-lg backdrop-blur-md">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
              {cycleLabel}
            </p>
            <CycleProgressDots
              total={totalCycles}
              currentIndex={cycleNumber - 1}
              kind={position.kind}
              isPaused={isPaused}
            />
          </div>
        </>
      )}
    </div>
  );
});
