import { memo, useEffect, useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Language } from '@/types';
import { LANGUAGES } from '@/constants/languages';
import { BottomSheet } from '@/components/core/BottomSheet';

interface LanguageSheetProps {
  open: boolean;
  currentLanguage: Language;
  onSelect: (code: Language) => void;
  onClose: () => void;
  nested?: boolean;
}

interface LanguageSheetBodyProps {
  currentLanguage: Language;
  onSelect: (code: Language) => void;
  onDone: () => void;
  resetKey?: boolean;
}

export const LanguageSheetBody = memo(function LanguageSheetBody({
  currentLanguage,
  onSelect,
  onDone,
  resetKey = true,
}: LanguageSheetBodyProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!resetKey) setQuery('');
  }, [resetKey]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.searchTerms.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <>
      <div className="relative mb-3 shrink-0">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('language.searchPlaceholder')}
          aria-label={t('language.searchPlaceholder')}
          className="w-full rounded-xl border border-slate-700/70 bg-slate-950/60 py-2.5 pl-10 pr-3.5 text-base text-white placeholder-slate-500 outline-none transition-colors focus:border-brand-500/70 light:border-slate-400/70 light:bg-white light:text-slate-950 light:placeholder-slate-500"
        />
      </div>

      <ul className="flex h-[45dvh] flex-col gap-1.5 overflow-y-auto pb-4">
        {filtered.length === 0 ? (
          <li className="py-6 text-center text-sm text-slate-400 light:text-slate-700">
            {t('language.noResults')}
          </li>
        ) : (
          filtered.map(({ code, label }) => {
            const active = code === currentLanguage;
            return (
              <li key={code}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(code);
                    onDone();
                  }}
                  aria-pressed={active}
                  className={`flex min-h-[48px] w-full items-center justify-between rounded-xl border px-3.5 text-sm font-semibold transition-all active:scale-[0.99] ${
                    active
                      ? 'border-brand-500/50 bg-brand-500/15 text-white light:border-brand-700 light:bg-brand-500/15 light:text-slate-950'
                      : 'border-transparent bg-slate-800/35 text-slate-200 hover:bg-slate-800/75 hover:text-white light:border-slate-300/80 light:bg-white light:text-slate-900 light:hover:border-slate-400'
                  }`}
                >
                  <span>{label}</span>
                  {active ? (
                    <Check size={17} className="text-brand-400 light:text-brand-700" />
                  ) : (
                    <span className="text-xs font-semibold uppercase text-slate-500 light:text-slate-600">
                      {code}
                    </span>
                  )}
                </button>
              </li>
            );
          })
        )}
      </ul>
    </>
  );
});

export const LanguageSheet = memo(function LanguageSheet({
  open,
  currentLanguage,
  onSelect,
  onClose,
  nested = false,
}: LanguageSheetProps) {
  const { t } = useTranslation();

  return (
    <BottomSheet open={open} onClose={onClose} title={t('language.title')} nested={nested}>
      <LanguageSheetBody
        currentLanguage={currentLanguage}
        onSelect={onSelect}
        onDone={onClose}
        resetKey={open}
      />
    </BottomSheet>
  );
});
