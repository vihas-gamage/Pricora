import type { Deal, DealFactor, Offer, PricePoint, Retailer, Verdict } from '@/types';

const clamp = (n: number, a = 0, b = 100) => Math.max(a, Math.min(b, n));
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

/**
 * Deal engine. Weighs history, cross-retailer spread, discount, stock,
 * retailer reliability and warranty. Pure function: same inputs, same verdict.
 */
export function computeDeal(productId: string, hist: PricePoint[], offers: Offer[], retailers: Retailer[]): Deal {
  const newOffers = offers.filter((o) => o.condition === 'new');
  const pool = newOffers.length ? newOffers : offers;
  const available = pool.filter((o) => o.inStock);
  const best = [...(available.length ? available : pool)].sort((a, b) => a.priceLkr - b.priceLkr)[0];
  const current = best.priceLkr;
  const typical = median(hist.map((h) => h.lowestPriceLkr));
  const histMin = Math.min(...hist.map((h) => h.lowestPriceLkr));
  const discount = (typical - current) / typical; // vs typical
  const prices = pool.map((o) => o.priceLkr);
  const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
  const crossGap = (avg - current) / avg;
  const reliability = retailers.find((r) => r.id === best.retailerId)?.reliabilityScore ?? 70;
  const warrantyScore = best.warranty.type === 'official' ? 100 : best.warranty.type === 'seller' ? 55 + Math.min(best.warranty.months, 12) * 2 : 10;
  const nearMin = histMin > 0 ? clamp(100 - ((current - histMin) / histMin) * 800) : 50;

  const factors: DealFactor[] = [
    { key: 'history', label: 'Price history', score: clamp(50 + discount * 450), note: discount >= 0 ? `${(discount * 100).toFixed(1)}% below the 12-month typical price` : `${(Math.abs(discount) * 100).toFixed(1)}% above the 12-month typical price` },
    { key: 'retailers', label: 'Cross-retailer price', score: clamp(40 + crossGap * 600), note: `${(crossGap * 100).toFixed(1)}% below the average of ${pool.length} stores` },
    { key: 'discount', label: 'Discount depth', score: nearMin, note: current <= histMin * 1.01 ? 'At the lowest price in 12 months' : 'Above the 12-month low' },
    { key: 'stock', label: 'Stock', score: best.inStock ? 100 : 20, note: best.inStock ? 'In stock at the best offer' : 'Best offer is out of stock' },
    { key: 'reliability', label: 'Retailer reliability', score: reliability, note: `Seller reliability ${reliability}/100` },
    { key: 'warranty', label: 'Warranty', score: warrantyScore, note: best.warranty.type === 'none' ? 'No warranty offered' : `${best.warranty.type === 'official' ? 'Official' : 'Seller'} warranty, ${best.warranty.months} months` },
  ];
  const weights = [0.3, 0.2, 0.15, 0.1, 0.15, 0.1];
  const score = Math.round(factors.reduce((s, f, i) => s + f.score * weights[i], 0));
  let verdict: Verdict = 'wait';
  if (discount >= 0.06 && score >= 68) verdict = 'excellent';
  else if (discount >= 0.015 || score >= 62) verdict = 'good';
  const summary =
    verdict === 'excellent' ? 'Well below its usual price, with a reliable seller. This is a strong time to buy.'
    : verdict === 'good' ? 'A competitive price compared with stores and recent history.'
    : 'Prices have been lower before. Consider setting an alert and waiting.';
  return { productId, verdict, score, factors, typicalPriceLkr: typical, currentPriceLkr: current, summary };
}

export const verdictMeta: Record<Verdict, { label: string; color: string }> = {
  excellent: { label: 'Excellent deal', color: 'var(--success)' },
  good: { label: 'Good deal', color: 'var(--info)' },
  wait: { label: 'Wait for a deal', color: 'var(--warning)' },
};
