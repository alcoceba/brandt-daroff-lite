import { memo } from 'react';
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
import { getEstimatedSessionSeconds } from '@/constants/positions';
import { formatCompactDuration } from '@/utils/format';
import { useReconfigureDraft, type PhaseKey } from '@/hooks/useReconfigureDraft';
import { BottomSheet } from '@/components/core/BottomSheet';
import { Button } from '@/components/core/Button';

interface ReconfigureSheetProps {
  open: boolean;
  onClose: () => void;
  nested?: boolean;
}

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
      'border-brand-500/35 bg-slate-900/60 light:border-brand-700/40 light:bg-white',
    presetActiveClass:
      'border-brand-500 bg-brand-600 text-white light:border-brand-700 light:bg-brand-700 light:text-white',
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
      'border-amber-400/35 bg-slate-900/60 light:border-amber-700/40 light:bg-white',
    presetActiveClass:
      'border-amber-500 bg-amber-500 text-slate-950 light:border-amber-700 light:bg-amber-600 light:text-white',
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
      'border-rose-400/35 bg-slate-900/60 light:border-rose-700/40 light:bg-white',
    presetActiveClass:
      'border-rose-500 bg-rose-600 text-white light:border-rose-700 light:bg-rose-600 light:text-white',
  },
};

const CYCLES_MIN = 1;
const CYCLES_MAX = 10;

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

export const RestoreDefaultsButton = memo(function RestoreDefaultsButton({
  disabled,
  onClick,
}: {
  disabled: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={t('wizard.defaults')}
      title={t('wizard.defaults')}
      className="btn-rim-slate flex h-11 w-11 items-center justify-center rounded-full text-slate-200 transition-all hover:text-white light:text-slate-600 light:hover:text-slate-950 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <RotateCcw size={16} />
    </button>
  );
});

