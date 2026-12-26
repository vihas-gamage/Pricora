import { motion, useInView } from 'framer-motion';
import { Award, Building2, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { useRef } from 'react';
import type { Retailer, VerificationTier } from '@/types';
import { computeTrustScore, tierMeta } from '@/lib/trust';
import { cn } from '@/lib/format';
import { Drawer } from './Overlays';
import { easeApple, easeOutExpo } from '@/lib/motion';

/** Animated circular Trust Score ring (0–100). */
export function TrustRing({ score, size = 44, stroke = 3.5, className }: { score: number; size?: number; stroke?: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const color = score >= 90 ? 'var(--success)' : score >= 82 ? 'var(--info)' : 'var(--warning)';
  const offset = circ * (1 - score / 100);
  return (
    <span className={cn('relative inline-grid shrink-0 place-items-center', className)} style={{ width: size, height: size }} title={`Pricora Trust Score: ${score}/100`}>
      <svg ref={ref} width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: inView ? offset : circ }}
          transition={{ duration: 1.2, ease: easeOutExpo }}
        />
      </svg>
      <span className="tnum absolute text-[12px] font-semibold leading-none">{score}</span>
    </span>
  );
}

/** Verification badge tier chip — strictly honours "Listed retailer" unless signed agreement / verified. */
export function SellerTierBadge({ tier, hasSignedAgreement, isMarketplace, className }: { tier: VerificationTier; hasSignedAgreement?: boolean; isMarketplace?: boolean; className?: string }) {
  if (isMarketplace) {
    return (
      <span className={cn('inline-flex items-center gap-1 rounded-full border border-warning/35 bg-warning/10 px-2.5 py-1 text-[12px] font-medium text-warning whitespace-nowrap', className)}>
        <ShieldAlert size={12} strokeWidth={1.5} /> Marketplace
      </span>
    );
  }
  const m = tierMeta[tier];
  const Icon = tier === 'authorised' ? Award : tier === 'verified' ? CheckCircle2 : Building2;
  const tone =
    tier === 'authorised'
      ? 'border-info/35 bg-info/10 text-info'
      : tier === 'verified'
        ? 'border-success/35 bg-success/10 text-success'
        : 'border-line bg-surface text-fg2';
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-medium whitespace-nowrap', tone, className)} title={m.description}>
      <Icon size={12} strokeWidth={1.5} />
      {hasSignedAgreement ? 'Official partner' : m.label}
    </span>
  );
}

/** Transparent "How we score" drawer showing the exact 7-factor Trust Score formula. */
export function TrustFormulaDrawer({ open, onClose, retailer }: { open: boolean; onClose: () => void; retailer?: Retailer }) {
  const result = retailer ? computeTrustScore(retailer.trustInputs) : null;
  return (
    <Drawer open={open} onClose={onClose} title="How Pricora scores sellers">
      <p className="text-[15px] text-fg2">
        Pricora Trust Scores (0–100) are computed transparently from observable accuracy and reliability signals. Scores are never hand-picked or sold, and paid placements never influence a seller’s score.
      </p>
      {retailer && result && (
        <div className="glass mt-5 flex items-center gap-4 rounded-2xl p-4">
          <TrustRing score={result.score} size={56} stroke={4.5} />
          <div>
            <p className="text-[17px] font-semibold">{retailer.name}</p>
            <p className="text-[13px] text-fg3">Computed score · {result.score} / 100</p>
          </div>
        </div>
      )}
      <ul className="mt-6 space-y-4">
        {(result?.factors ?? computeTrustScore({ priceAccuracy: 90, stockAccuracy: 90, listingFreshness: 90, warrantyClarity: 90, deliveryReliability: 90, verifiedBranch: true, userReportsPenalty: 0 }).factors).map((f) => (
          <li key={f.key} className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-2 text-[14px]">
              <span className="font-medium">{f.label}</span>
              <span className="tnum text-fg2">{retailer ? `${f.score}/100 · ` : ''}{f.weight}</span>
            </div>
            {retailer && (
              <div className="mt-2 h-1.5 rounded-full bg-[var(--surface-strong)]">
                <motion.div className="bg-accent-grad h-full origin-left rounded-full" initial={{ scaleX: 0 }} animate={{ scaleX: f.score / 100 }} transition={{ duration: 0.8, ease: easeApple }} style={{ width: '100%' }} />
              </div>
            )}
            <p className="mt-2 text-[13px] text-fg3">{f.note}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex items-start gap-2 text-[12px] text-fg3">
        <Info size={14} strokeWidth={1.5} className="mt-0.5 shrink-0" />
        Demo values illustrate how the live scoring engine operates once automated feed verification is connected.
      </p>
    </Drawer>
  );
}
