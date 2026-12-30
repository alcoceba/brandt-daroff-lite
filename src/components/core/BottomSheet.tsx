import { memo, useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  title: string;
  children: ReactNode;
  headerAction?: ReactNode;
  stacked?: boolean;
  nested?: boolean;
  disableEscape?: boolean;
}

const EXIT_DURATION_MS = 240;

function canAnimateExit(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const BottomSheet = memo(function BottomSheet({
  open,
  onClose,
  onBack,
  title,
  children,
  headerAction,
  stacked = false,
  nested = false,
  disableEscape = false,
}: BottomSheetProps) {
  const { t } = useTranslation();
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      return;
    }
    if (!rendered) return;
    if (!canAnimateExit()) {
      setRendered(false);
      setClosing(false);
      return;
    }
    setClosing(true);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, EXIT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  useEffect(() => {
    if (!open || disableEscape) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, disableEscape, onClose]);

  if (!rendered) return null;

  const zIndexClass = nested ? 'z-50' : 'z-40';
  const backdropBgClass = nested
    ? 'bg-slate-950/45 light:bg-slate-900/25'
    : 'bg-slate-950/70 light:bg-slate-900/40 backdrop-blur-sm';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      aria-hidden={closing || undefined}
      className={`fixed inset-0 ${zIndexClass} flex items-end justify-center overflow-hidden ${
        closing ? 'pointer-events-none' : ''
      }`}
      onClick={closing ? undefined : onClose}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${backdropBgClass} ${
          closing ? 'animate-backdrop-exit' : 'animate-backdrop-enter'
        }`}
      />
      <div
        className={`relative z-10 w-full max-w-[480px] ${
          closing ? 'animate-sheet-exit' : 'animate-sheet-enter'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`sheet-surface -mb-4 flex max-h-[92dvh] w-full flex-col rounded-t-3xl border-x border-t border-slate-700/70 light:border-slate-400/50 px-5 pb-4 pt-3 shadow-2xl transition-all duration-300 ease-out origin-top ${
            stacked
              ? 'pointer-events-none -translate-y-5 scale-[0.94] brightness-75'
              : 'translate-y-0 scale-100 brightness-100'
          }`}
        >
          <div
            aria-hidden="true"
            className="mx-auto mb-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-600/70 light:bg-slate-400 sm:mb-3.5"
          />

          <div className="mb-3 flex shrink-0 items-center justify-between gap-2 sm:mb-3.5">
            <div className="flex min-w-0 items-center gap-2">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label={t('common.back')}
                  className="btn-rim-slate flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-200 transition-all hover:text-white light:text-slate-800 light:hover:text-slate-950 active:scale-95"
                >
                  <ArrowLeft size={18} />
                </button>
              )}
              <h2 className="truncate text-lg font-bold text-white light:text-slate-950">{title}</h2>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {headerAction}
              <button
                type="button"
                onClick={onClose}
                aria-label={t('common.cancel')}
                className="btn-rim-slate flex h-11 w-11 items-center justify-center rounded-full text-slate-200 transition-all hover:text-white light:text-slate-800 light:hover:text-slate-950 active:scale-95"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
});
