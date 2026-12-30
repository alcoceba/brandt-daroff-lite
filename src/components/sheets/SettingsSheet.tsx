import { memo, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  Globe,
  MessageSquareHeart,
  Palette,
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
import { getThemeOption } from '@/constants/themes';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { BottomSheet } from '@/components/core/BottomSheet';
import { ConfirmDialog } from '@/components/core/ConfirmDialog';
import { LanguageSheet } from '@/components/sheets/LanguageSheet';
import { ThemeSheet } from '@/components/sheets/ThemeSheet';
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

type ChildSheet = 'none' | 'language' | 'theme' | 'reconfigure' | 'feedback' | 'install';

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="px-1 text-xs font-semibold text-slate-400 light:text-slate-600">
      {children}
    </h3>
  );
}

function ToggleTrack({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked
          ? 'bg-brand-600 light:bg-brand-700'
          : 'bg-slate-700 light:bg-slate-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </span>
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
  const theme = useTreatmentStore((s) => s.theme);
  const setTheme = useTreatmentStore((s) => s.setTheme);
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
  const activeTheme = getThemeOption(theme);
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
            <div className="surface-rim-slate divide-y divide-slate-800/80 overflow-hidden rounded-2xl light:divide-slate-200">
              <button
                type="button"
                role="switch"
                aria-checked={settings.sound}
                onClick={toggleSound}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/50 active:bg-slate-800 light:hover:bg-slate-100/90 light:active:bg-slate-200/80"
              >
                {settings.sound ? (
                  <Volume2 size={20} className="shrink-0 text-slate-300 light:text-slate-700" />
                ) : (
                  <VolumeX size={20} className="shrink-0 text-slate-500 light:text-slate-400" />
                )}
                <span className="flex-1 text-sm font-semibold text-white light:text-slate-900">
                  {t('settings.sound')}
                </span>
                <ToggleTrack checked={settings.sound} />
              </button>

              <button
                type="button"
                onClick={handleTestSound}
                disabled={!settings.sound}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/50 active:bg-slate-800 light:hover:bg-slate-100/90 light:active:bg-slate-200/80 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Play
                  size={18}
                  className="shrink-0 text-slate-400 light:text-slate-600"
                />
                <span className="flex-1 text-sm font-semibold text-slate-200 light:text-slate-700">
                  {t('settings.testSound')}
                </span>
              </button>

              {hasVibrate && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.vibration}
                  onClick={toggleVibration}
                  className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/50 active:bg-slate-800 light:hover:bg-slate-100/90 light:active:bg-slate-200/80"
                >
                  {settings.vibration ? (
                    <Vibrate size={20} className="shrink-0 text-slate-300 light:text-slate-700" />
                  ) : (
                    <VibrateOff size={20} className="shrink-0 text-slate-500 light:text-slate-400" />
                  )}
                  <span className="flex-1 text-sm font-semibold text-white light:text-slate-900">
                    {t('settings.vibration')}
                  </span>
                  <ToggleTrack checked={settings.vibration} />
                </button>
              )}
            </div>
          </section>

          <section className="flex flex-col gap-1.5">
            <SectionLabel>{t('settings.manage')}</SectionLabel>
            <div className="surface-rim-slate divide-y divide-slate-800/80 overflow-hidden rounded-2xl light:divide-slate-200">
              <button
                type="button"
                onClick={() => setChildSheet('language')}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/50 active:bg-slate-800 light:hover:bg-slate-100/90 light:active:bg-slate-200/80"
              >
                <Globe size={20} className="shrink-0 text-slate-400 light:text-slate-600" />
                <span className="flex-1 text-sm font-semibold text-white light:text-slate-900">
                  {t('settings.language')}
                </span>
                {activeLang && <span className="text-xs text-slate-400 light:text-slate-600">{activeLang.label}</span>}
                <ChevronRight size={17} className="shrink-0 text-slate-500 light:text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => setChildSheet('theme')}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/50 active:bg-slate-800 light:hover:bg-slate-100/90 light:active:bg-slate-200/80"
              >
                <Palette size={20} className="shrink-0 text-slate-400 light:text-slate-600" />
                <span className="flex-1 text-sm font-semibold text-white light:text-slate-900">
                  {t('settings.theme')}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-400 light:text-slate-600">
                  <span
                    aria-hidden="true"
                    style={{
                      background: `linear-gradient(135deg, ${activeTheme.bgFrom}, ${activeTheme.bgTo})`,
                      borderColor: activeTheme.accent,
                    }}
                    className="h-3.5 w-3.5 rounded-full border"
                  />
                  <span>{t(activeTheme.labelKey)}</span>
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-500 light:text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => setChildSheet('reconfigure')}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/50 active:bg-slate-800 light:hover:bg-slate-100/90 light:active:bg-slate-200/80"
              >
                <SlidersHorizontal size={20} className="shrink-0 text-slate-400 light:text-slate-600" />
                <span className="flex-1 text-sm font-semibold text-white light:text-slate-900">
                  {t('home.reconfigure')}
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-500 light:text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => setChildSheet('install')}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/50 active:bg-slate-800 light:hover:bg-slate-100/90 light:active:bg-slate-200/80"
              >
                <Smartphone size={20} className="shrink-0 text-slate-400 light:text-slate-600" />
                <span className="flex-1 text-sm font-semibold text-white light:text-slate-900">
                  {t('settings.installApp')}
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-500 light:text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => setChildSheet('feedback')}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/50 active:bg-slate-800 light:hover:bg-slate-100/90 light:active:bg-slate-200/80"
              >
                <MessageSquareHeart size={20} className="shrink-0 text-slate-400 light:text-slate-600" />
                <span className="flex-1 text-sm font-semibold text-white light:text-slate-900">
                  {t('settings.sendFeedback')}
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-500 light:text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPrivacy();
                }}
                className="flex min-h-[52px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-slate-800/50 active:bg-slate-800 light:hover:bg-slate-100/90 light:active:bg-slate-200/80"
              >
                <ShieldCheck size={20} className="shrink-0 text-slate-400 light:text-slate-600" />
                <span className="flex-1 text-sm font-semibold text-white light:text-slate-900">
                  {t('settings.legal')}
                </span>
                <ChevronRight size={17} className="shrink-0 text-slate-500 light:text-slate-500" />
              </button>
            </div>
          </section>

          <section className="flex flex-col">
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="btn-rim-slate flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold text-red-400 hover:text-red-300 light:text-red-700 light:hover:text-red-800"
            >
              <AlertTriangle size={16} />
              <span>{t('home.reset')}</span>
            </button>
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

      <ThemeSheet
        open={childSheet === 'theme'}
        nested
        currentTheme={theme}
        onSelect={setTheme}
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
