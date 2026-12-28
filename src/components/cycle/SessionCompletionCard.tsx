import { memo, type CSSProperties } from 'react';
import { Check, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatDuration } from '@/utils/format';
import { ScreenHeader } from '@/components/core/ScreenHeader';
import { Button } from '@/components/core/Button';
import { BackdropPortal } from '@/components/core/BackdropPortal';

interface SessionCompletionCardProps {
  elapsedSeconds: number;
  onDone: () => void;
}

interface ConfettiPiece {
  id: number;
  left: string;
  color: string;
  tx: string;
  tyPeak: string;
  tyEnd: string;
  rot: string;
  delay: string;
  dur: string;
  shape: 'rect' | 'dot' | 'ribbon';
}

const CONFETTI_COLORS = [
  'bg-emerald-400',
  'bg-brand-500',
  'bg-amber-400',
  'bg-sky-400',
  'bg-violet-400',
  'bg-rose-400',
];

const CONFETTI_PIECES: ConfettiPiece[] = Array.from({ length: 30 }, (_, i) => {
  const spread = ((i % 15) - 7) * 24 + (i % 3) * 8 - 8;
  const shapes: ConfettiPiece['shape'][] = ['rect', 'ribbon', 'dot'];
  return {
    id: i,
    left: `${42 + ((i * 7) % 17)}%`,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    tx: `${spread}px`,
    tyPeak: `${-95 - (i % 5) * 28}px`,
    tyEnd: `${210 + (i % 6) * 45}px`,
    rot: `${(i % 2 === 0 ? 1 : -1) * (240 + (i % 5) * 90)}deg`,
    delay: `${(i % 8) * 0.045}s`,
    dur: `${2.1 + (i % 5) * 0.28}s`,
    shape: shapes[i % shapes.length],
  };
});

export const SessionCompletionCard = memo(function SessionCompletionCard({
  elapsedSeconds,
  onDone,
}: SessionCompletionCardProps) {
  const { t } = useTranslation();
  const timeLabel = formatDuration(elapsedSeconds);

  return (
    <div className="relative flex min-h-full flex-1 flex-col gap-3 overflow-hidden px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
      <BackdropPortal>
        <div className="relative mx-auto h-full w-full max-w-[480px]">
          <div className="absolute left-1/2 top-[28%] h-[28rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/25 blur-[110px] animate-glow-drift" />
          <div className="absolute left-[26%] top-[18%] h-[20rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-400/15 blur-[105px] animate-glow-drift-reverse" />
          <div className="absolute left-[76%] top-[36%] h-[18rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/15 blur-[110px] animate-glow-drift-reverse" />
        </div>
      </BackdropPortal>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <div className="relative h-full w-full">
          {CONFETTI_PIECES.map((piece) => {
            const sizeClass =
              piece.shape === 'dot'
                ? 'h-2 w-2 rounded-full'
                : piece.shape === 'ribbon'
                  ? 'h-3.5 w-1.5 rounded-full'
                  : 'h-2.5 w-2 rounded-[2px]';
            const style = {
              left: piece.left,
              top: '36%',
              '--tx': piece.tx,
              '--ty-peak': piece.tyPeak,
              '--ty-end': piece.tyEnd,
              '--rot': piece.rot,
              '--delay': piece.delay,
              '--dur': piece.dur,
            } as CSSProperties;
            return (
              <span
                key={piece.id}
                style={style}
                className={`animate-confetti absolute opacity-0 ${sizeClass} ${piece.color}`}
              />
            );
          })}
        </div>
      </div>

      <ScreenHeader
        title={t('cycle.title')}
        onBack={onDone}
        className="relative z-10"
      />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-7 text-center">
        <div className="relative flex items-center justify-center animate-scale-in">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-full bg-brand-500/25 blur-2xl animate-aura-pulse"
          />
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-4 border-brand-500/90 bg-slate-950/60 shadow-2xl backdrop-blur-md animate-breathe-brand light:bg-white/90">
            <Check className="h-14 w-14 text-brand-400 light:text-brand-600" strokeWidth={2.5} />
          </div>
        </div>

        <div className="max-w-xs sm:max-w-sm">
          <h2 className="text-3xl font-extrabold tracking-tight text-white light:text-slate-900">
            {t('cycle.completionTitle')}
          </h2>
          <p className="mt-2 text-base text-slate-300 light:text-slate-600">{t('cycle.completionBody')}</p>
        </div>

        <div className="inline-flex items-center gap-4 rounded-full border border-brand-500/30 bg-gradient-to-r from-brand-500/15 via-slate-900/65 to-slate-900/65 px-6 py-3.5 shadow-lg backdrop-blur-md light:border-brand-600/30 light:from-brand-500/15 light:via-white/85 light:to-white/85">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-brand-400 light:text-brand-700">
            <Clock size={20} />
          </span>
          <div className="pr-2 text-left">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 light:text-slate-600">
              {t('cycle.timeInvested')}
            </span>
            <p className="text-2xl font-extrabold leading-tight tabular-nums text-white light:text-slate-900 sm:text-3xl">
              {timeLabel}
            </p>
          </div>
        </div>

        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={onDone}
          className="max-w-sm text-lg"
        >
          {t('cycle.done')}
        </Button>
      </div>
    </div>
  );
});
