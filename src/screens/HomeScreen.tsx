import { memo, useCallback, useState } from 'react';
import { Play, RotateCcw, Settings as SettingsIcon, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { POSITIONS, getEstimatedSessionSeconds } from '@/constants/positions';
import { formatCompactDuration, formatDuration } from '@/utils/format';
import { Logo } from '@/components/core/Logo';
import { Button } from '@/components/core/Button';
import { ConfirmDialog } from '@/components/core/ConfirmDialog';
import { triggerCue } from '@/utils/cues';
import { unlockAudio } from '@/utils/sound';
import type { PositionKind } from '@/types';

interface HomeScreenProps {
  onStartTimer: () => void;
  onEditConfig: () => void;
  onOpenSettings: () => void;
}

const PHASE_LABEL_KEYS: Record<PositionKind, string> = {
  sitting: 'home.stepRight',
  'lying-right': 'home.stepRight',
  'lying-left': 'home.stepLeft',
  rest: 'home.stepRest',
  'long-rest': 'home.stepLongRest',
};

export const HomeScreen = memo(function HomeScreen({
  onStartTimer,
  onEditConfig,
  onOpenSettings,
}: HomeScreenProps) {
  const { t } = useTranslation();
  const config = useTreatmentStore((s) => s.config);
  const soundEnabled = useTreatmentStore((s) => s.settings.sound);
  const vibrationEnabled = useTreatmentStore((s) => s.settings.vibration);
  const toggleSound = useTreatmentStore((s) => s.toggleSound);
  const pausedSession = useTreatmentStore((s) => s.pausedSession);
  const clearPausedSession = useTreatmentStore((s) => s.clearPausedSession);
  const [restartSheetOpen, setRestartSheetOpen] = useState(false);

  const estimatedSeconds = getEstimatedSessionSeconds(config);
  const pausedPos = pausedSession ? POSITIONS[pausedSession.positionIndex] : undefined;
  const pausedPhaseKey = pausedPos ? PHASE_LABEL_KEYS[pausedPos.kind] : 'home.stepRight';
  const pausedTimeLabel = pausedSession
    ? formatDuration(Math.max(Math.ceil(pausedSession.secondsRemaining), 0))
    : '';

  const handleToggleSound = useCallback(() => {
    if (!soundEnabled) {
      unlockAudio();
      triggerCue('resume', { sound: true, vibration: vibrationEnabled });
    }
    toggleSound();
  }, [soundEnabled, vibrationEnabled, toggleSound]);

  return (
    <div className="flex flex-1 flex-col px-4 py-4 sm:px-6 sm:py-5">
      <header className="flex items-center justify-between gap-3">
        <Logo layout="horizontal" showWordmark />

        <div className="flex items-center gap-2">
          <Button
            variant={soundEnabled ? 'success' : 'secondary'}
            size="icon"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? t('cycle.mute') : t('cycle.unmute')}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? (
              <Volume2 size={20} className="text-brand-400 light:text-brand-600" />
            ) : (
              <VolumeX size={20} className="text-slate-400 light:text-slate-500" />
            )}
          </Button>

          <Button
            variant="secondary"
            size="icon"
            onClick={onOpenSettings}
            aria-label={t('home.settings')}
          >
            <SettingsIcon size={20} />
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-6">
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-5 rounded-full opacity-75 blur-[28px] ${
              pausedSession ? 'hero-ai-aura-paused' : 'hero-ai-aura'
            }`}
          />

          <button
            type="button"
            data-iris-origin=""
            onClick={onStartTimer}
            aria-label={pausedSession ? t('home.resume') : t('home.start')}
            className="group relative flex h-48 w-48 items-center justify-center overflow-hidden rounded-full p-[5px] shadow-[0_14px_40px_rgba(0,0,0,0.55)] light:shadow-[0_14px_36px_rgba(15,23,42,0.22)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] sm:h-52 sm:w-52"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-[-20%] ${
                pausedSession ? 'hero-ai-ring-paused' : 'hero-ai-ring'
              }`}
            />
            <span className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-full bg-slate-950/90 text-white backdrop-blur-md light:bg-white light:text-slate-950">
              <Play
                size={40}
                fill="currentColor"
                className="translate-x-0.5 text-white transition-transform duration-200 group-hover:scale-105 light:text-slate-950"
              />
              <span className="text-base font-extrabold uppercase tracking-[0.14em] text-white light:text-slate-950">
                {pausedSession ? t('home.resumeShort') : t('home.startShort')}
              </span>
              {pausedSession ? (
                <span className="text-xs font-semibold tabular-nums text-amber-300 light:text-amber-800">
                  {t('home.pausedCycleSummary', {
                    x: pausedSession.cycleIndex + 1,
                    total: config.cyclesPerSession,
                    time: pausedTimeLabel,
                  })}
                </span>
              ) : (
                <span className="text-xs font-semibold tabular-nums text-slate-400 light:text-slate-700">
                  {t('home.sessionSummary', {
                    time: formatCompactDuration(estimatedSeconds),
                    cycles: config.cyclesPerSession,
                  })}
                </span>
              )}
            </span>
          </button>
        </div>

        <div className="flex flex-col items-center gap-2.5">
          {pausedSession && (
            <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-100 shadow-sm backdrop-blur-md light:border-amber-500/45 light:bg-amber-100/85 light:text-amber-900">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)] light:bg-amber-500"
              />
              <span>{t('home.pausedPhase', { phase: t(pausedPhaseKey) })}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {pausedSession && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setRestartSheetOpen(true)}
                aria-label={t('home.restartShort')}
              >
                <RotateCcw size={14} className="shrink-0 text-red-400 light:text-red-600" />
                <span>{t('home.restartShort')}</span>
              </Button>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={onEditConfig}
              aria-label={t('home.reconfigure')}
            >
              <SlidersHorizontal size={14} className="shrink-0 text-brand-400 light:text-brand-600" />
              <span>{t('home.reconfigure')}</span>
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={restartSheetOpen}
        title={t('home.confirmRestartTitle')}
        body={t('home.confirmRestartBody')}
        confirmLabel={t('home.restartShort')}
        cancelLabel={t('common.cancel')}
        confirmIcon={<RotateCcw size={18} />}
        danger
        onConfirm={() => {
          clearPausedSession();
          setRestartSheetOpen(false);
        }}
        onCancel={() => setRestartSheetOpen(false)}
      />
    </div>
  );
});
