import { motion, useInView } from 'framer-motion';
import { useId, useRef } from 'react';
import { easeOutExpo } from '@/lib/motion';

export function Sparkline({ data, width = 96, height = 32, color = 'var(--accent-b)', className }: { data: number[]; width?: number; height?: number; color?: string; className?: string }) {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  if (data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * width, height - 3 - ((v - min) / span) * (height - 6)] as const);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const down = data[data.length - 1] <= data[0];
  const stroke = down ? 'var(--success)' : color;
  return (
    <svg ref={ref} width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={stroke} stopOpacity=".28" /><stop offset="1" stopColor={stroke} stopOpacity="0" /></linearGradient>
      </defs>
      <motion.path d={`${d} L${width} ${height} L0 ${height}Z`} fill={`url(#${id})`} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ duration: 0.9, delay: 0.5 }} />
      <motion.path d={d} fill="none" stroke={stroke} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 } as never} animate={{ pathLength: inView ? 1 : 0 } as never} transition={{ duration: 1.1, ease: easeOutExpo }} />
    </svg>
  );
}
