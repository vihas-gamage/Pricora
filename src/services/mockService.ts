import { history, offers as seedOffers, products, retailers as seedRetailers, rng } from '@/data/seed';
import { computeDeal } from '@/lib/deal';
import { formatLkr, isStaleListing } from '@/lib/format';
import { getMissingMediaVariants } from '@/services/imageProvider';
import { useApp } from '@/store/useApp';
import type {
  AdminStats, AssistantReply, Category, HistoryRange, MatchReviewItem, Offer, OfferWithRetailer, ProductSummary, Retailer, SearchFilters, SortKey,
} from '@/types';
import type { PricoraService } from './types';

const delay = <T,>(v: T, ms = 180) => new Promise<T>((res) => setTimeout(() => res(v), ms));
const rangeDays: Record<HistoryRange, number> = { '1M': 30, '3M': 90, '6M': 180, '1Y': 365, All: 365 };

function allRetailers(): Retailer[] {
  const custom = useApp.getState().customRetailers;
  return [...custom, ...seedRetailers];
}

function allOffers(): Offer[] {
  const portal = useApp.getState().sellerPortalOffers;
  return [...portal, ...seedOffers];
}

function retailerMap() {
  return new Map(allRetailers().map((r) => [r.id, r]));
}

function offersFor(id: string): Offer[] {
  return allOffers().filter((o) => o.productId === id);
}

function isUnknownSeller(o: Offer, ret?: Retailer) {
  return Boolean(ret?.isMarketplace && o.marketplaceSeller && !o.marketplaceSeller.verified);
}

function bestEligibleNew(list: Offer[], rMap: Map<string, Retailer>) {
  const eligible = list.filter((o) => o.condition === 'new' && o.inStock && !isUnknownSeller(o, rMap.get(o.retailerId)) && !isStaleListing(o.lastUpdated));
  const fallback = list.filter((o) => o.condition === 'new' && !isUnknownSeller(o, rMap.get(o.retailerId)));
  const pool = eligible.length ? eligible : fallback.length ? fallback : list;
  return [...pool].sort((a, b) => (a.priceLkr + a.deliveryFeeLkr) - (b.priceLkr + b.deliveryFeeLkr))[0];
}

function summarise(id: string): ProductSummary {
  const product = products.find((p) => p.id === id)!;
  const rMap = retailerMap();
  const list = offersFor(id);
  const best = bestEligibleNew(list, rMap);
  const newPrices = list.filter((o) => o.condition === 'new' && !isUnknownSeller(o, rMap.get(o.retailerId))).map((o) => o.priceLkr);
  const deal = computeDeal(id, history[id], list, allRetailers());
  const hist = history[id];
  const step = Math.floor(hist.length / 24);
  const freshest = list.reduce((acc, o) => (o.lastUpdated > acc ? o.lastUpdated : acc), list[0]?.lastUpdated ?? '');
  return {
    product,
    lowestPriceLkr: best.priceLkr,
    lowestEffectivePriceLkr: best.priceLkr + best.deliveryFeeLkr,
    highestPriceLkr: Math.max(...(newPrices.length ? newPrices : [best.priceLkr])),
    storeCount: new Set(list.map((o) => o.retailerId)).size,
    cheapestRetailerId: best.retailerId,
    verdict: deal.verdict,
    spark: hist.filter((_, i) => i % step === 0).map((h) => h.lowestPriceLkr),
    hasRefurbished: list.some((o) => o.condition === 'refurbished'),
    lastUpdated: freshest,
  };
}

function score(p: ProductSummary, tokens: string[]) {
  if (!tokens.length) return 1;
  const hay = `${p.product.brand} ${p.product.name} ${p.product.model} ${p.product.category} ${p.product.storage ?? ''} ${p.product.color} ${p.product.availableColors.map((c) => c.name).join(' ')}`.toLowerCase();
  const hayCompact = hay.replace(/\s+/g, '');
  let s = 0;
  for (const t of tokens) {
    if (hay.includes(t) || hayCompact.includes(t)) s += p.product.name.toLowerCase().includes(t) ? 3 : 1;
    else return 0;
  }
  return s;
}
const tokenise = (q = '') => q.toLowerCase().trim().split(/\s+/).filter(Boolean);

