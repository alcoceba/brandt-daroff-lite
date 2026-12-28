import { memo, type ReactNode } from 'react';
import { BackButton } from './BackButton';

export interface ScreenHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  onBack?: () => void;
  rightAction?: ReactNode;
  className?: string;
  titleClassName?: string;
}

export const ScreenHeader = memo(function ScreenHeader({
  title,
  subtitle,
  onBack,
  rightAction,
  className = '',
  titleClassName = 'text-xl font-bold text-white light:text-slate-900',
}: ScreenHeaderProps) {
  return (
    <header className={`flex items-center gap-3 ${className}`}>
      {onBack && <BackButton onBack={onBack} />}
      <div className={rightAction ? 'min-w-0' : 'min-w-0 flex-1'}>
        <h1 className={titleClassName}>{title}</h1>
        {subtitle && <p className="text-xs text-slate-400 light:text-slate-600">{subtitle}</p>}
      </div>
      {rightAction}
    </header>
  );
});
