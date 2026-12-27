import type { Language } from '@/types';

export interface LanguageOption {
  code: Language;
  label: string;
  searchTerms: string;
}

export const LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', label: 'English', searchTerms: 'english ingles anglès' },
  { code: 'ca', label: 'Català', searchTerms: 'catalan catala' },
  { code: 'es', label: 'Castellano', searchTerms: 'spanish espanol español castellano' },
  { code: 'eu', label: 'Euskara', searchTerms: 'basque vasco euskera euskara' },
  { code: 'gl', label: 'Galego', searchTerms: 'galician gallego galego' },
  { code: 'fr', label: 'Français', searchTerms: 'french frances francès francais' },
  { code: 'de', label: 'Deutsch', searchTerms: 'german aleman alemany deutsch' },
  { code: 'pt', label: 'Português', searchTerms: 'portuguese portugues português' },
  { code: 'it', label: 'Italiano', searchTerms: 'italian italiano italia' },
  { code: 'nl', label: 'Nederlands', searchTerms: 'dutch holandes neerlandes nederlands' },
  { code: 'pl', label: 'Polski', searchTerms: 'polish polaco polones polski' },
  { code: 'zh', label: '中文', searchTerms: 'chinese mandarin chino xines zhongwen' },
  { code: 'ja', label: '日本語', searchTerms: 'japanese japones japonez nihongo' },
  { code: 'ko', label: '한국어', searchTerms: 'korean coreano corea hangul' },
  { code: 'hi', label: 'हिन्दी', searchTerms: 'hindi indian' },
] as const;

export const DEFAULT_LANGUAGE: Language = 'en';
