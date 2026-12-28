import { memo, useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, Globe, Lock, Palette, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import type { Language } from '@/types';
import { LANGUAGES } from '@/constants/languages';
import { THEMES } from '@/constants/themes';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { LanguageSheet } from '@/components/sheets/LanguageSheet';
import { ThemeSheet } from '@/components/sheets/ThemeSheet';
import { Logo } from '@/components/core/Logo';
import { Button } from '@/components/core/Button';
import { SurfaceCard } from '@/components/core/SurfaceCard';

interface WizardScreenProps {
  onDone: () => void;
  detectedLanguage?: Language;
}

type ActiveSheet = 'none' | 'language' | 'theme';

export const WizardScreen = memo(function WizardScreen({
  onDone,
  detectedLanguage,
}: WizardScreenProps) {
  const { t } = useTranslation();
  const completeOnboarding = useTreatmentStore((s) => s.completeOnboarding);
  const storedLanguage = useTreatmentStore((s) => s.language);
  const setLanguage = useTreatmentStore((s) => s.setLanguage);
  const theme = useTreatmentStore((s) => s.theme);
  const setTheme = useTreatmentStore((s) => s.setTheme);

  const [selectedLanguage, setSelectedLanguage] = useState<Language>(
    detectedLanguage ?? storedLanguage,
  );
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('none');

  useEffect(() => {
    const initial = detectedLanguage ?? storedLanguage;
    setLanguage(initial);
    void i18n.changeLanguage(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyLanguage = (code: Language) => {
    setSelectedLanguage(code);
    setLanguage(code);
    void i18n.changeLanguage(code);
  };

  const finishOnboarding = () => {
    completeOnboarding();
    onDone();
  };

  const activeLang = LANGUAGES.find((l) => l.code === selectedLanguage);
  const activeTheme = THEMES.find((item) => item.id === theme);

  return (
    <>
      <div className="mx-auto flex w-full flex-1 flex-col gap-4 px-4 py-5 sm:px-6">
        <div className="flex flex-1 flex-col items-center justify-center gap-7 py-6">
          <Logo size={92} />

          <div className="flex w-full flex-col gap-3.5">
            <SurfaceCard
              tone="amber"
              icon={<ShieldAlert size={18} />}
              title={t('wizard.disclaimerTitle')}
              headingAs="h1"
              className="w-full p-5 backdrop-blur-md"
            >
              <p className="mt-3 text-sm leading-relaxed text-slate-200/90 light:text-slate-700">
                {t('wizard.disclaimerShortBody')}
              </p>

              <div className="mt-4 flex items-center gap-2.5 border-t border-slate-700/50 pt-3.5 text-xs font-medium text-slate-300/90 light:border-slate-300/70 light:text-slate-600">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-brand-400 light:text-brand-700">
                  <Lock size={12} />
                </span>
                <span>{t('wizard.storagePrivacyShort')}</span>
              </div>
            </SurfaceCard>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={finishOnboarding}
              className="text-base sm:text-lg"
            >
              <span>{t('wizard.disclaimerContinue')}</span>
              <span className="animate-arrow-bounce text-brand-400 light:text-brand-600">
                <ArrowRight size={18} />
              </span>
            </Button>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setActiveSheet('language')}
            aria-label={t('language.title')}
            aria-haspopup="dialog"
            aria-expanded={activeSheet === 'language'}
          >
            <Globe size={15} className="text-brand-400 light:text-brand-600" />
            <span>{activeLang?.label ?? selectedLanguage.toUpperCase()}</span>
            <ChevronDown size={14} className="text-slate-400 light:text-slate-500" />
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setActiveSheet('theme')}
            aria-label={t('theme.title')}
            aria-haspopup="dialog"
            aria-expanded={activeSheet === 'theme'}
          >
            <Palette size={15} className="text-violet-400 light:text-violet-600" />
            <span>{activeTheme ? t(activeTheme.labelKey) : t('theme.title')}</span>
            <ChevronDown size={14} className="text-slate-400 light:text-slate-500" />
          </Button>
        </div>
      </div>

      <LanguageSheet
        open={activeSheet === 'language'}
        currentLanguage={selectedLanguage}
        onSelect={applyLanguage}
        onClose={() => setActiveSheet('none')}
      />

      <ThemeSheet
        open={activeSheet === 'theme'}
        currentTheme={theme}
        onSelect={setTheme}
        onClose={() => setActiveSheet('none')}
      />
    </>
  );
});
