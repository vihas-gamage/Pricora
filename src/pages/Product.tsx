import { motion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, Bell, GitCompareArrows, Heart, Info, ShieldCheck } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDeal, useHistory, useOffers, useProduct, useSearch, useSimilar } from '@/hooks/queries';
import { useApp } from '@/store/useApp';
import { formatLkr, timeAgo } from '@/lib/format';
import { verdictMeta } from '@/lib/deal';
import { brandConfig } from '@/config/brand.config';
import { buildTrackedStoreUrl, trackEvent } from '@/lib/analytics';
import { OfferRow } from '@/components/features/OfferRow';
import { AlertPanel } from '@/components/features/AlertPanel';
import { ProductCard } from '@/components/features/ProductCard';
import { Button } from '@/components/ui/Button';
import { DealBadge, IllustrativeLabel } from '@/components/ui/Pills';
import { DealGauge } from '@/components/ui/DealGauge';
import { CountUp, PriceTag } from '@/components/ui/PriceTag';
import { ProductGallery } from '@/components/ui/ProductImage';
import { TrustFormulaDrawer } from '@/components/ui/TrustRing';
import { RevealItem } from '@/components/ui/Reveal';
import { Skeleton } from '@/components/ui/Glass';
import { Tabs } from '@/components/ui/Controls';
import { EmptyState } from '@/components/ui/EmptyState';
import type { HistoryRange, ProductColorVariant, Retailer } from '@/types';
import { easeApple } from '@/lib/motion';

const PriceChart = lazy(() => import('@/components/ui/PriceChart'));