const verdictRank = { excellent: 0, good: 1, wait: 2 } as const;

function runSearch(f: SearchFilters, sort: SortKey) {
  const tokens = tokenise(f.query);
  const rMap = retailerMap();
  const all = products.map((p) => summarise(p.id));
  let items = all.filter((p) => {
    if (f.category && f.category !== 'all' && p.product.category !== f.category) return false;
    if (f.brands?.length && !f.brands.includes(p.product.brand)) return false;
    if (f.minPrice != null && p.lowestPriceLkr < f.minPrice) return false;
    if (f.maxPrice != null && p.lowestPriceLkr > f.maxPrice) return false;
    const offs = offersFor(p.product.id);
    if (f.condition && f.condition !== 'any' && !offs.some((o) => o.condition === f.condition)) return false;
    if (f.warranty && f.warranty !== 'any' && !offs.some((o) => o.warranty.type === f.warranty)) return false;
    if (f.inStockOnly && !offs.some((o) => o.inStock)) return false;
    if (f.verifiedOnly && !offs.some((o) => {
      const r = rMap.get(o.retailerId);
      return r && !r.isMarketplace && (r.verificationTier === 'verified' || r.verificationTier === 'authorised' || r.reliabilityScore >= 90);
    })) return false;
    if (f.retailerIds?.length && !offs.some((o) => f.retailerIds!.includes(o.retailerId))) return false;
    return score(p, tokens) > 0;
  });
  items = [...items].sort((a, b) => {
    if (sort === 'price-asc') return a.lowestEffectivePriceLkr - b.lowestEffectivePriceLkr;
    if (sort === 'price-desc') return b.lowestEffectivePriceLkr - a.lowestEffectivePriceLkr;
    if (sort === 'deal') return verdictRank[a.verdict] - verdictRank[b.verdict];
    return score(b, tokens) - score(a, tokens);
  });
  const prices = all.map((p) => p.lowestPriceLkr);
  return {
    items,
    total: items.length,
    brands: [...new Set(all.map((p) => p.product.brand))].sort(),
    priceMin: Math.min(...prices),
    priceMax: Math.max(...prices),
  };
}

function dropInfo(id: string) {
  const h = history[id];
  const was = Math.max(...h.slice(-45, -3).map((x) => x.lowestPriceLkr));
  const now = h[h.length - 1].lowestPriceLkr;
  return { was, dropPct: Math.max(0, ((was - now) / was) * 100) };
}

const catWords: [RegExp, Category][] = [
  [/laptop|notebook|macbook/, 'laptops'], [/phone|iphone|galaxy|pixel/, 'phones'], [/ssd|nvme|ram|gpu|graphics|processor|cpu/, 'components'],
  [/console|playstation|xbox|gaming mouse|keyboard/, 'gaming'], [/headphone|earbud|airpods/, 'headphones'], [/camera|mirrorless/, 'cameras'],
  [/watch|smartwatch/, 'watches'], [/charger|power bank|accessor/, 'accessories'],
];

