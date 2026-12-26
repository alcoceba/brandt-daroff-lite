import { memo, useState } from 'react';
import { MoreHorizontal, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { ScreenHeader } from '@/components/core/ScreenHeader';
import { Button } from '@/components/core/Button';

interface CycleTopBarProps {
  title?: string;
  onBack: () => void;
  onReset: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  moreActionsLabel: string;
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
  moreActionsLabel,
  muteLabel,
  unmuteLabel,
  resetLabel,
}: CycleTopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <ScreenHeader
      title={title ?? ''}
      onBack={onBack}
      className="relative z-30"
      rightAction={
        <div className="relative ml-auto flex items-center">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={moreActionsLabel}
            aria-expanded={menuOpen}
            className="relative z-30"
          >
            {menuOpen ? <X size={22} /> : <MoreHorizontal size={22} />}
          </Button>

          <div
            aria-hidden={!menuOpen}
            className={`absolute right-0 top-full z-20 mt-2 flex flex-col gap-2 transition-all duration-200 ${
              menuOpen
                ? 'translate-y-0 opacity-100'
                : 'pointer-events-none -translate-y-2 opacity-0'
            }`}
          >
            <Button
              variant="danger"
              size="icon"
              onClick={onReset}
              aria-label={resetLabel}
            >
              <RotateCcw size={20} />
            </Button>
            <Button
              variant={soundEnabled ? 'success' : 'secondary'}
              size="icon"
              onClick={onToggleSound}
              aria-label={soundEnabled ? muteLabel : unmuteLabel}
            >
              {soundEnabled ? (
                <Volume2 size={20} className="text-brand-400" />
              ) : (
                <VolumeX size={20} className="text-slate-400" />
              )}
            </Button>
          </div>
        </div>
      }
    />
  );
});
