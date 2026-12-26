import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

export const BACKDROP_ELEMENT_ID = 'app-backdrop-root';

export function BackdropPortal({ children }: { children: ReactNode }) {
  const target =
    typeof document !== 'undefined' ? document.getElementById(BACKDROP_ELEMENT_ID) : null;

  if (target) {
    return createPortal(children, target);
  }

  return <>{children}</>;
}
