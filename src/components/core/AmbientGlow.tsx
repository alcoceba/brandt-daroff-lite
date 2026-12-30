import { memo } from 'react';

interface AmbientGlowProps {
  paused?: boolean;
}

export const AmbientGlow = memo(function AmbientGlow(_props: AmbientGlowProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div
        style={{
          background:
            'radial-gradient(ellipse 85% 48% at 50% 0%, var(--vt-top-glow-1), var(--vt-top-glow-2) 48%, transparent 78%)',
        }}
        className="mx-auto h-full w-full max-w-[480px]"
      />
    </div>
  );
});
