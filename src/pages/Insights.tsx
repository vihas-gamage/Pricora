import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDeal, useHistory, useSearch } from '@/hooks/queries';
import { Tabs } from '@/components/ui/Controls';
import { Skeleton } from '@/components/ui/Glass';
import { CountUp } from '@/components/ui/PriceTag';
import { DealBadge, IllustrativeLabel } from '@/components/ui/Pills';
import { DealGauge } from '@/components/ui/DealGauge';
import { formatLkr } from '@/lib/format';
import type { HistoryRange } from '@/types';

const PriceChart = lazy(() => import('@/components/ui/PriceChart'));

export default function Insights() {
  const { data } = useSearch({ category: 'all' }, 'relevance');
  const [id, setId] = useState('apple-iphone-18-pro-max-256gb');
  const [range, setRange] = useState<HistoryRange>('1Y');
  const { data: hist } = useHistory(id, range);
  const { data: deal } = useDeal(id);
  const prices = hist?.map((h) => h.lowestPriceLkr) ?? [];
  const stats = prices.length ? { min: Math.min(...prices), max: Math.max(...prices), avg: prices.reduce((a, b) => a + b, 0) / prices.length, change: ((prices[prices.length - 1] - prices[0]) / prices[0]) * 100 } : null;
  return (
    <div className="wrap pb-32 pt-28">
      <p className="eyebrow mb-3">Price history explorer</p>
      <h1 className="h-section">Know if today is a good day.</h1>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <label className="block min-w-[260px]"><span className="sr-only">Product</span>
          <select value={id} onChange={(e) => setId(e.target.value)} className="glass h-12 w-full rounded-2xl bg-transparent px-4 text-[16px] outline-none">
            {data?.items.map((i) => <option key={i.product.id} value={i.product.id}>{i.product.brand} {i.product.name} {i.product.storage ?? ''}</option>)}
          </select></label>
        <Tabs layoutId="insights-range" value={range} onChange={setRange} tabs={(['1M', '3M', '6M', '1Y', 'All'] as HistoryRange[]).map((r) => ({ id: r, label: r }))} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="glass rounded-[32px] p-6 md:p-8">
          <Suspense fallback={<Skeleton className="h-[400px]" />}>{hist && <PriceChart data={hist} height={400} />}</Suspense>
          <IllustrativeLabel className="mt-3 block" />
        </div>
        <div className="glass rounded-[32px] p-6 md:p-8">
          {deal ? (<>
            <DealBadge verdict={deal.verdict} pulse />
            <div className="flex justify-center py-4"><DealGauge current={deal.currentPriceLkr} typical={deal.typicalPriceLkr} verdict={deal.verdict} /></div>
            <p className="text-fg2">{deal.summary}</p>
            <Link to={`/product/${id}`} className="mt-5 inline-block text-[15px] font-medium underline-offset-4 hover:underline">View offers →</Link>
          </>) : <Skeleton className="h-64" />}
        </div>
      </div>
      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[['Lowest', stats.min], ['Highest', stats.max], ['Average', stats.avg]].map(([l, v]) => (
            <div key={l as string} className="glass rounded-[24px] p-5"><p className="text-[13px] text-fg3">{l as string}</p><p className="price mt-1 text-[22px]"><CountUp key={`${id}${range}${l}`} to={v as number} format={formatLkr} duration={0.9} /></p></div>
          ))}
          <div className="glass rounded-[24px] p-5"><p className="text-[13px] text-fg3">Change over range</p><p className={`price mt-1 text-[22px] ${stats.change <= 0 ? 'text-success' : 'text-warning'}`}>{stats.change > 0 ? '+' : ''}{stats.change.toFixed(1)}%</p></div>
        </div>
      )}
    </div>
  );
}
