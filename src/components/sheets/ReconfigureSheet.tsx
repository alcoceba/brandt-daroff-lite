import { memo, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coffee,
  Minus,
  Plus,
  Repeat,
  RotateCcw,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TreatmentConfig } from '@/types';
import { DEFAULT_CONFIG } from '@/constants/treatment';
import { getEstimatedSessionSeconds } from '@/constants/positions';
import { formatCompactDuration } from '@/utils/format';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { BottomSheet } from '@/components/core/BottomSheet';
import { Button } from '@/components/core/Button';

interface ReconfigureSheetProps {
  open: boolean;
  onClose: () => void;
  nested?: boolean;
}

type PhaseKey = 'positionDuration' | 'restBetweenPositions' | 'restBetweenCycles';

interface PhaseSpec {
  key: PhaseKey;
  titleKey: string;
  hintKey: string;
  min: number;
  max: number;
  step: number;
  presets: readonly number[];
  badgeClass: string;
  stageClass: string;
  presetActiveClass: string;
}

const PHASE_SPECS: Record<PhaseKey, PhaseSpec> = {
  positionDuration: {
    key: 'positionDuration',
    titleKey: 'wizard.positionDuration',
    hintKey: 'wizard.positionBothSidesHint',
    min: 5,
    max: 120,
    step: 5,
    presets: [15, 30, 45, 60],
    badgeClass: 'text-brand-400 light:text-brand-700',
    stageClass:
      'border-brand-500/30 bg-gradient-to-b from-brand-500/10 to-slate-900/60 light:border-brand-600/55 light:bg-white light:from-white light:to-white light:shadow-sm',
    presetActiveClass:
      'border-brand-400 bg-brand-500/20 text-white light:border-brand-700 light:bg-brand-700 light:text-white',
  },
  restBetweenPositions: {
    key: 'restBetweenPositions',
    titleKey: 'wizard.restBetweenPositions',
    hintKey: 'wizard.restBetweenPositionsDesc',
    min: 0,
    max: 120,
    step: 5,
    presets: [0, 15, 30, 45],
    badgeClass: 'text-amber-400 light:text-amber-800',
    stageClass:
      'border-amber-400/30 bg-gradient-to-b from-amber-500/10 to-slate-900/60 light:border-amber-600/55 light:bg-white light:from-white light:to-white light:shadow-sm',
    presetActiveClass:
      'border-amber-400 bg-amber-500/20 text-white light:border-amber-700 light:bg-amber-600 light:text-white',
  },
  restBetweenCycles: {
    key: 'restBetweenCycles',
    titleKey: 'wizard.restBetweenCycles',
    hintKey: 'wizard.restBetweenCyclesDesc',
    min: 0,
    max: 600,
    step: 15,
    presets: [60, 120, 180, 300],
    badgeClass: 'text-rose-400 light:text-rose-800',
    stageClass:
      'border-rose-400/30 bg-gradient-to-b from-rose-500/10 to-slate-900/60 light:border-rose-600/55 light:bg-white light:from-white light:to-white light:shadow-sm',
    presetActiveClass:
      'border-rose-400 bg-rose-500/20 text-white light:border-rose-700 light:bg-rose-600 light:text-white',
  },
};

const CYCLES_MIN = 1;
const CYCLES_MAX = 10;

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

