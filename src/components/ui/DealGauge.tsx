import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import type { Verdict } from '@/types';
import { verdictMeta } from '@/lib/deal';
import { easeOutExpo } from '@/lib/motion';

/** Today vs typical price gauge. Sweeps in and lands on the deal verdict. */
export function DealGauge({ current, typical, verdict }: { current: number; typical: number; verdict: Verdict }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  const pct = Math.max(0, Math.min(1, 0.5 + ((typical - current) / typical) / 0.16)); // 0 = pricey, 1 = great
  const angle = -90 + pct * 180;
  const m = verdictMeta[verdict];
  const arc = 'M 20 110 A 90 90 0 0 1 200 110';
  return (
    <svg ref={ref} viewBox="0 0 220 130" className="w-full max-w-[300px]" role="img" aria-label={`Today versus typical price: ${m.label}`}>
      <defs>
        <linearGradient id="gaugeG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="var(--warning)" /><stop offset=".5" stopColor="var(--info)" /><stop offset="1" stopColor="var(--success)" /></linearGradient>
      </defs>
      <path d={arc} fill="none" stroke="var(--border)" strokeWidth="14" strokeLinecap="round" />
      <motion.path d={arc} fill="none" stroke="url(#gaugeG)" strokeWidth="14" strokeLinecap="round" initial={{ pathLength: 0 } as never} animate={{ pathLength: inView ? pct : 0 } as never} transition={{ duration: 1.4, ease: easeOutExpo, delay: 0.2 }} />
      <motion.g style={{ originX: '110px', originY: '110px' }} initial={{ rotate: -90 }} animate={{ rotate: inView ? angle : -90 }} transition={{ duration: 1.4, ease: easeOutExpo, delay: 0.2 }}>
        <line x1="110" y1="110" x2="110" y2="36" stroke="var(--text)" strokeWidth="3" strokeLinecap="round" />
      </motion.g>
      <circle cx="110" cy="110" r="7" fill="var(--text)" />
      <text x="14" y="128" fill="var(--text-tertiary)" fontSize="10">Above typical</text>
      <text x="206" y="128" textAnchor="end" fill="var(--text-tertiary)" fontSize="10">Below typical</text>
    </svg>
  );
}
