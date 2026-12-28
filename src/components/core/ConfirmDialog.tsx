import { memo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmIcon?: ReactNode;
  danger?: boolean;
  nested?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog = memo(function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  confirmIcon,
  danger = false,
  nested = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation();

  return (
    <BottomSheet open={open} onClose={onCancel} title={title} nested={nested}>
      <div className="-mx-4 flex flex-col gap-5 px-4 pb-6 pt-1">
        <p className="text-sm leading-relaxed text-slate-300 light:text-slate-600">{body}</p>
        <div className="flex flex-col gap-2.5">
          <Button
            variant={danger ? 'solid-danger' : 'primary'}
            size="lg"
            fullWidth
            onClick={onConfirm}
          >
            {confirmIcon}
            <span>{confirmLabel ?? t('common.confirm')}</span>
          </Button>
          <Button variant="secondary" size="md" fullWidth onClick={onCancel}>
            {cancelLabel ?? t('common.cancel')}
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
});
