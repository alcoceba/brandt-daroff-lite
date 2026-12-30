import { useState } from 'react';
import type { TreatmentConfig } from '@/types';
import { DEFAULT_CONFIG } from '@/constants/treatment';
import { useTreatmentStore } from '@/store/useTreatmentStore';

export type PhaseKey = 'positionDuration' | 'restBetweenPositions' | 'restBetweenCycles';

export function useReconfigureDraft(active: boolean) {
  const storedConfig = useTreatmentStore((s) => s.config);
  const setConfig = useTreatmentStore((s) => s.setConfig);
  const [values, setValues] = useState<TreatmentConfig>(storedConfig);
  const [selectedPhase, setSelectedPhase] = useState<PhaseKey>('positionDuration');
  const [prevActive, setPrevActive] = useState(active);

  if (prevActive !== active) {
    setPrevActive(active);
    if (active) {
      setValues(storedConfig);
      setSelectedPhase('positionDuration');
    }
  }

  const isDefault =
    values.cyclesPerSession === DEFAULT_CONFIG.cyclesPerSession &&
    values.positionDuration === DEFAULT_CONFIG.positionDuration &&
    values.restBetweenPositions === DEFAULT_CONFIG.restBetweenPositions &&
    values.restBetweenCycles === DEFAULT_CONFIG.restBetweenCycles;

  const update = (key: keyof TreatmentConfig, next: number) => {
    setValues((prev) => ({ ...prev, [key]: next }));
  };

  const restoreDefaults = () => {
    setValues(DEFAULT_CONFIG);
  };

  const save = () => {
    setConfig(values);
  };

  return {
    values,
    selectedPhase,
    setSelectedPhase,
    isDefault,
    update,
    restoreDefaults,
    save,
  };
}
