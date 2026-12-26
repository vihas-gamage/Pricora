import { brandConfig } from '@/config/brand.config';

export const formatLkr = (n: number) => {
  const { symbol, locale, decimals } = brandConfig.currency;
  return `${symbol} ${Number(n).toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
};

export const DEMO_NOW_MS = new Date('2026-12-21T08:30:00+05:30').getTime();

export function hoursSince(iso: string, nowMs = DEMO_NOW_MS) {
  return Math.max(0, (nowMs - new Date(iso).getTime()) / 3_600_000);
}

export function isStaleListing(iso: string, nowMs = DEMO_NOW_MS) {
  return hoursSince(iso, nowMs) > brandConfig.freshness.staleAfterHours;
}

export function timeAgo(iso: string, nowMs = DEMO_NOW_MS) {
  const mins = Math.max(1, Math.round((nowMs - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} ${h === 1 ? 'hour' : 'hours'} ago`;
  const d = Math.round(h / 24);
  return `${d} ${d === 1 ? 'day' : 'days'} ago`;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
