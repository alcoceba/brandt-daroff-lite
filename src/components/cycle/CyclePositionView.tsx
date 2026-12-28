import { memo, useState } from 'react';
import { PositionIcon } from '@/components/cycle/PositionIcon';
import { Timer } from '@/components/cycle/Timer';
import { CycleProgressDots } from '@/components/cycle/CycleProgressDots';
import type { PositionDef, PositionKind } from '@/types';

interface CyclePositionViewProps {
  stepKey?: string;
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

const WAVE_COLOR: Record<PositionKind, string> = {
  sitting: '#facc15',
  'lying-right': '#22c55e',
  'lying-left': '#22c55e',
  rest: '#facc15',
  'long-rest': '#ef4444',
};

const FLIP_CLASS: Record<PositionKind, string> = {
  sitting: 'animate-medallion-flip-up',
  'lying-right': 'animate-medallion-flip-right',
  'lying-left': 'animate-medallion-flip-left',
  rest: 'animate-medallion-flip-up',
  'long-rest': 'animate-medallion-flip-up',
};

export const CyclePositionView = memo(function CyclePositionView({
  stepKey,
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
  const effectiveKey = stepKey ?? `${cycleNumber}:${position.kind}`;
  const [stepMeta, setStepMeta] = useState({
    key: effectiveKey,
    prevWasTransition: isTransition,
    changed: false,
    fromTransition: false,
    seq: 0,
  });

  if (stepMeta.key !== effectiveKey) {
    setStepMeta((prev) => ({
      key: effectiveKey,
      prevWasTransition: isTransition,
      changed: true,
      fromTransition: prev.prevWasTransition && !isTransition,
      seq: prev.seq + 1,
    }));
  }

  const medallionClass = isPaused ? 'btn-rim-amber' : MEDALLION_CLASS[position.kind];
  const waveColor = isPaused ? '#facc15' : WAVE_COLOR[position.kind];
  const flipAnim = stepMeta.changed ? FLIP_CLASS[position.kind] : '';
  const labelAnim = stepMeta.changed ? 'animate-step-label-in' : '';
  const timerAnim = stepMeta.changed
    ? stepMeta.fromTransition
      ? 'animate-timer-bloom'
      : 'animate-timer-pulse'
    : '';
  const pillAnim = stepMeta.changed && stepMeta.fromTransition ? 'animate-step-pill-in' : '';

  return (
    <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-5">
      {stepMeta.changed && !isTransition && (
        <div
          key={`wave-${stepMeta.seq}`}
          aria-hidden="true"
          style={{
            borderColor: waveColor,
            boxShadow: `0 0 28px 4px ${waveColor}88, inset 0 0 22px ${waveColor}44`,
          }}
          className="animate-step-iris-wave pointer-events-none absolute left-1/2 top-[54%] z-0 h-44 w-44 rounded-full border-2 sm:h-52 sm:w-52"
        />
      )}

      <div className="relative z-10 [perspective:700px]">
        <div
          key={`med-${stepMeta.seq}`}
          className={`pointer-events-none flex h-20 w-20 items-center justify-center rounded-full sm:h-24 sm:w-24 ${medallionClass} ${flipAnim}`}
        >
          <PositionIcon
            kind={position.kind}
            isPaused={isPaused}
            className="h-9 w-9 sm:h-11 sm:w-11"
          />
        </div>
      </div>

      <p
        key={`lbl-${stepMeta.seq}`}
        className={`relative z-10 flex h-14 items-center justify-center whitespace-pre-line text-center text-xl font-bold leading-7 tracking-tight text-white light:text-slate-900 sm:h-16 sm:text-2xl sm:leading-8 ${labelAnim}`}
      >
        {label}
      </p>

      {!isTransition && (
        <>
          <div key={`timer-${stepMeta.seq}`} className={`relative z-10 flex w-full justify-center ${timerAnim}`}>
            <Timer
              secondsRemaining={secondsRemaining}
              totalDuration={duration}
              isRunning={isRunning}
              kind={position.kind}
            />
          </div>

          <div
            className={`relative z-10 inline-flex flex-col items-center gap-2 rounded-3xl border border-slate-700/50 bg-slate-950/55 px-6 py-3 text-center shadow-lg backdrop-blur-md light:border-slate-400/50 light:bg-white light:shadow-slate-900/15 ${pillAnim}`}
          >
            <p className="text-xs font-bold uppercase tracking-wider text-slate-300 light:text-slate-800">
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
