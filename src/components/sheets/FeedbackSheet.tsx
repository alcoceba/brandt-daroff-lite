import { memo } from 'react';
import { Frown, Laugh, Lock, Meh, Smile, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { FeedbackRating } from '@/types';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { BottomSheet } from '@/components/core/BottomSheet';
import { submitAnonymousFeedback } from '@/utils/feedback';

interface FeedbackSheetProps {
  open: boolean;
  onClose: () => void;
  nested?: boolean;
  isAutoPrompt?: boolean;
}

const RATING_OPTIONS: readonly {
  value: FeedbackRating;
  Icon: LucideIcon;
  labelKey: string;
}[] = [
  { value: 'great', Icon: Laugh, labelKey: 'feedback.ratingGreat' },
  { value: 'good', Icon: Smile, labelKey: 'feedback.ratingGood' },
  { value: 'okay', Icon: Meh, labelKey: 'feedback.ratingOkay' },
  { value: 'bad', Icon: Frown, labelKey: 'feedback.ratingBad' },
];

export const FeedbackSheetBody = memo(function FeedbackSheetBody() {
  const { t } = useTranslation();
  const feedback = useTreatmentStore((s) => s.feedback);
  const saveFeedbackVote = useTreatmentStore((s) => s.saveFeedbackVote);

  const hasVoted = feedback.submitted && feedback.rating !== null;
  const selectedOption = RATING_OPTIONS.find((option) => option.value === feedback.rating) ?? null;

  const handleSelectRating = (rating: FeedbackRating) => {
    saveFeedbackVote(rating);
    void submitAnonymousFeedback({ rating });
  };

  return (
    <div className="-mx-4 flex flex-col gap-4 overflow-y-auto px-4 pb-6 pt-1">
      {hasVoted ? (
        <div className="surface-rim-green flex flex-col items-center gap-3.5 rounded-2xl p-5 text-center">
          {selectedOption && (
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/15 px-3.5 py-1.5 text-sm font-semibold text-brand-300 light:border-brand-600/30 light:text-brand-700">
              <selectedOption.Icon size={18} aria-hidden="true" />
              <span>{t('feedback.rated', { label: t(selectedOption.labelKey) })}</span>
            </div>
          )}

          <p className="text-sm leading-relaxed text-slate-200 light:text-slate-700">
            {t('feedback.thanksBody')}
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-slate-300 light:text-slate-700">{t('feedback.subtitle')}</p>

          <div
            className="grid grid-cols-4 gap-2.5"
            role="group"
            aria-label={t('feedback.groupLabel')}
          >
            {RATING_OPTIONS.map(({ value, Icon, labelKey }) => (
              <button
                key={value}
                type="button"
                onClick={() => handleSelectRating(value)}
                className="btn-rim-slate flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl px-2 py-3 text-slate-100 hover:text-white light:text-slate-900 light:hover:text-slate-950 active:scale-95"
              >
                <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                <span className="text-xs font-semibold">{t(labelKey)}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-center text-xs text-slate-400 light:text-slate-700">
            <Lock size={13} className="shrink-0 text-slate-400 light:text-slate-600" />
            <span>{t('feedback.privacy')}</span>
          </div>
        </>
      )}
    </div>
  );
});

export const FeedbackSheet = memo(function FeedbackSheet({
  open,
  onClose,
  nested = false,
  isAutoPrompt = false,
}: FeedbackSheetProps) {
  const { t } = useTranslation();
  const feedback = useTreatmentStore((s) => s.feedback);
  const dismissFeedbackPrompt = useTreatmentStore((s) => s.dismissFeedbackPrompt);

  const hasVoted = feedback.submitted && feedback.rating !== null;

  const handleClose = () => {
    if (isAutoPrompt && !hasVoted) {
      dismissFeedbackPrompt();
    }
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title={hasVoted ? t('feedback.thanksTitle') : t('feedback.title')}
      nested={nested}
    >
      <FeedbackSheetBody />
    </BottomSheet>
  );
});