export const ReconfigureSheetBody = memo(function ReconfigureSheetBody({
  values,
  selectedPhase,
  onSelectPhase,
  onUpdate,
  onSave,
}: {
  values: TreatmentConfig;
  selectedPhase: PhaseKey;
  onSelectPhase: (phase: PhaseKey) => void;
  onUpdate: (key: keyof TreatmentConfig, next: number) => void;
  onSave: () => void;
}) {
  const { t } = useTranslation();
  const activeSpec = PHASE_SPECS[selectedPhase];
  const activeValue = values[selectedPhase];
  const estimatedSeconds = getEstimatedSessionSeconds(values);

  const phaseTiles = [
    {
      id: 'pos-right',
      phaseKey: 'positionDuration' as PhaseKey,
      value: formatCompactDuration(values.positionDuration),
      label: t('home.stepRight'),
      icon: <ArrowRight size={16} className="text-brand-400 light:text-brand-700" strokeWidth={2.2} />,
      baseClass: 'border-slate-700/70 bg-slate-900/60 light:border-slate-300 light:bg-white',
      activeRing: 'ring-2 ring-brand-500 border-brand-500 light:ring-brand-700 light:border-brand-700',
      barClass: 'bg-brand-500 light:bg-brand-700',
      weight: Math.max(values.positionDuration, 10),
    },
    {
      id: 'short-rest',
      phaseKey: 'restBetweenPositions' as PhaseKey,
      value: formatCompactDuration(values.restBetweenPositions),
      label: t('home.stepRest'),
      icon: <Coffee size={16} className="text-amber-400 light:text-amber-700" strokeWidth={2} />,
      baseClass: 'border-slate-700/70 bg-slate-900/60 light:border-slate-300 light:bg-white',
      activeRing: 'ring-2 ring-amber-400 border-amber-400 light:ring-amber-600 light:border-amber-600',
      barClass: 'bg-amber-400 light:bg-amber-600',
      weight: Math.max(values.restBetweenPositions, 8),
    },
    {
      id: 'pos-left',
      phaseKey: 'positionDuration' as PhaseKey,
      value: formatCompactDuration(values.positionDuration),
      label: t('home.stepLeft'),
      icon: <ArrowLeft size={16} className="text-brand-400 light:text-brand-700" strokeWidth={2.2} />,
      baseClass: 'border-slate-700/70 bg-slate-900/60 light:border-slate-300 light:bg-white',
      activeRing: 'ring-2 ring-brand-500 border-brand-500 light:ring-brand-700 light:border-brand-700',
      barClass: 'bg-brand-500 light:bg-brand-700',
      weight: Math.max(values.positionDuration, 10),
    },
    {
      id: 'long-rest',
      phaseKey: 'restBetweenCycles' as PhaseKey,
      value: formatCompactDuration(values.restBetweenCycles),
      label: t('home.stepLongRest'),
      icon: <Coffee size={16} className="text-rose-400 light:text-rose-700" strokeWidth={2} />,
      baseClass: 'border-slate-700/70 bg-slate-900/60 light:border-slate-300 light:bg-white',
      activeRing: 'ring-2 ring-rose-400 border-rose-400 light:ring-rose-600 light:border-rose-600',
      barClass: 'bg-rose-400 light:bg-rose-600',
      weight: Math.min(Math.max(values.restBetweenCycles, 8), 240),
    },
  ];

  return (
    <div className="-mx-4 flex flex-col gap-3 overflow-y-auto px-4 pb-5 pt-1 sm:gap-3.5 sm:pb-6">
      <section aria-label={t('home.sequenceTitle')} className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span className="text-xs font-medium text-slate-400 light:text-slate-600">
            {t('wizard.tapPhaseToEdit')}
          </span>
          <span className="text-xs font-bold tabular-nums text-slate-200 light:text-slate-900">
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
                onClick={() => onSelectPhase(tile.phaseKey)}
                aria-pressed={isSelected}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2.5 text-center transition-all active:scale-[0.97] ${tile.baseClass} ${
                  isSelected ? tile.activeRing : 'opacity-80 hover:opacity-100 light:opacity-95'
                }`}
              >
                <span aria-hidden="true">{tile.icon}</span>
                <span className="text-sm font-bold leading-tight tabular-nums text-white light:text-slate-950">
                  {tile.value}
                </span>
                <span className="w-full truncate text-xs font-medium text-slate-300 light:text-slate-700">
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
                  isSelected ? 'opacity-100' : 'opacity-30 light:opacity-45'
                }`}
              />
            );
          })}
        </div>
      </section>

      <section
        aria-label={t(activeSpec.titleKey)}
        className={`flex flex-col items-center gap-3 rounded-2xl border p-3.5 text-center transition-colors duration-200 sm:gap-3.5 sm:p-4 ${activeSpec.stageClass}`}
      >
        <span className={`text-sm font-semibold ${activeSpec.badgeClass}`}>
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
              onUpdate(selectedPhase, clamp(activeValue - activeSpec.step, activeSpec.min, activeSpec.max))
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
              onUpdate(selectedPhase, clamp(activeValue + activeSpec.step, activeSpec.min, activeSpec.max))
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
                onClick={() => onUpdate(selectedPhase, preset)}
                aria-pressed={active}
                className={`flex min-h-[38px] items-center justify-center rounded-full border text-xs font-bold tabular-nums transition-all active:scale-95 ${
                  active
                    ? activeSpec.presetActiveClass
                    : 'border-slate-700/70 bg-slate-950/50 text-slate-300 hover:border-slate-500 hover:text-white light:border-slate-300 light:bg-slate-100 light:text-slate-900 light:hover:border-slate-400'
                }`}
              >
                {formatCompactDuration(preset)}
              </button>
            );
          })}
        </div>

        <p className="text-xs leading-relaxed text-slate-400 light:text-slate-600">{t(activeSpec.hintKey)}</p>
      </section>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-700/60 bg-slate-900/55 px-4 py-2 light:border-slate-300 light:bg-white">
        <div className="flex items-center gap-3">
          <Repeat size={18} className="shrink-0 text-slate-400 light:text-slate-600" />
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
              onUpdate('cyclesPerSession', clamp(values.cyclesPerSession - 1, CYCLES_MIN, CYCLES_MAX))
            }
            className="btn-rim-slate flex h-11 w-11 items-center justify-center rounded-full text-white transition-all light:text-slate-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus size={18} />
          </button>

          <span className="w-7 text-center text-lg font-extrabold tabular-nums text-white light:text-slate-900">
            {values.cyclesPerSession}
          </span>

          <button
            type="button"
            aria-label="increase cycles"
            disabled={values.cyclesPerSession >= CYCLES_MAX}
            onClick={() =>
              onUpdate('cyclesPerSession', clamp(values.cyclesPerSession + 1, CYCLES_MIN, CYCLES_MAX))
            }
            className="btn-rim-slate flex h-11 w-11 items-center justify-center rounded-full text-white transition-all light:text-slate-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={onSave}
        className="mt-0.5 shrink-0 sm:mt-1"
      >
        <Check size={20} />
        {t('wizard.save')}
      </Button>
    </div>
  );
});

export const ReconfigureSheet = memo(function ReconfigureSheet({
  open,
  onClose,
  nested = false,
}: ReconfigureSheetProps) {
  const { t } = useTranslation();
  const draft = useReconfigureDraft(open);

  const handleSave = () => {
    draft.save();
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t('home.reconfigure')}
      headerAction={
        <RestoreDefaultsButton disabled={draft.isDefault} onClick={draft.restoreDefaults} />
      }
      nested={nested}
    >
      <ReconfigureSheetBody
        values={draft.values}
        selectedPhase={draft.selectedPhase}
        onSelectPhase={draft.setSelectedPhase}
        onUpdate={draft.update}
        onSave={handleSave}
      />
    </BottomSheet>
  );
});
