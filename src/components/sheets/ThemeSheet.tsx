import { memo } from 'react';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ThemeId } from '@/types';
import { THEMES } from '@/constants/themes';
import { BottomSheet } from '@/components/core/BottomSheet';

interface ThemeSheetProps {
  open: boolean;
  currentTheme: ThemeId;
  onSelect: (theme: ThemeId) => void;
  onClose: () => void;
  nested?: boolean;
}

export const ThemeSheet = memo(function ThemeSheet({
  open,
  currentTheme,
  onSelect,
  onClose,
  nested = false,
}: ThemeSheetProps) {
  const { t } = useTranslation();

  return (
    <BottomSheet open={open} onClose={onClose} title={t('theme.title')} nested={nested}>
      <div className="-mx-4 flex flex-col gap-3.5 overflow-y-auto px-4 pb-6 pt-1">
        <p className="text-sm leading-relaxed text-slate-300 light:text-slate-700">{t('theme.subtitle')}</p>

        <div className="grid grid-cols-2 gap-2.5">
          {THEMES.map((item) => {
            const active = item.id === currentTheme;
            const isLightSwatch = item.mode === 'light';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-pressed={active}
                className={`group flex flex-col overflow-hidden rounded-2xl border p-2 text-left transition-all active:scale-[0.98] ${
                  active
                    ? 'border-brand-400/80 bg-slate-900/75 ring-2 ring-brand-400/35 light:border-brand-700 light:bg-white light:shadow-md light:ring-brand-600/30'
                    : 'border-slate-700/60 bg-slate-900/45 hover:border-slate-500/80 hover:bg-slate-900/65 light:border-slate-400/50 light:bg-white light:shadow-sm light:hover:border-slate-500'
                }`}
              >
                <div
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(circle at 50% 0%, ${item.glow}, transparent 72%), linear-gradient(to bottom, ${item.bgFrom}, ${item.bgTo})`,
                  }}
                  className={`relative flex h-16 w-full items-center justify-center overflow-hidden rounded-xl border ${
                    isLightSwatch ? 'border-slate-900/20' : 'border-white/10'
                  }`}
                >
                  <span
                    style={{
                      borderColor: item.accent,
                      boxShadow: `0 0 14px ${item.glow}`,
                    }}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                      isLightSwatch ? 'bg-white' : 'bg-black/55'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: item.accent }}
                      className="h-2 w-2 rounded-full"
                    />
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 px-1">
                  <span className="truncate text-sm font-semibold text-white light:text-slate-950">
                    {t(item.labelKey)}
                  </span>
                  {active ? (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-brand-400 light:bg-brand-600 light:text-white">
                      <Check size={13} strokeWidth={2.8} />
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: item.accent }}
                      className="h-2.5 w-2.5 shrink-0 rounded-full opacity-85 transition-opacity group-hover:opacity-100"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </BottomSheet>
  );
});
