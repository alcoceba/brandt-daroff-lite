import { memo, type CSSProperties } from 'react';
import { Check, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatCompactDuration } from '@/utils/format';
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
  const timeLabel = formatCompactDuration(elapsedSeconds);

  return (
    <div className="relative flex min-h-full flex-1 flex-col gap-3 overflow-hidden px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
      <BackdropPortal>
        <div
          style={{
            background:
              'radial-gradient(ellipse 80% 48% at 50% 28%, rgba(34, 197, 94, 0.2), transparent 72%)',
          }}
          className="mx-auto h-full w-full max-w-[480px]"
        />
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
        <div className="animate-scale-in rounded-full border border-white/10 bg-white/[0.04] p-2.5 shadow-[0_20px_48px_-14px_rgba(0,0,0,0.55)] light:border-slate-900/10 light:bg-white/60 light:shadow-[0_16px_36px_-12px_rgba(15,23,42,0.16)]">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-brand-500 bg-gradient-to-b from-slate-900/95 to-slate-950/95 light:border-brand-700 light:from-white light:to-slate-50">
            <Check className="h-12 w-12 text-brand-400 light:text-brand-700" strokeWidth={2.5} />
          </div>
        </div>

        <div className="max-w-xs sm:max-w-sm">
          <h2 className="text-3xl font-extrabold tracking-tight text-white light:text-slate-900">
            {t('cycle.completionTitle')}
          </h2>
          <p className="mt-2 text-base text-slate-300 light:text-slate-600">{t('cycle.completionBody')}</p>
        </div>

        <div className="surface-rim-slate inline-flex items-center gap-3.5 rounded-2xl px-5 py-3">
          <Clock size={20} className="shrink-0 text-slate-400 light:text-slate-600" />
          <div className="pr-1 text-left">
            <span className="block text-xs font-medium text-slate-400 light:text-slate-600">
              {t('cycle.timeInvested')}
            </span>
            <p className="text-2xl font-extrabold leading-tight tabular-nums text-white light:text-slate-900">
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
