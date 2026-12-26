import { motion, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { cn } from '@/lib/format';
import { springSnappy } from '@/lib/motion';

/** RangeSlider: tactile single slider. Native input underneath keeps keyboard + screen-reader support. */
export function RangeSlider({ value, onChange, min, max, step = 1000, label, format }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number; label: string; format?: (n: number) => string }) {
  const id = useId();
  const [down, setDown] = useState(false);
  const pct = ((value - min) / (max - min)) * 100;
  const sp = useSpring(pct, { stiffness: 400, damping: 30 });
  useEffect(() => { sp.set(pct); }, [pct, sp]);
  const left = useTransform(sp, (v) => `${v}%`);
  const width = useTransform(sp, (v) => `${v}%`);
  return (
    <div className="relative h-11 w-full touch-none select-none">
      <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--surface-strong)]" />
      <motion.div className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent-grad" style={{ width }} />
      <motion.div className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_4px_16px_rgba(0,0,0,0.4)]" style={{ left }} animate={{ scale: down ? 1.25 : 1 }} transition={springSnappy} />
      <input id={id} type="range" aria-label={label} aria-valuetext={format?.(value)} min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)} onPointerCancel={() => setDown(false)} onBlur={() => setDown(false)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
    </div>
  );
}

/** DualRange: min/max price filter. */
export function DualRange({ min, max, lo, hi, step = 5000, onChange, label }: { min: number; max: number; lo: number; hi: number; step?: number; onChange: (lo: number, hi: number) => void; label: string }) {
  const a = ((lo - min) / (max - min)) * 100, b = ((hi - min) / (max - min)) * 100;
  return (
    <div className="dual-range relative h-8 w-full">
      <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[var(--surface-strong)]" />
      <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent-grad" style={{ left: `${a}%`, width: `${b - a}%` }} />
      <input type="range" aria-label={`${label} minimum`} min={min} max={max} step={step} value={lo} onChange={(e) => onChange(Math.min(Number(e.target.value), hi - step), hi)} />
      <input type="range" aria-label={`${label} maximum`} min={min} max={max} step={step} value={hi} onChange={(e) => onChange(lo, Math.max(Number(e.target.value), lo + step))} />
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, layoutId = 'tabs', className }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void; layoutId?: string; className?: string }) {
  return (
    <div role="tablist" className={cn('glass inline-flex rounded-full p-1', className)}>
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cn('relative min-h-[36px] rounded-full px-4 text-[14px] font-medium transition-colors duration-200', value === t.id ? 'text-fg' : 'text-fg3 hover:text-fg2')}>
          {value === t.id && <motion.span layoutId={layoutId} transition={springSnappy} className="absolute inset-0 rounded-full bg-[var(--surface-strong)] shadow-[var(--glass-hl)] ring-1 ring-[var(--border)]" />}
          <span className="relative">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="relative inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
      <span aria-describedby={open ? id : undefined}>{children}</span>
      <AnimatePresence>
        {open && (
          <motion.span id={id} role="tooltip" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.15 }}
            className="glass pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[12px] text-fg" style={{ background: 'var(--bg-elevated)' }}>
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
