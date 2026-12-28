import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquareHeart } from 'lucide-react';
import { AmbientGlow } from '@/components/core/AmbientGlow';
import { BACKDROP_ELEMENT_ID } from '@/components/core/BackdropPortal';
import { GitHubIcon } from '@/components/core/GitHubIcon';

interface AppLayoutProps {
  children: React.ReactNode;
  hideFooter?: boolean;
  showAmbientGlow?: boolean;
  scrollResetKey?: string;
  onOpenLegal?: () => void;
  onOpenFeedback?: () => void;
}

export function AppLayout({
  children,
  hideFooter = false,
  showAmbientGlow = true,
  scrollResetKey,
  onOpenLegal,
  onOpenFeedback,
}: AppLayoutProps) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [scrollResetKey]);

  return (
    <>
      <div
        id={BACKDROP_ELEMENT_ID}
        aria-hidden="true"
        className="app-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {showAmbientGlow && <AmbientGlow />}
      </div>
      <div className="relative z-10 mx-auto flex h-dvh w-full max-w-[480px] flex-col overflow-hidden border-x border-[var(--shell-border)] shadow-xl">
        <div className="app-shell flex flex-1 flex-col overflow-hidden">
          <main
            ref={mainRef}
            className="relative z-10 flex flex-1 flex-col overflow-y-auto overflow-x-hidden"
          >
            {children}
          </main>
          {!hideFooter && <GlobalFooter onOpenLegal={onOpenLegal} onOpenFeedback={onOpenFeedback} />}
        </div>
      </div>
    </>
  );
}

function GlobalFooter({
  onOpenLegal,
  onOpenFeedback,
}: {
  onOpenLegal?: () => void;
  onOpenFeedback?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <footer className="relative z-[1] shrink-0 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-slate-800/70 px-4 py-3 text-center text-xs text-slate-500 light:border-slate-500/25 light:text-slate-700 sm:justify-between sm:px-6">
      <span>{t('footer.copyright', { year: new Date().getFullYear() })}</span>
      <div className="flex items-center gap-3">
        {onOpenFeedback && (
          <button
            type="button"
            onClick={onOpenFeedback}
            className="flex items-center gap-1 text-slate-400 transition-colors hover:text-white light:font-medium light:text-slate-800 light:hover:text-slate-950"
          >
            <MessageSquareHeart size={13} />
            {t('footer.feedback')}
          </button>
        )}
        {onOpenLegal && (
          <button
            type="button"
            onClick={onOpenLegal}
            className="text-slate-400 transition-colors hover:text-white light:font-medium light:text-slate-800 light:hover:text-slate-950"
          >
            {t('footer.legal')}
          </button>
        )}
        <a
          href="https://github.com/alcoceba/brandt-daroff-lite"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-slate-400 transition-colors hover:text-white light:font-medium light:text-slate-800 light:hover:text-slate-950"
          title={t('footer.github')}
        >
          <GitHubIcon size={14} />
          {t('footer.github')}
        </a>
      </div>
    </footer>
  );
}
