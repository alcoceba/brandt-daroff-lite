import { memo, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  Globe,
  MessageSquareHeart,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Vibrate,
  VibrateOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import type { Language } from '@/types';
import { LANGUAGES } from '@/constants/languages';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { BottomSheet } from '@/components/core/BottomSheet';
import { Button } from '@/components/core/Button';
import { ConfirmDialog } from '@/components/core/ConfirmDialog';
import { LanguageSheet } from '@/components/sheets/LanguageSheet';
import { ReconfigureSheet } from '@/components/sheets/ReconfigureSheet';
import { FeedbackSheet } from '@/components/sheets/FeedbackSheet';
import { InstallAppSheet } from '@/components/sheets/InstallAppSheet';
import { unlockAudio } from '@/utils/sound';
import { playDemo } from '@/utils/cues';

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
  onFullReset: () => void;
  onOpenPrivacy: () => void;
}

type ChildSheet = 'none' | 'language' | 'reconfigure' | 'feedback' | 'install';

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
      {children}
    </h3>
  );
}

export const SettingsSheet = memo(function SettingsSheet({
  open,
  onClose,
  onFullReset,
  onOpenPrivacy,
}: SettingsSheetProps) {
  const { t } = useTranslation();
  const language = useTreatmentStore((s) => s.language);
  const setLanguage = useTreatmentStore((s) => s.setLanguage);
  const settings = useTreatmentStore((s) => s.settings);
  const toggleSound = useTreatmentStore((s) => s.toggleSound);
  const toggleVibration = useTreatmentStore((s) => s.toggleVibration);
  const fullReset = useTreatmentStore((s) => s.fullReset);

  const [resetOpen, setResetOpen] = useState(false);
  const [childSheet, setChildSheet] = useState<ChildSheet>('none');
  const [prevOpen, setPrevOpen] = useState(open);
  const cancelDemoRef = useRef<(() => void) | null>(null);

  if (prevOpen !== open) {
    setPrevOpen(open);
    if (!open) {
      setChildSheet('none');
      setResetOpen(false);
    }
  }

  useEffect(() => () => {
    if (cancelDemoRef.current) cancelDemoRef.current();
  }, []);

  useEffect(() => {
    if (!open && cancelDemoRef.current) {
      cancelDemoRef.current();
    }
  }, [open]);

  const handleTestSound = () => {
    unlockAudio();
    if (cancelDemoRef.current) cancelDemoRef.current();
    cancelDemoRef.current = playDemo(settings);
  };

  const handleSelectLanguage = (code: Language) => {
    setLanguage(code);
    void i18n.changeLanguage(code);
  };

  const activeLang = LANGUAGES.find((l) => l.code === language);
  const hasVibrate = typeof navigator !== 'undefined' && !!navigator.vibrate;

  return (
    <>
      <BottomSheet
        open={open}
        onClose={onClose}
        title={t('settings.title')}
        stacked={childSheet !== 'none' || resetOpen}
        disableEscape={childSheet !== 'none' || resetOpen}
      >
        <div className="-mx-4 flex flex-col gap-4 overflow-y-auto px-4 pb-6 pt-1">
          <section className="flex flex-col gap-1.5">
            <SectionLabel>{t('settings.feedback')}</SectionLabel>
            <div className="divide-y divide-slate-800/80 overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/55">
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={settings.sound}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/60 active:bg-slate-800"
              >
                {settings.sound ? (
                  <Volume2 size={20} className="shrink-0 text-brand-400" />
                ) : (
                  <VolumeX size={20} className="shrink-0 text-slate-400" />
                )}
                <span className="flex-1 text-sm font-semibold text-white">{t('settings.sound')}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    settings.sound
                      ? 'bg-brand-500/20 text-brand-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {settings.sound ? t('common.yes') : t('common.no')}
                </span>
              </button>

              <button
                type="button"
                onClick={handleTestSound}
                disabled={!settings.sound}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/60 active:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Play
                  size={18}
                  className={`shrink-0 ${settings.sound ? 'text-brand-400' : 'text-slate-500'}`}
                />
                <span className="flex-1 text-sm font-semibold text-slate-200">
                  {t('settings.testSound')}
                </span>
              </button>

              {hasVibrate && (
                <button
                  type="button"
                  onClick={toggleVibration}
                  aria-pressed={settings.vibration}
                  className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/60 active:bg-slate-800"
                >
                  {settings.vibration ? (
                    <Vibrate size={20} className="shrink-0 text-brand-400" />
                  ) : (
                    <VibrateOff size={20} className="shrink-0 text-slate-400" />
                  )}
                  <span className="flex-1 text-sm font-semibold text-white">
                    {t('settings.vibration')}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      settings.vibration
                        ? 'bg-brand-500/20 text-brand-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {settings.vibration ? t('common.yes') : t('common.no')}
                  </span>
                </button>
              )}
            </div>
          </section>

          <section className="flex flex-col gap-1.5">
            <SectionLabel>{t('settings.manage')}</SectionLabel>
            <div className="divide-y divide-slate-800/80 overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/55">
              <button
                type="button"
                onClick={() => setChildSheet('language')}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/60 active:bg-slate-800"
              >
                <Globe size={20} className="shrink-0 text-sky-400" />
                <span className="flex-1 text-sm font-semibold text-white">
                  {t('settings.language')}
                </span>
                {activeLang && <span className="text-xs text-slate-400">{activeLang.label}</span>}
                <ChevronRight size={17} className="shrink-0 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => setChildSheet('reconfigure')}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/60 active:bg-slate-800"
              >
                <SlidersHorizontal size={20} className="shrink-0 text-brand-400" />
                <span className="flex-1 text-sm font-semibold text-white">
                  {t('home.reconfigure')}
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => setChildSheet('install')}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/60 active:bg-slate-800"
              >
                <Smartphone size={20} className="shrink-0 text-emerald-400" />
                <span className="flex-1 text-sm font-semibold text-white">
                  {t('settings.installApp')}
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => setChildSheet('feedback')}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/60 active:bg-slate-800"
              >
                <MessageSquareHeart size={20} className="shrink-0 text-amber-400" />
                <span className="flex-1 text-sm font-semibold text-white">
                  {t('settings.sendFeedback')}
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPrivacy();
                }}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/60 active:bg-slate-800"
              >
                <ShieldCheck size={20} className="shrink-0 text-slate-300" />
                <span className="flex-1 text-sm font-semibold text-white">
                  {t('settings.legal')}
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-500" />
              </button>
            </div>
          </section>

          <section className="flex flex-col gap-1.5">
            <Button
              variant="danger"
              fullWidth
              onClick={() => setResetOpen(true)}
              className="min-h-[52px] text-sm"
            >
              <AlertTriangle size={18} />
              <span>{t('home.reset')}</span>
            </Button>
          </section>
        </div>
      </BottomSheet>

      <LanguageSheet
        open={childSheet === 'language'}
        nested
        currentLanguage={language}
        onSelect={handleSelectLanguage}
        onClose={() => setChildSheet('none')}
      />

      <ReconfigureSheet
        open={childSheet === 'reconfigure'}
        nested
        onClose={() => setChildSheet('none')}
      />

      <FeedbackSheet
        open={childSheet === 'feedback'}
        nested
        onClose={() => setChildSheet('none')}
      />

      <InstallAppSheet
        open={childSheet === 'install'}
        nested
        onClose={() => setChildSheet('none')}
      />

      <ConfirmDialog
        open={resetOpen}
        nested
        title={t('home.resetTitle')}
        body={t('home.resetBody')}
        confirmLabel={t('home.reset')}
        cancelLabel={t('common.cancel')}
        confirmIcon={<AlertTriangle size={18} />}
        danger
        onConfirm={() => {
          fullReset();
          setResetOpen(false);
          onClose();
          onFullReset();
        }}
        onCancel={() => setResetOpen(false)}
      />
    </>
  );
});
