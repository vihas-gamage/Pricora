import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Hero } from '@/components/features/Hero';
import { HowItWorks } from '@/components/features/HowItWorks';
import { Bento } from '@/components/features/Bento';
import { BudgetWizard, SavingsCalculator } from '@/components/features/Tools';
import { ProductCard, ProductCardSkeleton } from '@/components/features/ProductCard';
import { RevealItem, SplitText } from '@/components/ui/Reveal';
import { Button } from '@/components/ui/Button';
import { AmbientGlow, TiltCard } from '@/components/ui/Glass';
import { CountUp } from '@/components/ui/PriceTag';
import { SellerTierBadge, TrustRing } from '@/components/ui/TrustRing';
import { useRetailers, useTrending } from '@/hooks/queries';
import { products, retailers } from '@/data/seed';
import { brandConfig } from '@/config/brand.config';

/** Section 2.3: Top sellers in Sri Lanka — slow infinite logo marquee + featured retailer bento grid right after hero. */
function TopSellersSection() {
  const { data = [] } = useRetailers();
  const row = [...data, ...data];
  const featured = data.filter((r) => r.featured).slice(0, 6);

  return (
    <section aria-labelledby="sellers-h" className="border-y border-line py-16 md:py-24">
      <p className="eyebrow mb-6 text-center">Top sellers in {brandConfig.country} · Listed retailers</p>
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <div className="flex w-max animate-[marquee_45s_linear_infinite] gap-12 motion-reduce:animate-none">
          {row.map((r, i) => (
            <Link
              key={r.id + i}
              to={`/retailers/${r.slug}`}
              className="flex items-center gap-3 text-[19px] font-semibold tracking-[-0.03em] text-fg3 transition-colors hover:text-fg"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-surface text-[13px] font-semibold ring-1 ring-[var(--border)]" style={{ color: r.accentColor }}>
                {r.logo}
              </span>
              {r.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="wrap mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <RevealItem>
            <p className="eyebrow mb-3">Verified profiles & trust scores</p>
            <h2 id="sellers-h" className="h-section">Every major electronics seller, scored openly.</h2>
          </RevealItem>
          <div className="flex items-center gap-4">
            <Link to="/seller-portal" className="text-[14px] text-fg2 hover:text-fg">Claim your store</Link>
            <Link to="/retailers" className="inline-flex items-center gap-1.5 text-[15px] font-medium text-fg hover:underline">
              All {data.length || retailers.length} sellers <ArrowRight size={16} strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((r) => (
            <RevealItem key={r.id}>
              <TiltCard max={4} className="rounded-[28px]">
                <Link to={`/retailers/${r.slug}`} className="glass group flex h-full flex-col justify-between rounded-[28px] p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-[var(--surface-strong)]">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--bg-elevated)] text-[15px] font-semibold ring-1 ring-[var(--border)]" style={{ color: r.accentColor }}>
                          {r.logo}
                        </span>
                        <div>
                          <h3 className="text-[18px] font-semibold tracking-[-0.02em]">{r.name}</h3>
                          <p className="text-[12px] text-fg3">{r.headOffice}</p>
                        </div>
                      </div>
                      <TrustRing score={r.reliabilityScore} size={44} stroke={3.5} />
                    </div>
                    <p className="mt-4 text-[14px] text-fg2">{r.focus}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {r.categories.slice(0, 4).map((c) => (
                        <span key={c} className="rounded-full border border-line px-2.5 py-0.5 text-[11px] capitalize text-fg3">{c}</span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                    <SellerTierBadge tier={r.verificationTier} hasSignedAgreement={r.hasSignedAgreement} isMarketplace={r.isMarketplace} />
                    <span className="inline-flex items-center gap-1 text-[13px] text-fg2 transition-transform group-hover:translate-x-0.5 group-hover:text-fg">
                      Profile <ArrowRight size={14} strokeWidth={1.5} />
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </RevealItem>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrendingCarousel() {
  const { data } = useTrending();
  return (
    <section className="section-pad" aria-labelledby="tr-h">
      <div className="wrap">
        <div className="flex items-end justify-between gap-6">
          <RevealItem><p className="eyebrow mb-4">Trending deals</p><h2 id="tr-h" className="h-section">Biggest genuine drops.</h2></RevealItem>
          <Link to="/trending" className="hidden items-center gap-1.5 text-[15px] text-fg2 hover:text-fg sm:inline-flex">See all <ArrowRight size={16} strokeWidth={1.5} /></Link>
        </div>
      </div>
      <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[max(20px,calc((100vw-1280px)/2+40px))] pb-6" tabIndex={0} aria-label="Trending deals carousel">
        {data ? data.biggestDrops.map((d, i) => (
          <div key={d.product.id} className="w-[82vw] shrink-0 snap-start sm:w-[340px]"><ProductCard item={d} index={i} /></div>
        )) : [0, 1, 2, 3].map((i) => <div key={i} className="w-[82vw] shrink-0 sm:w-[340px]"><ProductCardSkeleton /></div>)}
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section className="py-12">
      <div className="wrap grid grid-cols-2 gap-8 text-center md:grid-cols-4">
        {[[products.length, 'tracked models'], [retailers.length, 'Sri Lankan sellers'], [365, 'days of history'], [7, 'trust score signals']].map(([n, l]) => (
          <RevealItem key={l as string}><p className="price text-gradient text-[clamp(2.5rem,6vw,4rem)] leading-none"><CountUp to={n as number} /></p><p className="mt-2 text-[15px] text-fg2">{l as string}</p></RevealItem>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <TopSellersSection />
      <Stats />
      <HowItWorks />
      <Bento />
      <TrendingCarousel />
      <BudgetWizard />
      <SavingsCalculator />
      <section className="section-pad relative overflow-hidden">
        <AmbientGlow />
        <div className="wrap relative text-center">
          <SplitText text="Buy with confidence." className="h-hero mx-auto max-w-4xl" gradientFrom={2} />
          <RevealItem className="mt-6"><p className="mx-auto max-w-lg text-fg2">Search once. Compare every major {brandConfig.country} store. Know when the price is right.</p></RevealItem>
          <RevealItem className="mt-10 flex flex-wrap justify-center gap-4">
            <Button to="/search" size="lg" magnetic icon={<ArrowRight size={20} strokeWidth={1.5} />}>Start searching</Button>
            <Button to="/pitch" variant="secondary" size="lg">View commercial pitch</Button>
          </RevealItem>
        </div>
      </section>
    </>
  );
}
