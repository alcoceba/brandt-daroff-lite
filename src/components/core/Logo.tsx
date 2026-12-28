import { memo, useId } from 'react';
import { useTranslation } from 'react-i18next';

export interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  name?: string;
  tagline?: string;
  layout?: 'vertical' | 'horizontal';
  className?: string;
}

const MARK = 96;

export const Logo = memo(function Logo({
  size = MARK,
  showWordmark = true,
  name,
  tagline,
  layout = 'vertical',
  className = '',
}: LogoProps) {
  const { t } = useTranslation();
  const uid = useId();
  const gradId = `bd-ring-${uid}`;
  const displayName = name ?? t('app.name');
  const displayTagline = tagline ?? t('app.tagline');

  if (layout === 'horizontal') {
    const iconSize = size === MARK ? 22 : size;
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand-500/25 bg-slate-950/75 shadow-sm shadow-brand-950/50 light:border-slate-400/50 light:bg-white light:shadow-slate-900/10">
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 96 96"
            role="img"
            aria-label={displayName}
            className="shrink-0"
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4ade80" />
                <stop offset="56%" stopColor="#22c55e" />
                <stop offset="80%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>
            <circle cx="48" cy="48" r="38" fill="#060c1d" stroke={`url(#${gradId})`} strokeWidth="10" />
            <circle cx="48" cy="48" r="8.5" fill="#f8fafc" />
          </svg>
        </div>
        {showWordmark && (
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-white light:text-slate-950 sm:text-lg">
              {displayName}
            </span>
            {displayTagline && (
              <span className="hidden text-[11px] font-medium text-slate-400 light:text-slate-700 sm:block">
                {displayTagline}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        role="img"
        aria-label={displayName}
        className="drop-shadow-[0_0_16px_rgba(34,197,94,0.28)]"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="56%" stopColor="#22c55e" />
            <stop offset="80%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="38" fill="#060c1d" stroke={`url(#${gradId})`} strokeWidth="8" />
        <circle cx="48" cy="48" r="7" fill="#f8fafc" />
      </svg>
      {showWordmark && (
        <div className="text-center leading-tight">
          <p className="text-xl font-bold tracking-tight text-white light:text-slate-950">{displayName}</p>
          <p className="text-xs font-medium text-slate-400 light:text-slate-700">{displayTagline}</p>
        </div>
      )}
    </div>
  );
});
