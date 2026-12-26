import { ArrowRight, Check, Globe, Layers, ShieldCheck, Sparkles, TrendingUp, Wallet } from 'lucide-react';
import { brandConfig } from '@/config/brand.config';
import { products, retailers } from '@/data/seed';
import { AmbientGlow } from '@/components/ui/Glass';
import { Button } from '@/components/ui/Button';
import { RevealItem, SplitText } from '@/components/ui/Reveal';
import { CountUp } from '@/components/ui/PriceTag';

/** One-page commercial & investor pitch view for demonstrating and selling Pricora. */
export default function Pitch() {
  return (
    <div className="pb-32">
      <section className="relative overflow-hidden pb-20 pt-32">
        <AmbientGlow />
        <div className="wrap relative text-center">
          <p className="eyebrow mb-4">Commercial & Investor Overview · White-Label Ready</p>
          <SplitText as="h1" text="Price intelligence built to win Sri Lankan electronics." className="h-hero mx-auto max-w-5xl" immediate gradientFrom={4} />
          <p className="mx-auto mt-6 max-w-2xl text-[19px] text-fg2">
            {brandConfig.name} turns fragmented retail pricing, opaque warranty claims and unverified marketplace listings into one calm, Apple-grade shopping decision engine — ready to launch, monetise or white-label.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button to="/product/apple-iphone-18-pro-max-256gb" size="lg" magnetic icon={<ArrowRight size={18} strokeWidth={1.5} />}>Live flagship demo (iPhone 18 Pro Max)</Button>
            <Button to="/seller-portal" variant="secondary" size="lg">Open Seller Portal</Button>
            <Button to="/admin" variant="secondary" size="lg">Open Admin Console</Button>
          </div>
        </div>
      </section>

      {/* Market metrics */}
      <section className="wrap py-12">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            [retailers.length, 'Real Sri Lankan sellers seeded'],
            [products.length, 'Strict-variant electronics models'],
            [5, 'Built-in revenue streams'],
            [1, 'Config file to rebrand/localise'],
          ].map(([n, l]) => (
            <RevealItem key={l as string}>
              <div className="glass rounded-[28px] p-6 text-center">
                <p className="price text-gradient text-[clamp(2.25rem,5vw,3.5rem)] leading-none"><CountUp to={n as number} /></p>
                <p className="mt-2 text-[14px] text-fg2">{l as string}</p>
              </div>
            </RevealItem>
          ))}
        </div>
      </section>

      {/* Problem -> Moat */}
      <section className="wrap mt-12 grid gap-6 md:grid-cols-2">
        <RevealItem>
          <div className="glass h-full rounded-[32px] p-8">
            <p className="eyebrow mb-3">The market problem</p>
            <h2 className="h-card">Sri Lankan electronics shoppers fly blind.</h2>
            <ul className="mt-5 space-y-3 text-[15px] text-fg2">
              <li>· Shoppers open 10–15 tabs across LuxuryX, ONEi, Abans, Future World, Singer, Daraz and Instagram stores to check one phone.</li>
              <li>· Refurbished units, seller-warranty grey imports and official-agent stock get mixed together unfairly.</li>
              <li>· Fake “discounts” hide whether today’s price is actually below the 12-month typical range.</li>
              <li>· Unverified marketplace sellers undercut authorised stores with no trust signal.</li>
            </ul>
          </div>
        </RevealItem>
        <RevealItem>
          <div className="glass h-full rounded-[32px] p-8">
            <p className="eyebrow mb-3">The Pricora advantage</p>
            <h2 className="h-card">Decision intelligence, not a scraped list.</h2>
            <ul className="mt-5 space-y-3 text-[15px] text-fg2">
              <li className="flex gap-2.5"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-success" /><span><strong className="text-fg">Strict canonical matching:</strong> model code + storage + colour + warranty never collide.</span></li>
              <li className="flex gap-2.5"><TrendingUp size={18} className="mt-0.5 shrink-0 text-[var(--accent-b)]" /><span><strong className="text-fg">Transparent Trust Scores & 6-factor Deal Engine:</strong> computed openly, never sold.</span></li>
              <li className="flex gap-2.5"><Sparkles size={18} className="mt-0.5 shrink-0 text-[var(--accent-a)]" /><span><strong className="text-fg">Grounded AI Assistant:</strong> quotes only database records, zero hallucinated prices.</span></li>
              <li className="flex gap-2.5"><Layers size={18} className="mt-0.5 shrink-0 text-info" /><span><strong className="text-fg">Legally safe image & data architecture:</strong> licence-gated media + permitted feeds + Seller Portal.</span></li>
            </ul>
          </div>
        </RevealItem>
      </section>

      {/* Monetisation */}
      <section className="wrap mt-16">
        <RevealItem>
          <div className="glass rounded-[36px] p-8 md:p-12">
            <p className="eyebrow mb-3 flex items-center gap-2"><Wallet size={15} /> Revenue model (built into the codebase)</p>
            <h2 className="h-section max-w-3xl">Five scalable revenue streams, zero compromise on trust.</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-5">
              {[
                ['Affiliate clicks', 'Tracked UTM/affiliate outbound redirects to Daraz, Kapruka & retail partners.'],
                ['Sponsored slots', 'Clearly labelled “Sponsored” cards separated from organic price ranking.'],
                ['Seller Portal SaaS', 'Monthly subscriptions (Rs. 25K–75K) for automated feeds & price-rank analytics.'],
                ['Shopper Pro', 'Instant WhatsApp/Telegram alerts and multi-device drop tracking.'],
                ['Market insights', 'Aggregated category demand & pricing benchmarks exported for distributors.'],
              ].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-line bg-surface p-5">
                  <p className="font-semibold text-[16px]">{t}</p>
                  <p className="mt-2 text-[13px] text-fg2">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </RevealItem>
      </section>

      {/* White-label & handover */}
      <section className="wrap mt-16">
        <RevealItem>
          <div className="glass rounded-[36px] p-8 md:p-12">
            <p className="eyebrow mb-3 flex items-center gap-2"><Globe size={15} /> Turnkey handover</p>
            <h2 className="h-card">Rebrand for Sri Lanka, Maldives, India or UAE in minutes.</h2>
            <p className="mt-2 max-w-2xl text-fg2">
              Edit <code className="text-fg">src/config/brand.config.ts</code> and <code className="text-fg">src/config/retailers.seed.ts</code> to change name, domain, currency, country and seller directory without touching a single UI component.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-[14px] text-fg2">
              {['Docker Compose full-stack blueprint', 'Programmatic SEO (/price/*) + sitemap.xml', 'Admin Console + Image Licence approvals', 'Seller Portal + Bulk CSV uploader', 'Legal templates + Takedown form', 'Complete BUYER-HANDOVER.md pack'].map((item) => (
                <p key={item} className="flex items-center gap-2"><Check size={16} className="text-success" />{item}</p>
              ))}
            </div>
          </div>
        </RevealItem>
      </section>
    </div>
  );
}