const seedMatchQueue: MatchReviewItem[] = [
  { id: 'mq-1', rawTitle: 'Apple iPhone 18 Pro Max 256GB Desert Titanium (TRCSL) - Seller Warranty', retailerName: 'LuxuryX', proposedProductId: 'apple-iphone-18-pro-max-256gb', proposedProductName: 'Apple iPhone 18 Pro Max · 256GB', confidence: 86, reason: 'Warranty tier differs from official agent SKU; confirm variant tag', status: 'pending' },
  { id: 'mq-2', rawTitle: 'iPhone 18 Pro Max 512 GB Natural Ti Sealed Box', retailerName: 'ONEi', proposedProductId: 'apple-iphone-18-pro-max-512gb', proposedProductName: 'Apple iPhone 18 Pro Max · 512GB', confidence: 89, reason: 'Missing model code (A3409) in source feed title', status: 'pending' },
  { id: 'mq-3', rawTitle: 'Samsung S26 Ultra 512GB Titanium (Imported)', retailerName: 'Daraz Sri Lanka', proposedProductId: 'samsung-galaxy-s26-ultra-512gb', proposedProductName: 'Samsung Galaxy S26 Ultra · 512GB', confidence: 74, reason: 'Third-party seller; regional model code unconfirmed', status: 'pending' },
  { id: 'mq-4', rawTitle: 'ASUS ROG Strix G16 i9 16GB RTX4060', retailerName: 'Singer Sri Lanka', proposedProductId: 'asus-rog-strix-g16-1tb', proposedProductName: 'ASUS ROG Strix G16 · 1TB', confidence: 82, reason: 'SSD capacity omitted in feed title', status: 'pending' },
];

