import { memo } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface StoragePrivacyNoticeProps {
  className?: string;
}

export const StoragePrivacyNotice = memo(function StoragePrivacyNotice({
  className = '',
}: StoragePrivacyNoticeProps) {
  const { t } = useTranslation();

  return (
    <div
      className={`flex items-start gap-2.5 rounded-2xl border border-brand-500/20 bg-brand-500/10 p-3 text-left light:border-brand-600/25 ${className}`}
    >
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-brand-400 light:text-brand-700">
        <ShieldCheck className="h-3.5 w-3.5" />
      </span>
      <p className="text-xs leading-relaxed text-slate-200/90 light:text-slate-700">
        {t('wizard.storagePrivacyNotice')}
      </p>
    </div>
  );
});
