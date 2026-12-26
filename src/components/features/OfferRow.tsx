import { motion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, Clock, Megaphone, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { OfferWithRetailer } from '@/types';
import { formatLkr, timeAgo, cn } from '@/lib/format';
import { BestPriceBadge, ConditionPill, StockPill, WarrantyChip } from '@/components/ui/Pills';
import { SellerTierBadge, TrustRing } from '@/components/ui/TrustRing';
import { Button } from '@/components/ui/Button';
import { buildTrackedStoreUrl, trackEvent } from '@/lib/analytics';
import { easeOutExpo, springSoft } from '@/lib/motion';

const SOURCE_LABELS: Record<OfferWithRetailer['sourceType'], string> = {
  official_feed: 'Official feed',
  affiliate_feed: 'Affiliate feed',
  permitted_crawl: 'Permitted public check',
  seller_portal: 'Seller portal',
};

/** OfferRow: one seller's offer with trust ring, badge tier, effective price, staleness guard & sponsored label. */
export function OfferRow({
  offer,
  best,
  max,
  min,
  index,
  onInspectTrust,
}: {
  offer: OfferWithRetailer;
  best: boolean;
  max: number;
  min: number;
  index: number;
  onInspectTrust?: () => void;
}) {
  const ratio = max === min ? 1 : 0.35 + 0.65 * ((offer.effectivePriceLkr - min) / (max - min));
  const trackedUrl = buildTrackedStoreUrl(offer.url, {
    retailerId: offer.retailerId,
    productId: offer.productId,
    sponsored: offer.sponsored,
  });

  const onVisit = () => {
    trackEvent(
      offer.sponsored ? 'sponsored_click' : offer.sourceType === 'affiliate_feed' ? 'affiliate_click' : 'offer_click',
      `${offer.retailer.name} · ${offer.productId}`,
      { priceLkr: offer.priceLkr, effectivePriceLkr: offer.effectivePriceLkr },
    );
  };

  return (
    <motion.li
      layout
      transition={springSoft}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'glass relative overflow-hidden rounded-[24px] p-5 transition-opacity',
        best && !offer.isStale && 'ring-1 ring-success/50',
        offer.isStale && 'opacity-55 grayscale-[30%]',
        offer.isUnknownMarketplaceSeller && 'border-warning/35',
      )}
      style={best && !offer.isStale ? { boxShadow: 'var(--glass-hl), 0 0 60px -12px rgba(48,209,88,0.35)' } : undefined}
    >
      <motion.div
        aria-hidden
        className="absolute inset-y-0 left-0 origin-left"
        style={{
          width: `${Math.min(100, Math.max(25, ratio * 100))}%`,
          background: best && !offer.isStale ? 'linear-gradient(90deg, rgba(48,209,88,0.16), transparent)' : 'linear-gradient(90deg, var(--surface-strong), transparent)',
        }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.1, ease: easeOutExpo, delay: 0.12 + index * 0.05 }}
      />

      <div className="relative grid items-center gap-x-5 gap-y-4 md:grid-cols-[1.55fr_1.3fr_auto_auto]">
        <div className="flex items-center gap-3.5">
          <Link
            to={`/retailers/${offer.retailer.slug}`}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--bg-elevated)] text-[15px] font-semibold ring-1 ring-[var(--border)] transition-transform hover:scale-105"
            style={{ color: offer.retailer.accentColor }}
            aria-label={`View ${offer.retailer.name} seller profile`}
          >
            {offer.retailer.logo}
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Link to={`/retailers/${offer.retailer.slug}`} className="truncate text-[17px] font-semibold tracking-[-0.01em] hover:underline">
                {offer.retailer.name}
              </Link>
              <SellerTierBadge
                tier={offer.retailer.verificationTier}
                hasSignedAgreement={offer.retailer.hasSignedAgreement}
                isMarketplace={offer.retailer.isMarketplace}
              />
              {offer.sponsored && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-a)]/40 bg-[var(--accent-a)]/10 px-2.5 py-0.5 text-[11px] font-medium text-fg2">
                  <Megaphone size={11} strokeWidth={1.5} /> Sponsored
                </span>
              )}
            </div>
            {offer.marketplaceSeller && (
              <p className={cn('mt-1 flex items-center gap-1.5 text-[13px]', offer.isUnknownMarketplaceSeller ? 'text-warning' : 'text-fg2')}>
                {offer.isUnknownMarketplaceSeller && <AlertTriangle size={13} strokeWidth={1.5} />}
                Seller: <strong className="font-medium">{offer.marketplaceSeller.name}</strong>
                {offer.isUnknownMarketplaceSeller ? ' · Unverified marketplace seller' : ' · Verified flagship'}
              </p>
            )}
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-fg3">
              <span className={cn('inline-flex items-center gap-1', offer.isStale && 'text-warning')}>
                <Clock size={12} strokeWidth={1.5} />
                Last updated {timeAgo(offer.lastUpdated)}
                {offer.isStale && ' (stale >48h)'}
              </span>
              <span>· {SOURCE_LABELS[offer.sourceType]}</span>
              <span className="hidden sm:inline">· #{offer.sourceRecordId}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onInspectTrust} className="inline-flex items-center gap-1.5 rounded-full pr-1 text-left transition-opacity hover:opacity-80" aria-label={`Inspect ${offer.retailer.name} trust score`}>
            <TrustRing score={offer.retailer.reliabilityScore} size={38} stroke={3} />
          </button>
          <StockPill inStock={offer.inStock} />
          <ConditionPill condition={offer.condition} />
          <WarrantyChip {...offer.warranty} />
        </div>

        <div className="md:text-right">
          <div className="flex items-center gap-2 md:justify-end">
            {best && !offer.isStale && !offer.sponsored && <BestPriceBadge />}
          </div>
          <p className={cn('price mt-1 text-[25px] leading-none', best && !offer.isStale && 'text-success')}>
            {formatLkr(offer.priceLkr)}
          </p>
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[13px] text-fg3">
            <Truck size={14} strokeWidth={1.5} />
            {offer.deliveryFeeLkr === 0 ? 'Free delivery' : `+ ${formatLkr(offer.deliveryFeeLkr)} delivery`}
          </p>
          <p className="text-[12px] text-fg2 tnum">Effective {formatLkr(offer.effectivePriceLkr)}</p>
        </div>

        <Button
          href={trackedUrl}
          onClick={onVisit}
          variant={best && !offer.isStale ? 'primary' : 'secondary'}
          size="md"
          aria-label={`Visit ${offer.retailer.name} store`}
          icon={<ArrowUpRight size={18} strokeWidth={1.5} />}
        >
          Visit store
        </Button>
      </div>
    </motion.li>
  );
}