export const mockService: PricoraService = {
  async search(filters, sort = 'relevance') { return delay(runSearch(filters, sort)); },

  async suggest(query, limit = 6) {
    return delay(runSearch({ query }, 'relevance').items.slice(0, limit), 90);
  },

  async getProduct(id) { return delay(products.some((p) => p.id === id) ? summarise(id) : null, 140); },

  async getProductBySeoSlug(seoSlug) {
    const clean = seoSlug.toLowerCase().trim();
    const match = products.find((p) => p.seoSlug === clean || p.id === clean || clean.includes(p.id));
    return delay(match ? summarise(match.id) : null, 140);
  },

  async getProducts(ids) { return delay(ids.filter((i) => products.some((p) => p.id === i)).map(summarise), 120); },

  async getOffers(productId) {
    const rMap = retailerMap();
    const list: OfferWithRetailer[] = offersFor(productId)
      .map((o) => {
        const retailer = rMap.get(o.retailerId);
        if (!retailer) return null;
        return {
          ...o,
          retailer,
          effectivePriceLkr: o.priceLkr + o.deliveryFeeLkr,
          isStale: isStaleListing(o.lastUpdated),
          isUnknownMarketplaceSeller: isUnknownSeller(o, retailer),
        };
      })
      .filter((x): x is OfferWithRetailer => x !== null);
    return delay(list, 170);
  },

  async getHistory(productId, range) {
    const h = history[productId] ?? [];
    return delay(h.slice(-rangeDays[range]), 110);
  },

  async getDeal(productId) {
    if (!history[productId]) return delay(null);
    return delay(computeDeal(productId, history[productId], offersFor(productId), allRetailers()), 150);
  },

  async getSimilar(productId, limit = 4) {
    const p = products.find((x) => x.id === productId);
    if (!p) return [];
    const base = summarise(productId).lowestPriceLkr;
    const list = products
      .filter((x) => x.category === p.category && x.id !== productId)
      .map((x) => summarise(x.id))
      .sort((a, b) => Math.abs(a.lowestPriceLkr - base) - Math.abs(b.lowestPriceLkr - base))
      .slice(0, limit);
    return delay(list);
  },

  async listRetailers() { return delay(allRetailers(), 120); },

  async getRetailer(slugOrId) {
    const found = allRetailers().find((r) => r.id === slugOrId || r.slug === slugOrId) ?? null;
    return delay(found, 120);
  },

  async getRetailerProducts(retailerId) {
    const ids = [...new Set(allOffers().filter((o) => o.retailerId === retailerId).map((o) => o.productId))];
    return delay(ids.slice(0, 12).map(summarise), 140);
  },

  async trending() {
    const r = rng('trending-v2');
    const pinned = ['apple-iphone-18-pro-max-256gb', 'samsung-galaxy-s26-ultra-512gb', 'apple-macbook-air-13-512gb', 'sony-wh-1000xm6'];
    const rest = [...products].filter((p) => !pinned.includes(p.id)).sort(() => r() - 0.5).slice(0, 4).map((p) => p.id);
    const mostSearched = [...pinned, ...rest].map(summarise);
    const biggestDrops = products
      .map((p) => ({ ...summarise(p.id), ...dropInfo(p.id) }))
      .filter((x) => x.dropPct > 0.5)
      .sort((a, b) => b.dropPct - a.dropPct)
      .slice(0, 8);
    return delay({ mostSearched, biggestDrops });
  },

  async recommendForBudget(budget, category, priority) {
    const pool = products.filter((p) => p.category === category).map((p) => summarise(p.id)).filter((p) => p.lowestPriceLkr <= budget);
    const ranked = pool.sort((a, b) => {
      if (priority === 'cheapest') return a.lowestPriceLkr - b.lowestPriceLkr;
      if (priority === 'performance') return b.lowestPriceLkr - a.lowestPriceLkr;
      return verdictRank[a.verdict] - verdictRank[b.verdict] || b.lowestPriceLkr - a.lowestPriceLkr;
    });
    return delay(ranked.slice(0, 3));
  },

  async findByCode(code) {
    const c = code.trim().toLowerCase();
    if (!c) return [];
    return delay(products.filter((p) => p.model.toLowerCase().includes(c)).map((p) => summarise(p.id)), 160);
  },

  async assistant(prompt) {
    const q = prompt.toLowerCase();
    const budgetMatch = q.match(/(?:under|below|less than|within|budget of|max)\s*(?:rs\.?|lkr)?\s*([\d,]+)\s*(k)?/);
    let budget = budgetMatch ? parseInt(budgetMatch[1].replace(/,/g, ''), 10) : undefined;
    if (budget && budgetMatch?.[2]) budget *= 1000;
    const cat = catWords.find(([re]) => re.test(q))?.[1];
    const reply = (text: string, list: ProductSummary[]): AssistantReply => ({ text, products: list });

    const cmp = q.match(/compare\s+(.+?)\s+(?:and|vs\.?|with)\s+(.+?)[?.!]*$/);
    if (cmp) {
      const found = [cmp[1], cmp[2]].map((t) => runSearch({ query: t.replace(/samsung s26/, 'galaxy s26') }, 'relevance').items[0]).filter(Boolean);
      if (found.length === 2) {
        const [a, b] = found;
        const cheaper = a.lowestPriceLkr <= b.lowestPriceLkr ? a : b;
        const diff = Math.abs(a.lowestPriceLkr - b.lowestPriceLkr);
        return delay(reply(
          `${a.product.name} starts at ${formatLkr(a.lowestPriceLkr)} and ${b.product.name} at ${formatLkr(b.lowestPriceLkr)} across listed Sri Lankan sellers. ${cheaper.product.name} is ${formatLkr(diff)} cheaper. Figures are from the Pricora demo database.`,
          found,
        ), 450);
      }
      return delay(reply('I do not have both models in the current Pricora database. I cannot guess prices or specs.', []), 380);
    }

    const cheapest = /cheapest|lowest|least/.test(q);
    const tokens = q.replace(/[^a-z0-9 ]/g, ' ').split(' ').filter((t) => t.length > 1 && !/^(find|the|best|for|and|need|under|rs|lkr|in|sri|lanka|a|an|i|to|with|which|has|good|that|my|me|show|cheapest|please|of|is|what|price)$/.test(t) && !/^\d+k?$/.test(t));
    const known = ['laptop', 'phone', 'ssd', 'nvme', 'camera', 'headphones', 'watch', 'gaming', 'programming', 'tb', 'gb'];
    const named = tokens.filter((t) => !known.includes(t) && !/laptops|phones/.test(t));

    let list = runSearch({ category: cat ?? 'all', maxPrice: budget, query: named.length ? named.join(' ') : undefined }, cheapest ? 'price-asc' : 'deal').items;
    if (!list.length && cat) list = runSearch({ category: cat, maxPrice: budget }, cheapest ? 'price-asc' : 'deal').items;
    if (/1tb/.test(q) && /ssd|nvme/.test(q)) list = list.filter((p) => p.product.storage === '1TB');
    if (/gaming|programming/.test(q) && cat === 'laptops') list = list.filter((p) => /RTX|Ultra|M4/.test(Object.values(p.product.specs).join(' ')));
    if (/camera/.test(q) && cat === 'phones') list = [...list].sort((a, b) => b.lowestPriceLkr - a.lowestPriceLkr);
    list = list.slice(0, 3);

    if (!list.length) {
      return delay(reply(`I found no matching listings${budget ? ` under ${formatLkr(budget)}` : ''} in the Pricora database. I only quote stored source records and do not invent prices or stock.`, []), 400);
    }
    const top = list[0];
    const rName = retailerMap().get(top.cheapestRetailerId)?.name ?? 'listed sellers';
    const text = cheapest
      ? `Lowest eligible listing in the database: ${top.product.brand} ${top.product.name}${top.product.storage ? ' ' + top.product.storage : ''} from ${formatLkr(top.lowestPriceLkr)} at ${rName} (${top.storeCount} sellers compared). Demo data.`
      : `Here ${list.length === 1 ? 'is the closest match' : `are ${list.length} verified database matches`}${budget ? ` under ${formatLkr(budget)}` : ''}. ${top.product.brand} ${top.product.name} leads from ${formatLkr(top.lowestPriceLkr)} at ${rName}. All figures come directly from stored source records.`;
    return delay(reply(text, list), 480);
  },

  async adminStats() {
    const r = rng('admin-v2');
    const rets = allRetailers();
    const offs = allOffers();
    const decisions = useApp.getState().matchDecisions;
    const matchQueue: MatchReviewItem[] = seedMatchQueue.map((m) => ({
      ...m,
      status: decisions[m.id] ?? m.status,
    }));
    const crawls = rets.map((ret, i) => {
      const status = i === 6 ? 'degraded' : i === 9 ? 'paused' : 'healthy';
      return {
        retailerId: ret.id,
        retailer: ret.name,
        integrationType: ret.integrationType,
        status: status as 'healthy' | 'degraded' | 'paused',
        listings: offs.filter((o) => o.retailerId === ret.id).length * 29,
        lastRun: new Date(new Date('2026-12-21T08:15:00+05:30').getTime() - Math.floor(r() * 85) * 60000).toISOString(),
        errorRate: Math.round((status === 'degraded' ? 3.8 + r() * 2.5 : r() * 1.1) * 10) / 10,
        matchConfidence: Math.round(91 + r() * 8),
      };
    });
    const rMap = retailerMap();
    const feed = offs.slice(0, 44).filter((_, i) => i % 4 === 0).slice(0, 10).map((o, i) => {
      const from = o.priceLkr;
      const to = Math.round((from * (0.97 + r() * 0.05)) / 500) * 500;
      return { id: `f${i}`, productName: products.find((p) => p.id === o.productId)!.name, retailer: rMap.get(o.retailerId)?.name ?? o.retailerId, from, to, at: o.lastUpdated };
    });
    return delay({
      crawls,
      totals: {
        listings: crawls.reduce((s, c) => s + c.listings, 0),
        products: products.length,
        avgMatchConfidence: Math.round(crawls.reduce((s, c) => s + c.matchConfidence, 0) / crawls.length),
        avgErrorRate: Math.round((crawls.reduce((s, c) => s + c.errorRate, 0) / crawls.length) * 10) / 10,
        missingImages: getMissingMediaVariants().length,
        pendingMatches: matchQueue.filter((m) => m.status === 'pending').length,
      },
      throughput: Array.from({ length: 24 }, (_, i) => ({ t: `${String(i).padStart(2, '0')}:00`, listings: Math.round(420 + r() * 520 + Math.sin(i / 3) * 140), errors: Math.round(r() * 12) })),
      feed,
      matchQueue,
    } satisfies AdminStats, 220);
  },
};
