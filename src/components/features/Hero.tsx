import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Check } from 'lucide-react';
import { useRef, useState } from 'react';
import { AmbientGlow } from '@/components/ui/Glass';
import { SplitText } from '@/components/ui/Reveal';
import { SearchBar } from '@/components/features/SearchBar';
import { BestPriceBadge } from '@/components/ui/Pills';
import { ProductImage } from '@/components/ui/ProductImage';
import { TrustRing } from '@/components/ui/TrustRing';
import { products } from '@/data/seed';
import { brandConfig } from '@/config/brand.config';
import { formatLkr } from '@/lib/format';
import { springSoft } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/utils';
import { isFirstVisit } from '@/components/ui/Preloader';

const heroProduct = products[0]; // Apple iPhone 18 Pro Max 256GB

const stores = [
  { id: 'onei', name: 'ONEi', logo: '1i', score: 89, price: 549500, tag: 'Seller · 12 mo · Listed retailer', from: { x: 260, y: -140, r: 14 } },
  { id: 'abans', name: 'Abans', logo: 'AB', score: 93, price: 579000, tag: 'Official · 12 mo · Listed retailer', from: { x: -280, y: 120, r: -12 } },
  { id: 'luxuryx', name: 'LuxuryX', logo: 'LX', score: 90, price: 538000, tag: 'Official · 12 mo · Listed retailer', from: { x: -240, y: -160, r: -10 } },
  { id: 'future-world', name: 'Future World Lanka', logo: 'FW', score: 95, price: 569000, tag: 'Official · 12 mo · Listed retailer', from: { x: 290, y: 150, r: 10 } },
];

function StoreCard({ s, p, best, reduce }: { s: (typeof stores)[number]; p: MotionValue<number>; best: boolean; reduce: boolean }) {
  const x = useTransform(p, [0.18, 0.55], [s.from.x, 0]);
  const y = useTransform(p, [0.18, 0.55], [s.from.y, 0]);
  const rot = useTransform(p, [0.18, 0.55], [s.from.r, 0]);
  const z = useTransform(p, [0.18, 0.55], [-300, 0]);
  const o = useTransform(p, [0.15, 0.4], [0, 1]);
  return (
    <motion.li layout transition={springSoft} style={{ perspective: 900 }}>
      <motion.div
        style={reduce ? undefined : { x, y, rotate: rot, z, opacity: o }}
        className={`glass flex items-center justify-between gap-3 rounded-[22px] px-5 py-4 transition-[box-shadow,border-color] duration-700 ${best ? 'border-success/60' : ''}`}
        animate={best ? { boxShadow: '0 0 0 1px rgba(48,209,88,0.6), 0 0 60px -6px rgba(48,209,88,0.55)' } : { boxShadow: 'var(--glass-hl), var(--shadow)' }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--bg-elevated)] text-[14px] font-semibold ring-1 ring-[var(--border)]">{s.logo}</span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium">{s.name}</p>
            <p className="text-[12px] text-fg3">{s.tag}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <TrustRing score={s.score} size={34} stroke={3} className="hidden sm:inline-grid" />
          <div className="flex flex-col items-end gap-1">
            {best && <BestPriceBadge />}
            <p className={`price text-[18px] ${best ? 'text-success' : ''}`}>{formatLkr(s.price)}</p>
          </div>
        </div>
      </motion.div>
    </motion.li>
  );
}

