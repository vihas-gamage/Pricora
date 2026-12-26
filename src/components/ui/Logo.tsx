import { useId } from 'react';

export function LogoMark({ size = 28 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="64" x2="64" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C5CFF" /><stop offset="1" stopColor="#2DD4FF" />
        </linearGradient>
      </defs>
      <path d="M14 52V32l11-9 11 7 9-11" stroke={`url(#${id})`} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="42" cy="40" r="10" stroke={`url(#${id})`} strokeWidth="5.5" />
    </svg>
  );
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="text-[1.35rem] font-semibold tracking-[-0.045em]">Pricora</span>
    </span>
  );
}
