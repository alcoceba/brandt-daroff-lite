import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  FeedbackRating,
  FeedbackState,
  Language,
  PausedSession,
  Settings,
  TreatmentConfig,
} from '@/types';
import { DEFAULT_CONFIG, DEFAULT_SETTINGS } from '@/constants/treatment';
import { treatmentStorage } from '@/storage/treatmentStorage';

export const DEFAULT_FEEDBACK: FeedbackState = {
  openCount: 0,
  submitted: false,
  dismissed: false,
  rating: null,
};

interface TreatmentState {
  language: Language;
  config: TreatmentConfig;
  settings: Settings;
  onboardingComplete: boolean;
  feedback: FeedbackState;
  pausedSession: PausedSession | null;
  setLanguage: (language: Language) => void;
  setConfig: (patch: Partial<TreatmentConfig>) => void;
  completeOnboarding: () => void;
  fullReset: () => void;
  toggleSound: () => void;
  toggleVibration: () => void;
  incrementFeedbackOpenCount: () => FeedbackState;
  saveFeedbackVote: (rating: FeedbackRating) => void;
  dismissFeedbackPrompt: () => void;
  savePausedSession: (session: PausedSession) => void;
  clearPausedSession: () => void;
}

export const useTreatmentStore = create<TreatmentState>()(
  persist(
    (set, get) => ({
      language: 'en',
      config: DEFAULT_CONFIG,
      settings: DEFAULT_SETTINGS,
      onboardingComplete: false,
      feedback: DEFAULT_FEEDBACK,
      pausedSession: null,
      setLanguage: (language) => set({ language }),
      setConfig: (patch) =>
        set((state) => ({
          config: { ...state.config, ...patch },
          pausedSession: null,
        })),
      completeOnboarding: () => set({ onboardingComplete: true }),
      fullReset: () =>
        set({
          language: 'en',
          config: DEFAULT_CONFIG,
          settings: DEFAULT_SETTINGS,
          onboardingComplete: false,
          feedback: DEFAULT_FEEDBACK,
          pausedSession: null,
        }),
      toggleSound: () =>
        set((state) => ({ settings: { ...state.settings, sound: !state.settings.sound } })),
      toggleVibration: () =>
        set((state) => ({ settings: { ...state.settings, vibration: !state.settings.vibration } })),
      incrementFeedbackOpenCount: () => {
        const next: FeedbackState = {
          ...get().feedback,
          openCount: get().feedback.openCount + 1,
        };
        set({ feedback: next });
        return next;
      },
      saveFeedbackVote: (rating) =>
        set((state) => ({
          feedback: {
            ...state.feedback,
            submitted: true,
            dismissed: false,
            rating,
          },
        })),
      dismissFeedbackPrompt: () =>
        set((state) => ({
          feedback: {
            ...state.feedback,
            dismissed: true,
          },
        })),
      savePausedSession: (pausedSession) => set({ pausedSession }),
      clearPausedSession: () => set({ pausedSession: null }),
    }),
    {
      name: 'brandt-daroff-lite-store',
      version: 1,
      storage: createJSONStorage(() => treatmentStorage),
      partialize: (state) => ({
        language: state.language,
        config: state.config,
        settings: state.settings,
        onboardingComplete: state.onboardingComplete,
        feedback: state.feedback,
      }),
    },
  ),
);
