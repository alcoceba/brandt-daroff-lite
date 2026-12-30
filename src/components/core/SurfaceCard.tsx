import { memo, type ReactNode } from 'react';

export type SurfaceTone = 'amber' | 'red' | 'green' | 'slate';

const SURFACE_CLASS: Record<SurfaceTone, string> = {
  amber: 'surface-rim-amber',
  red: 'surface-rim-red',
  green: 'surface-rim-green',
  slate: 'surface-rim-slate',
};

const ICON_BADGE_CLASS: Record<SurfaceTone, string> = {
  amber: 'border-amber-400/30 bg-amber-500/15 text-amber-400 light:border-amber-500/35 light:text-amber-700',
  red: 'border-red-400/30 bg-red-500/15 text-red-400 light:border-red-500/35 light:text-red-700',
  green: 'border-brand-400/30 bg-brand-500/15 text-brand-400 light:border-brand-600/35 light:text-brand-700',
  slate: 'border-slate-500/30 bg-slate-500/10 text-slate-300 light:border-slate-400/40 light:bg-slate-200/60 light:text-slate-700',
};

interface SurfaceCardProps {
  tone?: SurfaceTone;
  icon?: ReactNode;
  title?: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3';
  className?: string;
  children: ReactNode;
}

export const SurfaceCard = memo(function SurfaceCard({
  tone = 'slate',
  icon,
  title,
  headingAs = 'h2',
  className = '',
  children,
}: SurfaceCardProps) {
  const Heading = headingAs;

  return (
    <section className={`${SURFACE_CLASS[tone]} rounded-3xl p-4 sm:p-5 ${className}`}>
      {(icon || title) && (
        <div className="flex items-center gap-3">
          {icon && (
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${ICON_BADGE_CLASS[tone]}`}
            >
              {icon}
            </span>
          )}
          {title && <Heading className="text-base font-bold text-white light:text-slate-900">{title}</Heading>}
        </div>
      )}
      {children}
    </section>
  );
});
