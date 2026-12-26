import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Search, Scale, ShieldCheck } from 'lucide-react';
import { useReducedMotion } from '@/hooks/utils';
import { getLenis } from '@/hooks/useSmoothScroll';
import { formatLkr } from '@/lib/format';
import { easeApple } from '@/lib/motion';
import { StockPill, WarrantyChip, DealBadge } from '@/components/ui/Pills';

const steps = [
  { icon: Search, title: 'Search once', body: 'Type a model like iPhone 18 Pro Max, a brand or a model code. Pricora checks every listed Sri Lankan seller for you.' },
  { icon: Scale, title: 'Compare honestly', body: 'Storage, model number, colour, condition and warranty are matched strictly. Unverified marketplace sellers are separated clearly.' },
  { icon: ShieldCheck, title: 'Decide with context', body: 'Inspect seller trust scores, 12-month price history and a 6-factor deal verdict. Then buy directly from the original store.' },
];

function Visual({ i }: { i: number }) {
  if (i === 0) return (
    <div className="space-y-3">
      <div className="glass flex h-14 items-center rounded-full px-5 text-[17px]">iPhone 18 Pro Max<span className="ml-0.5 inline-block h-5 w-px animate-pulse bg-fg" /></div>
      {['Apple iPhone 18 Pro Max · 256GB · A3409', 'Apple iPhone 18 Pro Max · 512GB · A3409', 'Apple iPhone 18 Pro · 256GB · A3405'].map((t, k) => (
        <motion.div key={t} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + k * 0.08 }} className="glass flex items-center justify-between rounded-2xl px-5 py-3.5 text-[15px]"><span>{t}</span><span className="text-fg3">Variant</span></motion.div>
      ))}
    </div>
  );
  if (i === 1) return (
    <div className="space-y-3">
      {[['LuxuryX', 538000, true], ['ONEi', 549500, false], ['Future World Lanka', 569000, false]].map(([n, p, best], k) => (
        <motion.div key={n as string} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.09 }} className={`glass rounded-2xl p-4 ${best ? 'ring-1 ring-success/50' : ''}`}>
          <div className="flex items-center justify-between"><span className="font-medium">{n as string}</span><span className={`price ${best ? 'text-success' : ''}`}>{formatLkr(p as number)}</span></div>
          <div className="mt-3 flex gap-2"><StockPill inStock /><WarrantyChip type="official" months={12} /></div>
        </motion.div>
      ))}
    </div>
  );
  return (
    <div className="glass rounded-[28px] p-6">
      <DealBadge verdict="excellent" pulse />
      <p className="mt-4 text-[22px] font-semibold tracking-[-0.02em]">7.4% below the 12-month typical price.</p>
      <div className="mt-6 space-y-3">
        {[['Price history', 88], ['Cross-retailer', 76], ['Warranty', 100], ['Seller trust score', 93]].map(([l, v], k) => (
          <div key={l as string}><div className="mb-1 flex justify-between text-[13px] text-fg2"><span>{l}</span><span className="tnum">{v}</span></div>
            <div className="h-1.5 rounded-full bg-[var(--surface-strong)]"><motion.div className="bg-accent-grad h-full origin-left rounded-full" initial={{ scaleX: 0 }} animate={{ scaleX: (v as number) / 100 }} transition={{ duration: 1, ease: easeApple, delay: 0.1 + k * 0.08 }} style={{ width: '100%' }} /></div></div>
        ))}
      </div>
    </div>
  );
}

/** Three scroll-pinned steps driven by GSAP ScrollTrigger (lazy loaded). */
export function HowItWorks() {
  const root = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce || !root.current) return;
    let ctx: { revert: () => void } | undefined;
    let offLenis: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (cancelled || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = getLenis();
      if (lenis) {
        const onScroll = () => ScrollTrigger.update();
        lenis.on('scroll', onScroll);
        offLenis = () => lenis.off('scroll', onScroll);
      }
      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: root.current, start: 'top top', end: '+=240%', pin: true, scrub: true,
          onUpdate: (self) => setActive(Math.min(2, Math.floor(self.progress * 3))),
        });
      }, root);
      ScrollTrigger.refresh();
    })();
    return () => { cancelled = true; offLenis?.(); ctx?.revert(); };
  }, [reduce]);

  return (
    <section id="how" aria-labelledby="how-h" className="relative">
      <div ref={root} className={reduce ? 'section-pad' : 'flex min-h-screen items-center'}>
        <div className="wrap grid w-full items-center gap-10 md:grid-cols-2 md:gap-20">
          <div>
            <p className="eyebrow mb-4">How it works</p>
            <h2 id="how-h" className="h-section mb-10">Three steps to the best deal.</h2>
            <ol className="space-y-3">
              {steps.map((s, i) => {
                const on = reduce || i === active;
                return (
                  <li key={s.title}>
                    <button onClick={() => setActive(i)} aria-current={on} className={`flex w-full items-start gap-4 rounded-3xl p-4 text-left transition-[background,opacity] duration-500 ease-apple ${on ? 'glass' : 'opacity-45'}`}>
                      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${on ? 'bg-accent-grad text-white' : 'bg-surface text-fg2'}`}><s.icon size={20} strokeWidth={1.5} /></span>
                      <span><span className="block text-[19px] font-semibold tracking-[-0.02em]">{i + 1}. {s.title}</span><span className="mt-1 block text-[15px] text-fg2">{s.body}</span></span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="relative min-h-[320px]">
            {reduce ? <div className="space-y-6">{[0, 1, 2].map((i) => <Visual key={i} i={i} />)}</div> : (
              <AnimatePresence mode="wait">
                <motion.div key={active} initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, ease: easeApple }}><Visual i={active} /></motion.div>
              </AnimatePresence>
            )}
            <p className="mt-4 text-[12px] text-fg3">Demo data</p>
          </div>
        </div>
      </div>
    </section>
  );
}
