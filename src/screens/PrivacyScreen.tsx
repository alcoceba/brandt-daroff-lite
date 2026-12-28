import { memo } from 'react';
import {
  BarChart3,
  FileText,
  Lock,
  MessageSquareHeart,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { GitHubIcon } from '@/components/core/GitHubIcon';
import { ScreenHeader } from '@/components/core/ScreenHeader';
import { SurfaceCard } from '@/components/core/SurfaceCard';
import { StoragePrivacyNotice } from '@/components/core/StoragePrivacyNotice';

interface PrivacyScreenProps {
  onBack: () => void;
}

export const PrivacyScreen = memo(function PrivacyScreen({ onBack }: PrivacyScreenProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-1 flex-col px-4 py-4 sm:px-6 sm:py-5">
      <ScreenHeader
        title={t('legal.title')}
        subtitle={t('legal.updatedLabel')}
        onBack={onBack}
        titleClassName="truncate text-lg font-extrabold tracking-tight text-white light:text-slate-900 sm:text-xl"
      />

      <div className="mt-5 flex flex-1 flex-col gap-3.5 pb-4">
        <SurfaceCard
          tone="red"
          icon={<ShieldAlert size={18} />}
          title={t('legal.medicalDisclaimerTitle')}
        >
          <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300 light:text-slate-700 sm:text-sm">
            <p>{t('legal.medicalDisclaimerBody1')}</p>
            <p>{t('legal.medicalDisclaimerBody2')}</p>
          </div>
        </SurfaceCard>

        <SurfaceCard tone="green" icon={<Lock size={18} />} title={t('legal.privacyTitle')}>
          <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300 light:text-slate-700 sm:text-sm">
            <p>{t('legal.privacyBody1')}</p>
            <p>{t('legal.privacyBody2')}</p>
          </div>
          <StoragePrivacyNotice className="mt-3" />
        </SurfaceCard>

        <SurfaceCard
          tone="slate"
          icon={<BarChart3 size={18} />}
          title={t('legal.analyticsTitle')}
        >
          <p className="mt-3 text-xs leading-relaxed text-slate-300 light:text-slate-700 sm:text-sm">
            {t('legal.analyticsBody')}
          </p>
        </SurfaceCard>

        <SurfaceCard
          tone="amber"
          icon={<MessageSquareHeart size={18} />}
          title={t('legal.feedbackTitle')}
        >
          <p className="mt-3 text-xs leading-relaxed text-slate-300 light:text-slate-700 sm:text-sm">
            {t('legal.feedbackBody')}
          </p>
        </SurfaceCard>

        <SurfaceCard tone="slate" icon={<Scale size={18} />} title={t('legal.termsTitle')}>
          <p className="mt-3 text-xs leading-relaxed text-slate-300 light:text-slate-700 sm:text-sm">
            {t('legal.termsBody')}
          </p>
        </SurfaceCard>

        <SurfaceCard tone="slate" icon={<FileText size={18} />} title={t('legal.contactTitle')}>
          <p className="mt-3 text-xs leading-relaxed text-slate-300 light:text-slate-700 sm:text-sm">
            {t('legal.contactBody')}
          </p>
          <div className="mt-3.5">
            <a
              href="https://github.com/alcoceba/brandt-daroff-lite"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-rim-slate inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-200 hover:text-white light:text-slate-700 light:hover:text-slate-950 active:scale-95 sm:text-sm"
            >
              <GitHubIcon size={15} />
              <span>{t('legal.githubLink')}</span>
            </a>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
});
