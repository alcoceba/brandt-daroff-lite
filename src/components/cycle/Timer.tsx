import { memo, useMemo, type ReactNode } from 'react';
import { Pause } from 'lucide-react';
import type { PositionKind } from '@/types';
import { formatTime } from '@/utils/format';

interface TimerProps {
  secondsRemaining: number;
  totalDuration: number;
  isRunning: boolean;
  kind?: PositionKind;
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  centerContent?: ReactNode;
  className?: string;
}

const RING_COLOR: Record<PositionKind, { running: string; paused: string }> = {
  sitting: { running: 'var(--ring-active, #22c55e)', paused: 'var(--ring-paused, #f59e0b)' },
  'lying-right': { running: 'var(--ring-active, #22c55e)', paused: 'var(--ring-paused, #f59e0b)' },
  'lying-left': { running: 'var(--ring-active, #22c55e)', paused: 'var(--ring-paused, #f59e0b)' },
  rest: { running: 'var(--ring-rest, #facc15)', paused: 'var(--ring-rest-paused, #ca8a04)' },
  'long-rest': { running: 'var(--ring-long-rest, #dc2626)', paused: 'var(--ring-long-rest-paused, #b91c1c)' },
};

export const Timer = memo(function Timer({
  secondsRemaining,
  totalDuration,
  isRunning,
  kind = 'sitting',
  size = 300,
  strokeWidth = 14,
  trackColor = 'var(--timer-track, rgba(148, 163, 184, 0.14))',
  centerContent,
  className = '',
}: TimerProps) {
  const strokeColor = isRunning ? RING_COLOR[kind].running : RING_COLOR[kind].paused;
  const padding = 14;
  const radius = (size - strokeWidth) / 2 - padding;
  const circumference = 2 * Math.PI * radius;
  const progress = totalDuration > 0 ? Math.min(secondsRemaining / totalDuration, 1) : 0;

  const offset = useMemo(() => {
    const raw = circumference * (1 - progress);
    return raw < 0.001 ? 0.001 : raw;
  }, [circumference, progress]);

  const dashArray = circumference.toFixed(3);
  const dashOffset = offset.toFixed(3);

  return (
    <div
      className={`relative grid h-auto w-full max-w-[252px] place-items-center sm:max-w-[288px] timer-container ${className}`}
    >
      <div
        aria-hidden="true"
        style={{ backgroundColor: strokeColor }}
        className="pointer-events-none absolute inset-6 rounded-full opacity-20 blur-3xl transition-colors duration-500"
      />

      <svg viewBox={`0 0 ${size} ${size}`} className="relative z-10 h-auto w-full -rotate-90 overflow-visible">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius - strokeWidth / 2 - 2}
          fill="var(--timer-face, rgba(6, 11, 28, 0.78))"
          stroke="var(--timer-face-stroke, rgba(255, 255, 255, 0.07))"
          strokeWidth="1.5"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={dashArray}
          strokeDashoffset={dashOffset}
          style={{ filter: `drop-shadow(0 0 6px color-mix(in srgb, ${strokeColor} 45%, transparent))` }}
          className="transition-[stroke] duration-500"
        />
      </svg>

      {totalDuration > 0 && (
        <span className="timer-text absolute z-20 flex flex-col items-center justify-center text-5xl font-extrabold tracking-tight tabular-nums text-white light:text-slate-950 sm:text-6xl">
          {centerContent !== undefined ? (
            centerContent
          ) : !isRunning ? (
            <>
              <Pause size={42} className="timer-pause-icon text-amber-300 light:text-amber-700 sm:h-12 sm:w-12" />
              <span className="mt-1 text-lg font-bold tabular-nums text-slate-300 light:text-slate-700">
                {formatTime(secondsRemaining)}
              </span>
            </>
          ) : (
            formatTime(secondsRemaining)
          )}
        </span>
      )}
    </div>
  );
});
