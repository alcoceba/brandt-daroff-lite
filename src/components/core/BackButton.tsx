import { memo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';

interface BackButtonProps {
  onBack: () => void;
  className?: string;
}

export const BackButton = memo(function BackButton({ onBack, className = '' }: BackButtonProps) {
  const { t } = useTranslation();
  return (
    <Button
      variant="secondary"
      size="icon"
      onClick={onBack}
      aria-label={t('common.back')}
      className={className}
    >
      <ArrowLeft size={20} />
    </Button>
  );
});
