import { memo } from 'react';

interface AmbientGlowProps {
  paused?: boolean;
}

export const AmbientGlow = memo(function AmbientGlow({ paused = false }: AmbientGlowProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div className="relative mx-auto h-full w-full max-w-[480px]">
        <div
          style={{
            background:
              'linear-gradient(to right, var(--aurora-bar-from), var(--aurora-bar-via), var(--aurora-bar-to))',
          }}
          className={`absolute left-1/2 -top-28 h-64 w-[110%] -translate-x-1/2 rounded-full blur-[100px] ${
            paused ? '' : 'animate-aurora-breathe'
          }`}
        />
        <div
          style={{ backgroundColor: 'var(--aurora-orb-1)' }}
          className={`absolute left-[24%] top-[6%] h-[20rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px] transition-colors duration-500 ${
            paused ? '' : 'animate-aurora-1'
          }`}
        />
        <div
          style={{ backgroundColor: 'var(--aurora-orb-2)' }}
          className={`absolute left-[54%] top-[3%] h-[18rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[105px] transition-colors duration-500 ${
            paused ? '' : 'animate-aurora-2'
          }`}
        />
        <div
          style={{ backgroundColor: 'var(--aurora-orb-3)' }}
          className={`absolute left-[78%] top-[10%] h-[20rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[115px] transition-colors duration-500 ${
            paused ? '' : 'animate-aurora-3'
          }`}
        />
      </div>
    </div>
  );
});
