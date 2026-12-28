import { memo, useEffect, useState } from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/components/core/BottomSheet';
import { Button } from '@/components/core/Button';
import { SurfaceCard } from '@/components/core/SurfaceCard';
import {
  detectInstallPlatform,
  getDeferredPrompt,
  isStandaloneMode,
  subscribePwaInstall,
  triggerInstallPrompt,
} from '@/utils/pwaInstall';

interface InstallAppSheetProps {
  open: boolean;
  onClose: () => void;
  nested?: boolean;
}

type GuideTab = 'android' | 'ios';

export const InstallAppSheet = memo(function InstallAppSheet({
  open,
  onClose,
  nested = false,
}: InstallAppSheetProps) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<GuideTab>(() =>
    detectInstallPlatform() === 'ios' ? 'ios' : 'android',
  );
  const [canPrompt, setCanPrompt] = useState(() => Boolean(getDeferredPrompt()));
  const [isInstalled, setIsInstalled] = useState(() => isStandaloneMode());

  useEffect(() => {
    const sync = () => {
      setCanPrompt(Boolean(getDeferredPrompt()));
      setIsInstalled(isStandaloneMode());
    };
    sync();
    return subscribePwaInstall(sync);
  }, [open]);

  const handleInstall = async () => {
    await triggerInstallPrompt();
  };

  const steps =
    tab === 'ios'
      ? [t('install.iosStep1'), t('install.iosStep2'), t('install.iosStep3')]
      : [t('install.androidStep1'), t('install.androidStep2'), t('install.androidStep3')];

  return (
    <BottomSheet open={open} onClose={onClose} title={t('install.title')} nested={nested}>
      <div className="-mx-4 flex flex-col gap-4 overflow-y-auto px-4 pb-6 pt-1">
        {isInstalled ? (
          <SurfaceCard
            tone="green"
            icon={<CheckCircle2 size={18} />}
            title={t('install.installedTitle')}
          >
            <p className="mt-2.5 text-sm leading-relaxed text-slate-200 light:text-slate-700">
              {t('install.installedBody')}
            </p>
          </SurfaceCard>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-slate-300 light:text-slate-700">{t('install.subtitle')}</p>

            {canPrompt && (
              <Button variant="primary" size="lg" fullWidth onClick={handleInstall}>
                <Download size={18} />
                <span>{t('install.button')}</span>
              </Button>
            )}

            <div
              role="tablist"
              aria-label={t('install.platformLabel')}
              className="grid grid-cols-2 gap-2 rounded-full border border-slate-700/60 bg-slate-950/60 p-1 light:border-slate-400/50 light:bg-slate-300/60"
            >
              {(['android', 'ios'] as const).map((platform) => {
                const active = tab === platform;
                return (
                  <button
                    key={platform}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(platform)}
                    className={`min-h-[40px] rounded-full text-xs font-bold transition-all sm:text-sm ${
                      active
                        ? 'bg-slate-800 text-white shadow-sm light:bg-white light:text-slate-950'
                        : 'text-slate-400 hover:text-slate-200 light:text-slate-700 light:hover:text-slate-950'
                    }`}
                  >
                    {platform === 'android' ? 'Android' : 'iOS (Safari)'}
                  </button>
                );
              })}
            </div>

            <SurfaceCard tone="slate">
              <ol className="flex flex-col gap-3">
                {steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-slate-200 light:text-slate-700">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-brand-400/30 bg-brand-500/15 text-xs font-bold tabular-nums text-brand-300 light:border-brand-600/30 light:text-brand-700">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </SurfaceCard>
          </>
        )}
      </div>
    </BottomSheet>
  );
});
