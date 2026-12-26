import { motion } from 'framer-motion';
import { BadgeCheck, Check, RefreshCcw, ShieldCheck, ShieldOff, X } from 'lucide-react';
import type { Condition, Verdict, WarrantyType } from '@/types';
import { verdictMeta } from '@/lib/deal';
import { cn } from '@/lib/format';

const pill = 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-medium leading-none whitespace-nowrap';

export function DealBadge({ verdict, pulse = false, className }: { verdict: Verdict; pulse?: boolean; className?: string }) {
  const m = verdictMeta[verdict];
  return (
    <span className={cn(pill, className)} style={{ color: m.color, borderColor: `color-mix(in srgb, ${m.color} 35%, transparent)`, background: `color-mix(in srgb, ${m.color} 12%, transparent)` }}>
      <span className="relative inline-flex h-2 w-2">
        {pulse && verdict === 'excellent' && <span className="absolute inset-0 rounded-full animate-pulse-ring" style={{ background: m.color }} />}
        <span className="relative h-2 w-2 rounded-full" style={{ background: m.color }} />
      </span>
      {m.label}
    </span>
  );
}

export function StockPill({ inStock }: { inStock: boolean }) {
  return (
    <span className={cn(pill, inStock ? 'border-success/30 bg-success/10 text-success' : 'border-line bg-surface text-fg3')}>
      {inStock ? <Check size={13} strokeWidth={1.5} /> : <X size={13} strokeWidth={1.5} />}
      {inStock ? 'In stock' : 'Out of stock'}
    </span>
  );
}

export function ConditionPill({ condition }: { condition: Condition }) {
  return (
    <span className={cn(pill, condition === 'new' ? 'border-line bg-surface text-fg2' : 'border-warning/35 bg-warning/10 text-warning')}>
      {condition === 'refurbished' && <RefreshCcw size={13} strokeWidth={1.5} />}
      {condition === 'new' ? 'Brand new' : 'Refurbished'}
    </span>
  );
}

export function WarrantyChip({ type, months }: { type: WarrantyType; months: number }) {
  if (type === 'none') return <span className={cn(pill, 'border-line bg-surface text-fg3')}><ShieldOff size={13} strokeWidth={1.5} />No warranty</span>;
  const official = type === 'official';
  return (
    <span className={cn(pill, official ? 'border-info/35 bg-info/10 text-info' : 'border-line bg-surface text-fg2')}>
      {official ? <BadgeCheck size={13} strokeWidth={1.5} /> : <ShieldCheck size={13} strokeWidth={1.5} />}
      {official ? 'Official' : 'Seller'} · {months} mo
    </span>
  );
}

export function BestPriceBadge() {
  return (
    <motion.span initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} className={cn(pill, 'border-success/40 bg-success/15 text-success')}>
      <Check size={13} strokeWidth={1.5} /> Best price
    </motion.span>
  );
}

export function IllustrativeLabel({ className }: { className?: string }) {
  return <span className={cn('text-[12px] tracking-wide text-fg3', className)}>Demo data · Source-verified listings</span>;
}