export default function Product({ overrideId }: { overrideId?: string }) {
  const params = useParams();
  const id = overrideId ?? params.id ?? '';
  const { data: p, isLoading } = useProduct(id);
  const { data: offers } = useOffers(id);
  const { data: deal } = useDeal(id);
  const { data: similar } = useSimilar(id);
  const [range, setRange] = useState<HistoryRange>('1Y');
  const { data: hist } = useHistory(id, range);
  const wished = useApp((s) => s.wishlist.includes(id));
  const toggleWish = useApp((s) => s.toggleWishlist);
  const inCompare = useApp((s) => s.compare.includes(id));
  const toggleCompare = useApp((s) => s.toggleCompare);
  const push = useApp((s) => s.pushToast);
  const { data: variantsRes } = useSearch({ query: p?.product.name ?? '', category: p?.product.category }, 'price-asc');
  const [sorted, setSorted] = useState(false);
  const [selectedColor, setSelectedColor] = useState<ProductColorVariant | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [includeUnknown, setIncludeUnknown] = useState(false);
  const [trustRetailer, setTrustRetailer] = useState<Retailer | null>(null);

  useEffect(() => {
    setSorted(false);
    setSelectedColor(null);
    const t = setTimeout(() => setSorted(true), 900);
    return () => clearTimeout(t);
  }, [id]);

  useEffect(() => {
    if (!p) return;
    trackEvent('product_view', `${p.product.brand} ${p.product.name}`, { productId: p.product.id });
    document.title = `${p.product.brand} ${p.product.name} ${p.product.storage ?? ''} price in ${brandConfig.country} | ${brandConfig.name}`;
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: `${p.product.brand} ${p.product.name}`,
      brand: { '@type': 'Brand', name: p.product.brand },
      model: p.product.model,
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: brandConfig.currency.code,
        lowPrice: p.lowestPriceLkr,
        highPrice: p.highestPriceLkr,
        offerCount: p.storeCount,
      },
    });
    document.head.appendChild(ld);
    return () => {
      ld.remove();
      document.title = `${brandConfig.name} — ${brandConfig.tagline}`;
    };
  }, [p]);

  const activeColor = selectedColor ?? p?.product.availableColors[0] ?? null;

  // Separate sponsored slot, main trusted/listed offers, and unknown third-party marketplace offers
  const { organic, unknownMarketplace, sponsored } = useMemo(() => {
    if (!offers) return { organic: [], unknownMarketplace: [], sponsored: [] };
    const sp = offers.filter((o) => o.sponsored);
    const unk = offers.filter((o) => o.isUnknownMarketplaceSeller && !o.sponsored);
    let main = offers.filter((o) => !o.sponsored && (!o.isUnknownMarketplaceSeller || includeUnknown));
    if (verifiedOnly) {
      main = main.filter((o) => !o.retailer.isMarketplace && (o.retailer.verificationTier !== 'listed' || o.retailer.reliabilityScore >= 90));
    }
    const rank = (o: (typeof offers)[number]) =>
      (o.isStale ? 1 : 0) * 1e10 +
      (o.inStock ? 0 : 1) * 1e9 +
      (o.condition === 'new' ? 0 : 1) * 1e8 +
      (activeColor && o.colourKey === activeColor.colourKey ? 0 : 1) * 1e4 +
      o.effectivePriceLkr;
    const rankedMain = sorted ? [...main].sort((a, b) => rank(a) - rank(b)) : main;
    return { organic: rankedMain, unknownMarketplace: includeUnknown ? [] : unk, sponsored: sp };
  }, [offers, sorted, verifiedOnly, includeUnknown, activeColor]);

  if (isLoading) return <div className="wrap pt-28"><Skeleton className="h-[520px] w-full rounded-[36px]" /></div>;
  if (!p || !activeColor) return <EmptyState title="Product not found" body="This product may have been removed or the link is incorrect." action={<Button to="/search">Browse products</Button>} />;

  const { product } = p;
  const bestOffer = organic.find((o) => o.inStock && o.condition === 'new' && !o.isStale) ?? organic[0];
  const allEffective = (offers ?? []).map((o) => o.effectivePriceLkr);
  const minEff = Math.min(...allEffective, Infinity);
  const maxEff = Math.max(...allEffective, 0);
  const newTrustedPrices = (offers ?? []).filter((o) => o.condition === 'new' && !o.isUnknownMarketplaceSeller).map((o) => o.effectivePriceLkr);
  const save = newTrustedPrices.length > 1 ? Math.max(...newTrustedPrices) - Math.min(...newTrustedPrices) : 0;
  const variants = (variantsRes?.items ?? []).filter((v) => v.product.brand === product.brand && v.product.name === product.name);
  const title = `${product.brand} ${product.name}`;

  return (
    <div className="wrap pb-32 pt-24">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center justify-between gap-2 text-[14px] text-fg3">
        <div>
          <Link to="/search" className="hover:text-fg">Search</Link> / <Link to={`/search?category=${product.category}`} className="capitalize hover:text-fg">{product.category}</Link> / <span className="text-fg2">{product.name}</span>
        </div>
        <Link to={`/price/${product.seoSlug}`} className="text-[12px] text-fg3 hover:text-fg">SEO price page →</Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <ProductGallery product={product} selectedColor={activeColor} onSelectColor={setSelectedColor} />

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <p className="text-[15px] text-fg3">{product.brand} · Model {product.model}</p>
          <motion.h1 layoutId={`title-${product.id}`} transition={{ type: 'spring', stiffness: 170, damping: 22 }} className="mt-1 text-[clamp(2rem,4.4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{product.name}</motion.h1>
          <p className="mt-2 text-fg2">{[product.storage, activeColor.name].filter(Boolean).join(' · ')}</p>

          {variants.length > 1 && (
            <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Storage variants">
              {variants.map((v) => (
                <Link key={v.product.id} to={`/product/${v.product.id}`} aria-current={v.product.id === id} className={`min-h-[40px] rounded-full border px-4 py-2 text-[14px] ${v.product.id === id ? 'border-transparent bg-[var(--text)] text-[var(--bg)]' : 'border-line text-fg2 hover:text-fg'}`}>
                  {v.product.storage}
                </Link>
              ))}
            </div>
          )}

          <div className="glass mt-8 rounded-[32px] p-7">
            <div className="flex items-center justify-between"><p className="eyebrow">Best effective price</p>{deal && <DealBadge verdict={deal.verdict} pulse />}</div>
            {bestOffer && (
              <>
                <PriceTag value={bestOffer.priceLkr} className="mt-3 text-[clamp(2.25rem,5vw,3.25rem)] leading-none" />
                <p className="mt-2 text-[15px] text-fg2">
                  at <Link to={`/retailers/${bestOffer.retailer.slug}`} className="font-medium text-fg hover:underline">{bestOffer.retailer.name}</Link>
                  {bestOffer.deliveryFeeLkr === 0 ? ' · free delivery' : ` · + ${formatLkr(bestOffer.deliveryFeeLkr)} delivery (${formatLkr(bestOffer.effectivePriceLkr)} total)`}
                </p>
                <p className="mt-1 text-[12px] text-fg3">Last updated {timeAgo(bestOffer.lastUpdated)} · Trust score {bestOffer.retailer.reliabilityScore}/100</p>
                {save > 0 && (
                  <p className="mt-4 rounded-2xl bg-success/10 px-4 py-3 text-[15px] text-success">
                    You save <span className="price"><CountUp to={save} format={formatLkr} /></span> against the highest listed offer.
                  </p>
                )}
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    href={buildTrackedStoreUrl(bestOffer.url, { retailerId: bestOffer.retailerId, productId: product.id })}
                    onClick={() => trackEvent('offer_click', `${bestOffer.retailer.name} · ${product.name}`, { priceLkr: bestOffer.priceLkr })}
                    size="lg"
                    className="flex-1"
                    magnetic
                    icon={<ArrowUpRight size={20} strokeWidth={1.5} />}
                  >
                    Visit {bestOffer.retailer.name}
                  </Button>
                  <Button variant="secondary" size="lg" aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'} onClick={() => toggleWish(id)}>
                    <Heart size={20} strokeWidth={1.5} fill={wished ? 'currentColor' : 'none'} style={wished ? { color: '#FF5C93' } : undefined} />
                  </Button>
                  <Button variant="secondary" size="lg" aria-label={inCompare ? 'Remove from compare' : 'Add to compare'} onClick={() => { if (!toggleCompare(id)) push({ title: 'Compare tray is full', body: 'Up to 4 products at once.' }); }}>
                    <GitCompareArrows size={20} strokeWidth={1.5} style={inCompare ? { color: 'var(--accent-b)' } : undefined} />
                  </Button>
                </div>
              </>
            )}
            <IllustrativeLabel className="mt-4 block" />
          </div>
        </div>
      </div>

      {/* Offers */}
      <section className="mt-28" aria-labelledby="offers-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <RevealItem>
            <p className="eyebrow mb-3">Compare Sri Lankan sellers</p>
            <h2 id="offers-h" className="h-section">Ranked by effective price.</h2>
          </RevealItem>
          <div className="flex flex-wrap items-center gap-3">
            <label className="glass flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full px-4 text-[14px]">
              <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="h-4 w-4" />
              <ShieldCheck size={15} strokeWidth={1.5} className="text-success" /> High-trust / verified only
            </label>
            <label className="glass flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full px-4 text-[14px]">
              <input type="checkbox" checked={includeUnknown} onChange={(e) => setIncludeUnknown(e.target.checked)} className="h-4 w-4" />
              Include unverified marketplace sellers
            </label>
          </div>
        </div>

        {/* Sponsored slot — strictly separate from organic ranking */}
        {sponsored.length > 0 && (
          <div className="mt-8">
            <p className="mb-2 flex items-center gap-1.5 text-[12px] text-fg3">
              <Info size={13} strokeWidth={1.5} /> Sponsored placement · Paid placements never affect organic ranking below
            </p>
            <ul className="space-y-3">
              {sponsored.map((o, i) => (
                <OfferRow key={o.id} offer={o} index={i} best={false} min={minEff} max={maxEff} onInspectTrust={() => setTrustRetailer(o.retailer)} />
              ))}
            </ul>
          </div>
        )}

        <ul className="mt-8 space-y-3">
          {!offers && [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full rounded-[24px]" />)}
          {organic.map((o, i) => (
            <OfferRow key={o.id} offer={o} index={i} best={o.id === bestOffer?.id && sorted} min={minEff} max={maxEff} onInspectTrust={() => setTrustRetailer(o.retailer)} />
          ))}
        </ul>

        {/* Unknown marketplace seller safeguard */}
        {unknownMarketplace.length > 0 && (
          <div className="mt-10 rounded-[28px] border border-warning/30 bg-warning/[0.04] p-5 md:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[15px] font-semibold text-warning">
                  <AlertTriangle size={18} strokeWidth={1.5} /> Unverified marketplace sellers (separated for safety)
                </p>
                <p className="mt-1 max-w-2xl text-[14px] text-fg2">
                  Listings from unverified third-party marketplace sellers are shown separately and are never highlighted as “Best price” unless you opt in above. Always check seller ratings and local warranty before paying.
                </p>
              </div>
            </div>
            <ul className="space-y-3">
              {unknownMarketplace.map((o, i) => (
                <OfferRow key={o.id} offer={o} index={i} best={false} min={minEff} max={maxEff} onInspectTrust={() => setTrustRetailer(o.retailer)} />
              ))}
            </ul>
          </div>
        )}

        <p className="mt-4 text-[13px] text-fg3">
          Effective price = item price + delivery fee. Listings older than {brandConfig.freshness.staleAfterHours} hours are greyed out and excluded from Best Price. Every listing links directly to the original seller.
        </p>
      </section>

      {/* History + verdict */}
      <section className="mt-28 grid gap-6 lg:grid-cols-[1.7fr_1fr]" aria-labelledby="hist-h">
        <div className="glass rounded-[32px] p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div><p className="eyebrow mb-2">Price history</p><h2 id="hist-h" className="h-card">Lowest price over time</h2></div>
            <Tabs layoutId="range" value={range} onChange={setRange} tabs={(['1M', '3M', '6M', '1Y', 'All'] as HistoryRange[]).map((r) => ({ id: r, label: r }))} />
          </div>
          <Suspense fallback={<Skeleton className="h-[360px] w-full" />}>{hist && <PriceChart data={hist} />}</Suspense>
          <IllustrativeLabel className="mt-3 block" />
        </div>
        <div className="glass flex flex-col rounded-[32px] p-6 md:p-8">
          <p className="eyebrow mb-2">Today vs typical</p>
          {deal ? (
            <>
              <div className="flex justify-center py-2"><DealGauge current={deal.currentPriceLkr} typical={deal.typicalPriceLkr} verdict={deal.verdict} /></div>
              <h3 className="text-center text-[22px] font-semibold tracking-[-0.02em]" style={{ color: verdictMeta[deal.verdict].color }}>{verdictMeta[deal.verdict].label}</h3>
              <p className="mt-2 text-center text-[15px] text-fg2">{deal.summary}</p>
              <p className="mt-3 text-center text-[13px] text-fg3 tnum">Typical {formatLkr(deal.typicalPriceLkr)} · Today {formatLkr(deal.currentPriceLkr)}</p>
            </>
          ) : <Skeleton className="h-60 w-full" />}
        </div>
      </section>

      {deal && (
        <RevealItem className="mt-6">
          <div className="glass rounded-[32px] p-6 md:p-8">
            <h3 className="h-card mb-6">What went into this verdict</h3>
            <ul className="grid gap-x-10 gap-y-5 md:grid-cols-2 lg:grid-cols-3">
              {deal.factors.map((f, i) => (
                <li key={f.key}>
                  <div className="mb-1.5 flex justify-between text-[14px]"><span className="font-medium">{f.label}</span><span className="tnum text-fg2">{Math.round(f.score)}</span></div>
                  <div className="h-1.5 rounded-full bg-[var(--surface-strong)]"><motion.div className="bg-accent-grad h-full origin-left rounded-full" style={{ width: '100%' }} initial={{ scaleX: 0 }} whileInView={{ scaleX: f.score / 100 }} viewport={{ once: true }} transition={{ duration: 1, ease: easeApple, delay: i * 0.07 }} /></div>
                  <p className="mt-1.5 text-[13px] text-fg3">{f.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </RevealItem>
      )}

      {/* Specs + alert */}
      <section className="mt-28 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="glass rounded-[32px] p-6 md:p-8">
          <h2 className="h-card mb-6">Specifications</h2>
          <dl className="divide-y divide-[var(--border)]">
            {Object.entries({ Model: product.model, ...(product.storage ? { Storage: product.storage } : {}), Finishes: product.availableColors.map((c) => c.name).join(', '), ...product.specs }).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-3.5 text-[16px]"><dt className="text-fg2">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="space-y-6">
          <AlertPanel productId={id} name={title} current={p.lowestPriceLkr} />
          <Link to="/wishlist" className="flex items-center justify-center gap-2 text-[14px] text-fg2 hover:text-fg"><Bell size={16} strokeWidth={1.5} /> Manage all alerts</Link>
        </div>
      </section>

      {similar && similar.length > 0 && (
        <section className="mt-28" aria-labelledby="sim-h">
          <RevealItem><h2 id="sim-h" className="h-section">Similar products</h2></RevealItem>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{similar.map((s, i) => <ProductCard key={s.product.id} item={s} index={i} />)}</div>
        </section>
      )}

      <TrustFormulaDrawer open={!!trustRetailer} onClose={() => setTrustRetailer(null)} retailer={trustRetailer ?? undefined} />
    </div>
  );
}
