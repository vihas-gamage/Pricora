import type { AnalyticsEvent } from '@/types';

const listeners = new Set<(events: AnalyticsEvent[]) => void>();
const events: AnalyticsEvent[] = [
  { id: 'ev-1', type: 'search', label: 'iPhone 18 Pro Max', meta: { results: 2 }, at: '2026-12-21T07:45:00+05:30' },
  { id: 'ev-2', type: 'product_view', label: 'Apple iPhone 18 Pro Max', meta: { productId: 'apple-iphone-18-pro-max-256gb' }, at: '2026-12-21T07:46:12+05:30' },
  { id: 'ev-3', type: 'affiliate_click', label: 'LuxuryX · Apple iPhone 18 Pro Max', meta: { retailerId: 'luxuryx', priceLkr: 545000 }, at: '2026-12-21T07:48:04+05:30' },
  { id: 'ev-4', type: 'sponsored_click', label: 'Abans · Featured Placement', meta: { retailerId: 'abans' }, at: '2026-12-21T08:02:19+05:30' },
  { id: 'ev-5', type: 'alert_set', label: 'ASUS ROG Strix G16', meta: { targetLkr: 445000 }, at: '2026-12-21T08:11:30+05:30' },
];

let seq = 6;

export function trackEvent(type: AnalyticsEvent['type'], label: string, meta?: Record<string, string | number>) {
  const ev: AnalyticsEvent = {
    id: `ev-${seq++}`,
    type,
    label,
    meta,
    at: new Date().toISOString(),
  };
  events.unshift(ev);
  if (events.length > 200) events.pop();
  listeners.forEach((fn) => fn([...events]));
  return ev;
}

export function getAnalyticsEvents() {
  return [...events];
}

export function subscribeAnalytics(fn: (ev: AnalyticsEvent[]) => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

/** Builds a tracked outbound link with affiliate/source parameters without hiding the target store. */
export function buildTrackedStoreUrl(baseUrl: string, params: { retailerId: string; productId: string; sponsored?: boolean }) {
  try {
    const u = new URL(baseUrl);
    u.searchParams.set('utm_source', 'pricora');
    u.searchParams.set('utm_medium', params.sponsored ? 'sponsored' : 'price_compare');
    u.searchParams.set('utm_campaign', params.productId);
    return u.toString();
  } catch {
    return baseUrl;
  }
}
