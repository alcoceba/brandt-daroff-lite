import { memo } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { ScreenHeader } from '@/components/core/ScreenHeader';
import { Button } from '@/components/core/Button';

interface CycleTopBarProps {
  title?: string;
  onBack: () => void;
  onReset: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  muteLabel: string;
  unmuteLabel: string;
  resetLabel: string;
}

export const CycleTopBar = memo(function CycleTopBar({
  title,
  onBack,
  onReset,
  soundEnabled,
  onToggleSound,
  muteLabel,
  unmuteLabel,
  resetLabel,
}: CycleTopBarProps) {
  return (
    <ScreenHeader
      title={title ?? ''}
      onBack={onBack}
      className="relative z-30"
      rightAction={
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant={soundEnabled ? 'success' : 'secondary'}
            size="icon"
            onClick={onToggleSound}
            aria-label={soundEnabled ? muteLabel : unmuteLabel}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? (
              <Volume2 size={20} className="text-brand-400 light:text-brand-600" />
            ) : (
              <VolumeX size={20} className="text-slate-400 light:text-slate-500" />
            )}
          </Button>
          <Button
            variant="danger"
            size="icon"
            onClick={onReset}
            aria-label={resetLabel}
          >
            <RotateCcw size={20} />
          </Button>
        </div>
      }
    />
  );
});
