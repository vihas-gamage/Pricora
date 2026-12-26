import { Bell, Camera, GitCompareArrows, LineChart, MapPin, ScanBarcode, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TiltCard } from '@/components/ui/Glass';
import { RevealItem } from '@/components/ui/Reveal';
import { DealBadge, WarrantyChip } from '@/components/ui/Pills';
import { Sparkline } from '@/components/ui/Sparkline';
import { CountUp } from '@/components/ui/PriceTag';
import { formatLkr } from '@/lib/format';
import type { ReactNode } from 'react';

function Tile({ className = '', to, icon, title, body, children }: { className?: string; to: string; icon: ReactNode; title: string; body: string; children?: ReactNode }) {
  return (
    <RevealItem className={className}>
      <TiltCard className="rounded-[32px]">
        <Link to={to} className="glass group flex h-full min-h-[240px] flex-col justify-between overflow-hidden rounded-[32px] p-7 transition-colors duration-500 hover:bg-[var(--surface-strong)]">
          <div>
            <span className="mb-5 grid h-11 w-11 place-items-center rounded-2xl bg-surface text-fg2 ring-1 ring-[var(--border)]">{icon}</span>
            <h3 className="h-card">{title}</h3>
            <p className="mt-2 max-w-sm text-[15px] text-fg2">{body}</p>
          </div>
          {children && <div className="mt-6">{children}</div>}
        </Link>
      </TiltCard>
    </RevealItem>
  );
}

const demo = [312, 308, 305, 311, 302, 296, 299, 288, 285, 281, 279, 270, 262, 258, 250].map((n) => n * 1000);

export function Bento() {
  return (
    <section className="section-pad" aria-labelledby="bento-h">
      <div className="wrap">
        <RevealItem><p className="eyebrow mb-4">Built for decisions</p><h2 id="bento-h" className="h-section max-w-3xl">More than a price list.</h2></RevealItem>
        <div className="mt-14 grid gap-4 md:grid-cols-6">
          <Tile className="md:col-span-4" to="/insights" icon={<LineChart size={22} strokeWidth={1.5} />} title="Price history you can trust" body="Twelve months of lowest prices, so you know whether today is a good day to buy.">
            <Sparkline data={demo} width={640} height={110} className="h-28 w-full" />
          </Tile>
          <Tile className="md:col-span-2" to="/trending" icon={<ShieldCheck size={22} strokeWidth={1.5} />} title="Genuine deal detector" body="Six factors, one verdict. No fake discounts.">
            <DealBadge verdict="excellent" pulse />
          </Tile>
          <Tile className="md:col-span-2" to="/wishlist" icon={<Bell size={22} strokeWidth={1.5} />} title="Price-drop alerts" body="Set a target. We tell you when a store reaches it.">
            <p className="price text-[28px]"><CountUp to={289000} format={formatLkr} /></p>
          </Tile>
          <Tile className="md:col-span-2" to="/assistant" icon={<Sparkles size={22} strokeWidth={1.5} />} title="AI shopping assistant" body="Ask in plain English. Answers come only from real listings in the database." />
          <Tile className="md:col-span-2" to="/compare" icon={<GitCompareArrows size={22} strokeWidth={1.5} />} title="Compare products" body="Up to four, side by side, ending with a clear recommendation." />
          <Tile className="md:col-span-3" to="/retailers" icon={<MapPin size={22} strokeWidth={1.5} />} title="Find shops near me" body="See physical stores on a map and check whether they carry the same product." />
          <Tile className="md:col-span-3" to="/search" icon={<ScanBarcode size={22} strokeWidth={1.5} />} title="Warranty and authenticity" body="Official agent, seller warranty and refurbished are always kept separate.">
            <div className="flex flex-wrap gap-2"><WarrantyChip type="official" months={12} /><WarrantyChip type="seller" months={6} /></div>
          </Tile>
          <Tile className="md:col-span-6" to="/search" icon={<Camera size={22} strokeWidth={1.5} />} title="Barcode and model-number search" body="Enter a model number such as A3401 and see every matching offer, variant by variant." />
        </div>
      </div>
    </section>
  );
}