export const ReconfigureSheet = memo(function ReconfigureSheet({
  open,
  onClose,
  nested = false,
}: ReconfigureSheetProps) {
  const { t } = useTranslation();
  const storedConfig = useTreatmentStore((s) => s.config);
  const setConfig = useTreatmentStore((s) => s.setConfig);

  const [values, setValues] = useState<TreatmentConfig>(storedConfig);
  const [selectedPhase, setSelectedPhase] = useState<PhaseKey>('positionDuration');

  useEffect(() => {
    if (open) {
      setValues(storedConfig);
      setSelectedPhase('positionDuration');
    }
  }, [open, storedConfig]);

  const activeSpec = PHASE_SPECS[selectedPhase];
  const activeValue = values[selectedPhase];
  const estimatedSeconds = getEstimatedSessionSeconds(values);

  const isDefault =
    values.cyclesPerSession === DEFAULT_CONFIG.cyclesPerSession &&
    values.positionDuration === DEFAULT_CONFIG.positionDuration &&
    values.restBetweenPositions === DEFAULT_CONFIG.restBetweenPositions &&
    values.restBetweenCycles === DEFAULT_CONFIG.restBetweenCycles;

  const update = (key: keyof TreatmentConfig, next: number) => {
    setValues((prev) => ({ ...prev, [key]: next }));
  };

  const handleSave = () => {
    setConfig(values);
    onClose();
  };

  const handleRestoreDefaults = () => {
    setValues(DEFAULT_CONFIG);
  };

  const phaseTiles = [
    {
      id: 'pos-right',
      phaseKey: 'positionDuration' as PhaseKey,
      value: formatCompactDuration(values.positionDuration),
      label: t('home.stepRight'),
      icon: <ArrowRight size={16} className="text-brand-400 light:text-brand-700" strokeWidth={2.2} />,
      baseClass: 'border-brand-500/30 bg-gradient-to-b from-brand-500/15 to-slate-900/50 light:border-brand-600/50 light:from-brand-500/10 light:to-white light:shadow-sm',
      activeRing: 'ring-2 ring-brand-400 border-brand-400 shadow-lg shadow-brand-500/20 light:ring-brand-700 light:border-brand-700',
      barClass: 'bg-brand-400 shadow-[0_0_10px_rgba(74,222,128,0.55)] light:bg-brand-700 light:shadow-none',
      weight: Math.max(values.positionDuration, 10),
    },
    {
      id: 'short-rest',
      phaseKey: 'restBetweenPositions' as PhaseKey,
      value: formatCompactDuration(values.restBetweenPositions),
      label: t('home.stepRest'),
      icon: <Coffee size={16} className="text-amber-400 light:text-amber-700" strokeWidth={2} />,
      baseClass: 'border-amber-400/30 bg-gradient-to-b from-amber-500/15 to-slate-900/50 light:border-amber-600/55 light:from-amber-500/10 light:to-white light:shadow-sm',
      activeRing: 'ring-2 ring-amber-400 border-amber-400 shadow-lg shadow-amber-500/20 light:ring-amber-700 light:border-amber-700',
      barClass: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.55)] light:bg-amber-600 light:shadow-none',
      weight: Math.max(values.restBetweenPositions, 8),
    },
    {
      id: 'pos-left',
      phaseKey: 'positionDuration' as PhaseKey,
      value: formatCompactDuration(values.positionDuration),
      label: t('home.stepLeft'),
      icon: <ArrowLeft size={16} className="text-brand-400 light:text-brand-700" strokeWidth={2.2} />,
      baseClass: 'border-brand-500/30 bg-gradient-to-b from-brand-500/15 to-slate-900/50 light:border-brand-600/50 light:from-brand-500/10 light:to-white light:shadow-sm',
      activeRing: 'ring-2 ring-brand-400 border-brand-400 shadow-lg shadow-brand-500/20 light:ring-brand-700 light:border-brand-700',
      barClass: 'bg-brand-400 shadow-[0_0_10px_rgba(74,222,128,0.55)] light:bg-brand-700 light:shadow-none',
      weight: Math.max(values.positionDuration, 10),
    },
    {
      id: 'long-rest',
      phaseKey: 'restBetweenCycles' as PhaseKey,
      value: formatCompactDuration(values.restBetweenCycles),
      label: t('home.stepLongRest'),
      icon: <Coffee size={16} className="text-rose-400 light:text-rose-700" strokeWidth={2} />,
      baseClass: 'border-rose-400/30 bg-gradient-to-b from-rose-500/15 to-slate-900/50 light:border-rose-600/50 light:from-rose-500/10 light:to-white light:shadow-sm',
      activeRing: 'ring-2 ring-rose-400 border-rose-400 shadow-lg shadow-rose-500/20 light:ring-rose-700 light:border-rose-700',
      barClass: 'bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.55)] light:bg-rose-600 light:shadow-none',
      weight: Math.min(Math.max(values.restBetweenCycles, 8), 240),
    },
  ];

  const restoreButton = (
    <button
      type="button"
      onClick={handleRestoreDefaults}
      disabled={isDefault}
      aria-label={t('wizard.defaults')}
      title={t('wizard.defaults')}
      className="btn-rim-slate flex h-9 w-9 items-center justify-center rounded-full text-slate-200 transition-all hover:text-white light:text-slate-600 light:hover:text-slate-950 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <RotateCcw size={15} />
    </button>
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t('home.reconfigure')}
      headerAction={restoreButton}
      nested={nested}
    >
      <div className="-mx-4 flex flex-col gap-2.5 overflow-y-auto px-4 pb-5 pt-1 sm:gap-3.5 sm:pb-6">
        <section aria-label={t('home.sequenceTitle')} className="flex flex-col gap-1.5 sm:gap-2">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 light:text-slate-700">
              {t('wizard.tapPhaseToEdit')}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-950/60 px-2.5 py-0.5 text-xs font-bold tabular-nums text-slate-100 light:border-slate-400/60 light:bg-white light:text-slate-900">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-brand-400 shadow-[0_0_6px_rgba(74,222,128,0.85)] light:bg-brand-500"
              />
              {formatCompactDuration(estimatedSeconds)}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {phaseTiles.map((tile) => {
              const isSelected = selectedPhase === tile.phaseKey;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => setSelectedPhase(tile.phaseKey)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl border px-1.5 py-2 text-center transition-all active:scale-[0.97] sm:gap-1 sm:py-2.5 ${tile.baseClass} ${
                    isSelected ? tile.activeRing : 'opacity-80 hover:opacity-100 light:opacity-95'
                  }`}
                >
                  <span aria-hidden="true">{tile.icon}</span>
                  <span className="text-sm font-extrabold leading-tight tabular-nums text-white light:text-slate-950">
                    {tile.value}
                  </span>
                  <span className="w-full truncate text-[10px] font-medium text-slate-300 light:text-slate-700">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div aria-hidden="true" className="flex w-full gap-1.5 px-0.5 pt-0.5">
            {phaseTiles.map((tile) => {
              const isSelected = selectedPhase === tile.phaseKey;
              return (
                <div
                  key={`${tile.id}-bar`}
                  style={{ flexGrow: tile.weight }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${tile.barClass} ${
                    isSelected ? 'opacity-100' : 'opacity-35 light:opacity-50'
                  }`}
                />
              );
            })}
          </div>
        </section>

        <section
          aria-label={t(activeSpec.titleKey)}
          className={`flex flex-col items-center gap-2.5 rounded-2xl border p-3 text-center transition-colors duration-300 sm:gap-3.5 sm:p-4 ${activeSpec.stageClass}`}
        >
          <span className={`text-[11px] font-bold uppercase tracking-wider ${activeSpec.badgeClass}`}>
            {t(activeSpec.titleKey)}
          </span>

          <div className="flex w-full items-center justify-between gap-3 px-1">
            <Button
              size="icon"
              variant="secondary"
              aria-label="decrease"
              className="min-h-[48px] min-w-[48px] sm:min-h-touch sm:min-w-touch"
              disabled={activeValue <= activeSpec.min}
              onClick={() =>
                update(selectedPhase, clamp(activeValue - activeSpec.step, activeSpec.min, activeSpec.max))
              }
            >
              <Minus size={20} />
            </Button>

            <span className="text-3xl font-extrabold tracking-tight tabular-nums text-white light:text-slate-900 sm:text-4xl">
              {formatCompactDuration(activeValue)}
            </span>

            <Button
              size="icon"
              variant="secondary"
              aria-label="increase"
              className="min-h-[48px] min-w-[48px] sm:min-h-touch sm:min-w-touch"
              disabled={activeValue >= activeSpec.max}
              onClick={() =>
                update(selectedPhase, clamp(activeValue + activeSpec.step, activeSpec.min, activeSpec.max))
              }
            >
              <Plus size={20} />
            </Button>
          </div>

          <div className="grid w-full grid-cols-4 gap-1.5">
            {activeSpec.presets.map((preset) => {
              const active = activeValue === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => update(selectedPhase, preset)}
                  aria-pressed={active}
                  className={`flex min-h-[36px] items-center justify-center rounded-full border text-xs font-bold tabular-nums transition-all active:scale-95 sm:min-h-[38px] ${
                    active
                      ? activeSpec.presetActiveClass
                      : 'border-slate-700/70 bg-slate-900/55 text-slate-300 hover:border-slate-500 hover:text-white light:border-slate-400/70 light:bg-slate-100 light:text-slate-900 light:hover:border-slate-500 light:hover:bg-slate-200/80'
                  }`}
                >
                  {formatCompactDuration(preset)}
                </button>
              );
            })}
          </div>

          <p className="text-xs leading-snug text-slate-400 light:text-slate-700 sm:leading-relaxed">{t(activeSpec.hintKey)}</p>
        </section>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-400/25 bg-slate-900/55 px-3.5 py-1.5 light:border-slate-400/50 light:bg-white light:shadow-sm sm:px-4 sm:py-2">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/15 text-sky-400 light:text-sky-600">
              <Repeat size={17} />
            </span>
            <span className="text-sm font-semibold text-white light:text-slate-900">
              {t('wizard.cyclesLabel')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="decrease cycles"
              disabled={values.cyclesPerSession <= CYCLES_MIN}
              onClick={() =>
                update('cyclesPerSession', clamp(values.cyclesPerSession - 1, CYCLES_MIN, CYCLES_MAX))
              }
              className="btn-rim-slate flex h-10 w-10 items-center justify-center rounded-full text-white transition-all light:text-slate-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus size={17} />
            </button>

            <span className="w-7 text-center text-lg font-extrabold tabular-nums text-white light:text-slate-900">
              {values.cyclesPerSession}
            </span>

            <button
              type="button"
              aria-label="increase cycles"
              disabled={values.cyclesPerSession >= CYCLES_MAX}
              onClick={() =>
                update('cyclesPerSession', clamp(values.cyclesPerSession + 1, CYCLES_MIN, CYCLES_MAX))
              }
              className="btn-rim-slate flex h-10 w-10 items-center justify-center rounded-full text-white transition-all light:text-slate-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={17} />
            </button>
          </div>
        </div>

        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={handleSave}
          className="mt-0.5 shrink-0 sm:mt-1"
        >
          <Check size={20} className="text-brand-400 light:text-brand-600" />
          {t('wizard.save')}
        </Button>
      </div>
    </BottomSheet>
  );
});
