import { memo } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import type { PositionKind } from '@/types';
import { Button, type ButtonVariant } from '@/components/core/Button';
import { unlockAudio } from '@/utils/sound';

interface Theme {
  primary: ButtonVariant;
  secondary: ButtonVariant;
}

const PALETTES: Record<'active' | 'paused', Record<PositionKind, Theme>> = {
  active: {
    sitting: { primary: 'solid-warning', secondary: 'warning' },
    'lying-right': { primary: 'solid-success', secondary: 'success' },
    'lying-left': { primary: 'solid-success', secondary: 'success' },
    rest: { primary: 'solid-warning', secondary: 'warning' },
    'long-rest': { primary: 'solid-danger', secondary: 'danger' },
  },
  paused: {
    sitting: { primary: 'solid-warning', secondary: 'warning' },
    'lying-right': { primary: 'solid-warning', secondary: 'warning' },
    'lying-left': { primary: 'solid-warning', secondary: 'warning' },
    rest: { primary: 'solid-warning', secondary: 'warning' },
    'long-rest': { primary: 'solid-danger', secondary: 'danger' },
  },
};

interface CycleControlsProps {
  kind: PositionKind;
  isTransition: boolean;
  isAwaitingResume?: boolean;
  isRunning: boolean;
  isPaused: boolean;
  startLabel: string;
  pauseLabel: string;
  resumeLabel: string;
  nextLabel: string;
  onAdvance: () => void;
  onAdvanceSkip: () => void;
  onPauseResume: () => void;
}

export const CycleControls = memo(function CycleControls({
  kind,
  isTransition,
  isAwaitingResume = false,
  isRunning,
  isPaused,
  startLabel,
  pauseLabel,
  resumeLabel,
  nextLabel,
  onAdvance,
  onAdvanceSkip,
  onPauseResume,
}: CycleControlsProps) {
  const theme = PALETTES[isPaused ? 'paused' : 'active'][kind];

  if (isTransition) {
    return (
      <Button
        variant={theme.primary}
        size="lg"
        onClick={() => {
          unlockAudio();
          onAdvance();
        }}
        className="relative z-10 text-xl hover:scale-[1.01]"
      >
        <Play size={24} fill="currentColor" /> {startLabel}
      </Button>
    );
  }

  if (isAwaitingResume) {
    return (
      <Button
        variant={theme.primary}
        size="lg"
        onClick={() => {
          unlockAudio();
          onPauseResume();
        }}
        className="relative z-10 text-xl hover:scale-[1.01]"
      >
        <Play size={24} fill="currentColor" /> {resumeLabel}
      </Button>
    );
  }

  return (
    <div className="animate-controls-in relative z-10 mt-2 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3">
      <Button
        variant={theme.secondary}
        size="md"
        onClick={() => {
          unlockAudio();
          onPauseResume();
        }}
        aria-label={isRunning ? pauseLabel : resumeLabel}
        className="hover:scale-[1.01] sm:text-lg"
      >
        {isRunning ? <Pause size={22} /> : <Play size={22} />}
        <span className="hidden sm:inline">{isRunning ? pauseLabel : resumeLabel}</span>
      </Button>
      <Button
        variant={theme.primary}
        size="md"
        onClick={() => {
          unlockAudio();
          onAdvanceSkip();
        }}
        aria-label={nextLabel}
        className="hover:scale-[1.01] sm:text-lg"
      >
        <ArrowRight size={22} />
        <span className="hidden sm:inline">{nextLabel}</span>
      </Button>
    </div>
  );
});
