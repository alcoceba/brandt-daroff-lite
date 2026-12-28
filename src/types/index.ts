export type Language =
  | 'en'
  | 'ca'
  | 'es'
  | 'eu'
  | 'gl'
  | 'fr'
  | 'de'
  | 'pt'
  | 'it'
  | 'nl'
  | 'pl'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'hi';

export type ThemeMode = 'dark' | 'light';

export type ThemeId = 'indigo' | 'emerald' | 'ocean' | 'amber' | 'purple' | 'neutral' | 'light' | 'sand';

export type PositionKind = 'sitting' | 'lying-right' | 'rest' | 'lying-left' | 'long-rest';

export type DurationKind = 'transition' | 'positionDuration' | 'restBetweenPositions' | 'restBetweenCycles';

export interface TreatmentConfig {
  positionDuration: number;
  restBetweenPositions: number;
  restBetweenCycles: number;
  cyclesPerSession: number;
}

export interface Settings {
  sound: boolean;
  vibration: boolean;
}

export interface PositionDef {
  kind: PositionKind;
  labelKey: string;
  durationKind: DurationKind;
  canAdvanceEarly: boolean;
}

export interface PausedSession {
  cycleIndex: number;
  positionIndex: number;
  secondsRemaining: number;
  elapsedSeconds: number;
}

export type FeedbackRating = 'great' | 'good' | 'okay' | 'bad';

export type BrowserFamily = 'chrome-web' | 'firefox-web' | 'safari-web' | 'edge-web' | 'other-web';

export interface FeedbackState {
  openCount: number;
  submitted: boolean;
  dismissed: boolean;
  rating: FeedbackRating | null;
}

export type Route = 'wizard' | 'home' | 'cycle' | 'privacy';
