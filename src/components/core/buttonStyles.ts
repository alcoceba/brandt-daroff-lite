export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'solid-success'
  | 'solid-warning'
  | 'solid-danger';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'btn-rim-gyr font-bold text-white',
  secondary: 'btn-rim-slate font-semibold text-slate-200 hover:text-white',
  success: 'btn-rim-green font-bold text-emerald-100 hover:text-white',
  warning: 'btn-rim-amber font-bold text-amber-100 hover:text-white',
  danger: 'btn-rim-red font-semibold text-red-200 hover:text-white',
  'solid-success': 'btn-solid-green font-bold text-white',
  'solid-warning': 'btn-solid-amber font-bold text-slate-950',
  'solid-danger': 'btn-solid-red font-bold text-white',
};

export const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] rounded-full px-4 text-xs sm:text-sm',
  md: 'min-h-touch rounded-full px-5 text-base',
  lg: 'min-h-touch rounded-full px-6 text-lg',
  icon: 'min-h-touch min-w-touch rounded-full p-0',
};

export function getButtonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}) {
  return `inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${
    SIZE_CLASSES[size]
  } ${VARIANT_CLASSES[variant]} ${fullWidth ? 'w-full' : ''} ${className}`;
}