/** Signature moment A: pinned cinematic hero showcasing iPhone 18 Pro Max & real Sri Lankan sellers. */
export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [sorted, setSorted] = useState(false);
  const [headHidden, setHeadHidden] = useState(false);
  useMotionValueEvent(p, 'change', (v) => {
    setSorted(v > 0.68);
    setHeadHidden(v > 0.24);
  });
  const baseDelay = isFirstVisit ? 1.1 : 0.05;
  const headY = useTransform(p, [0, 0.25], [0, -90]);
  const headO = useTransform(p, [0, 0.22], [1, 0.0]);
  const stageO = useTransform(p, [0.1, 0.3], [0, 1]);
  const deviceY = useTransform(p, [0.1, 0.6], [80, 0]);
  const deviceS = useTransform(p, [0.1, 0.6], [0.85, 1]);
  const deviceRY = useTransform(p, [0.1, 0.7], [-20, 0]);
  const list = reduce || sorted ? [...stores].sort((a, b) => a.price - b.price) : stores;
  const bestId = 'luxuryx';
  const showBest = reduce || sorted;

  return (
    <section ref={ref} className="relative" style={{ height: reduce ? 'auto' : '320vh' }} aria-label={`${brandConfig.name} introduction`}>
      <div className={reduce ? 'relative pb-24' : 'sticky top-0 h-screen overflow-hidden'}>
        <AmbientGlow />
        <div className="wrap relative flex h-full flex-col items-center justify-center pt-20 text-center">
          <motion.div style={reduce ? undefined : { y: headY, opacity: headO }} className={`flex w-full flex-col items-center ${!reduce && headHidden ? 'pointer-events-none' : ''}`}>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: baseDelay }} className="eyebrow mb-6">
              Price intelligence for {brandConfig.country} electronics
            </motion.p>
            <h1 className="h-hero max-w-5xl" aria-label={brandConfig.tagline}>
              <SplitText as="p" text="One search." className="block" immediate delay={baseDelay + 0.1} />
              <SplitText as="p" text="Every store." className="block" immediate delay={baseDelay + 0.35} />
              <SplitText as="p" text="The best deal." className="block" immediate delay={baseDelay + 0.6} gradientFrom={0} />
            </h1>
            <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: baseDelay + 0.95 }} className="mt-12 w-full max-w-3xl">
              <SearchBar large />
              <p className="mt-4 text-[13px] text-fg3">Press <kbd className="rounded border border-line px-1.5">/</kbd> anywhere · Try “iPhone 18 Pro Max” · {brandConfig.legal.demoWatermark}</p>
            </motion.div>
          </motion.div>

          {/* Stage: real model card + Sri Lankan seller offers assemble & sort on scroll */}
          <motion.div style={reduce ? undefined : { opacity: stageO }} className={reduce ? 'mt-20 grid w-full max-w-5xl items-center gap-10 md:grid-cols-2' : 'pointer-events-none absolute inset-x-0 top-0 flex h-full items-center'}>
            <div className={reduce ? 'contents' : 'wrap mx-auto grid w-full items-center gap-6 pt-16 md:grid-cols-[1fr_1.15fr] md:gap-12'}>
              <motion.div style={reduce ? undefined : { y: deviceY, scale: deviceS, rotateY: deviceRY }} className="mx-auto w-full max-w-[280px] md:max-w-[360px]">
                <div className="glass aspect-[4/5] w-full overflow-hidden rounded-[32px] bg-[var(--bg-elevated)]">
                  <ProductImage product={heroProduct} />
                </div>
                <div className="mt-3 text-center">
                  <p className="text-[20px] font-semibold tracking-[-0.02em] md:text-[24px]">{heroProduct.brand} {heroProduct.name}</p>
                  <p className="text-[14px] text-fg2">{heroProduct.storage} · {heroProduct.color}</p>
                </div>
              </motion.div>
              <div className="text-left">
                <p className="eyebrow mb-3 hidden md:block">4 listed Sri Lankan sellers compared</p>
                <ul className="space-y-2.5 md:space-y-3">
                  {list.map((s) => <StoreCard key={s.id} s={s} p={p} best={showBest && s.id === bestId} reduce={reduce} />)}
                </ul>
                <motion.p animate={{ opacity: showBest ? 1 : 0 }} className="mt-4 flex items-center gap-2 text-[14px] text-success">
                  <Check size={16} strokeWidth={1.5} />You save {formatLkr(41000)} against the highest listed price
                </motion.p>
                <p className="mt-2 text-[12px] text-fg3">Demo data. Listed retailers are not official partners unless stated.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
