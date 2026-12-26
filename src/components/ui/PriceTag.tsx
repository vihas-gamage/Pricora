import { animate, motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/format';
import { springSoft } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/utils';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function Digit({ d, reduce }: { d: number; reduce: boolean }) {
  return (
    <span className="relative inline-block h-[1.15em] w-[0.62em] overflow-hidden align-bottom" aria-hidden>
      <motion.span className="absolute left-0 top-0 flex flex-col" initial={{ y: reduce ? `${-d * 1.15}em` : '0em' }} animate={{ y: `${-d * 1.15}em` }} transition={reduce ? { duration: 0 } : springSoft}>
        {DIGITS.map((n) => <span key={n} className="block h-[1.15em] text-center leading-[1.15em]">{n}</span>)}
      </motion.span>
    </span>
  );
}

/** PriceTag: formatted LKR price whose digits roll like a mechanical odometer whenever the value changes. */
export function PriceTag({ value, className, prefix = 'Rs.\u00A0' }: { value: number; className?: string; prefix?: string }) {
  const reduce = useReducedMotion();
  const text = Math.round(value).toLocaleString('en-US');
  return (
    <span className={cn('price inline-flex items-end whitespace-nowrap', className)} aria-label={`${prefix}${text}`}>
      <span aria-hidden>{prefix}</span>
      {text.split('').map((ch, i, arr) => (/\d/.test(ch) ? <Digit key={arr.length - i} d={Number(ch)} reduce={reduce} /> : <span key={arr.length - i} aria-hidden className="w-[0.3em] text-center">{ch}</span>))}
    </span>
  );
}

/** CountUp: eases from 0 to `to` when it enters the viewport. */
export function CountUp({ to, format = (n: number) => Math.round(n).toLocaleString('en-US'), duration = 1.6, className }: { to: number; format?: (n: number) => string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setV(to); return; }
    const c = animate(0, to, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, to, duration, reduce]);
  return <span ref={ref} className={cn('tnum', className)}>{format(v)}</span>;
}
