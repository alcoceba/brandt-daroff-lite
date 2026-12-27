import { memo, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { useCycleSession } from '@/hooks/useCycleSession';
import { ConfirmDialog } from '@/components/core/ConfirmDialog';
import { BackdropPortal } from '@/components/core/BackdropPortal';
import { SessionCompletionCard } from '@/components/cycle/SessionCompletionCard';
import { CycleControls } from '@/components/cycle/CycleControls';
import { CyclePositionView } from '@/components/cycle/CyclePositionView';
import { CycleTopBar } from '@/components/cycle/CycleTopBar';
import type { PositionKind } from '@/types';
import { triggerCue } from '@/utils/cues';
import { unlockAudio } from '@/utils/sound';

const GLOW: Record<PositionKind, string> = {
  sitting: 'bg-yellow-500/25',
  'lying-right': 'bg-green-500/25',
  'lying-left': 'bg-green-500/25',
  rest: 'bg-yellow-500/25',
  'long-rest': 'bg-red-500/25',
};

const VT_GLOW_RGBA: Record<PositionKind, string> = {
  sitting: 'rgba(234, 179, 8, 0.22)',
  'lying-right': 'rgba(34, 197, 94, 0.22)',
  'lying-left': 'rgba(34, 197, 94, 0.22)',
  rest: 'rgba(234, 179, 8, 0.22)',
  'long-rest': 'rgba(239, 68, 68, 0.22)',
};

interface CycleSessionScreenProps {
  onExit: () => void;
}

export const CycleSessionScreen = memo(function CycleSessionScreen({ onExit }: CycleSessionScreenProps) {
  const { t } = useTranslation();
  const soundEnabled = useTreatmentStore((s) => s.settings.sound);
  const vibrationEnabled = useTreatmentStore((s) => s.settings.vibration);
  const toggleSound = useTreatmentStore((s) => s.toggleSound);

  const handleToggleSound = useCallback(() => {
    if (!soundEnabled) {
      unlockAudio();
      triggerCue('resume', { sound: true, vibration: vibrationEnabled });
    }
    toggleSound();
  }, [soundEnabled, vibrationEnabled, toggleSound]);

  const {
    config,
    position,
    isTransition,
    duration,
    isRunning,
    isPaused,
    awaitingResume,
    secondsRemaining,
    cycleIndex,
    cycleNumber,
    positionIndex,
    dialog,
    setDialog,
    showCompletion,
    advance,
    handleBack,
    handlePauseResume,
    confirmReset,
    sessionElapsedSeconds,
  } = useCycleSession({ onExit });

  const glowClass = isPaused ? 'bg-yellow-500/30' : GLOW[position.kind];
  const vtGlowRgba = isPaused ? 'rgba(234, 179, 8, 0.24)' : VT_GLOW_RGBA[position.kind];

  useEffect(() => {
    document.documentElement.style.setProperty('--vt-timer-glow', vtGlowRgba);
  }, [vtGlowRgba]);

  if (showCompletion) {
    return (
      <SessionCompletionCard
        elapsedSeconds={sessionElapsedSeconds()}
        onDone={handleBack}
      />
    );
  }

  return (
    <div className="relative flex min-h-full flex-1 flex-col gap-3 px-3 py-4 sm:gap-4 sm:px-5 sm:py-5">
      <BackdropPortal>
        <div className="relative mx-auto h-full w-full max-w-[480px]">
          <div
            className={`absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px] transition-all duration-700 animate-glow-drift ${glowClass}`}
          />
          {!isPaused && (
            <div
              className={`absolute left-1/3 top-2/3 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] opacity-60 transition-all duration-700 animate-glow-drift-reverse ${glowClass}`}
            />
          )}
        </div>
      </BackdropPortal>

      <CycleTopBar
        onBack={handleBack}
        onReset={() => setDialog('reset')}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        moreActionsLabel={t('cycle.moreActions')}
        muteLabel={t('cycle.mute')}
        unmuteLabel={t('cycle.unmute')}
        resetLabel={t('cycle.resetProcess')}
      />

      <CyclePositionView
        stepKey={`${cycleIndex}:${positionIndex}`}
        position={position}
        isTransition={isTransition}
        isPaused={isPaused}
        secondsRemaining={secondsRemaining}
        duration={duration}
        isRunning={isRunning}
        cycleNumber={cycleNumber}
        totalCycles={config.cyclesPerSession}
        label={t(position.labelKey)}
        cycleLabel={t('cycle.cycle', { x: cycleNumber, total: config.cyclesPerSession })}
      />

      <CycleControls
        kind={position.kind}
        isTransition={isTransition}
        isAwaitingResume={awaitingResume}
        isRunning={isRunning}
        isPaused={isPaused}
        startLabel={t('cycle.start')}
        pauseLabel={t('cycle.pause')}
        resumeLabel={t('cycle.resume')}
        nextLabel={t('cycle.next')}
        onAdvance={() => advance()}
        onAdvanceSkip={() => advance(true)}
        onPauseResume={handlePauseResume}
      />

      <ConfirmDialog
        open={dialog === 'reset'}
        title={t('cycle.resetProcess')}
        body={t('cycle.confirmReset')}
        confirmLabel={t('cycle.resetProcess')}
        cancelLabel={t('common.cancel')}
        danger
        onConfirm={() => {
          setDialog('none');
          confirmReset();
        }}
        onCancel={() => setDialog('none')}
      />
    </div>
  );
});
