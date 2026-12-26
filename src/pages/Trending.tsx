import { motion } from 'framer-motion';
import { ProductCard, ProductCardSkeleton } from '@/components/features/ProductCard';
import { useTrending } from '@/hooks/queries';
import { RevealItem } from '@/components/ui/Reveal';
import { Sparkline } from '@/components/ui/Sparkline';
import { Link } from 'react-router-dom';
import { formatLkr } from '@/lib/format';

export default function Trending() {
  const { data } = useTrending();
  return (
    <div className="wrap pb-32 pt-28">
      <p className="eyebrow mb-3">Trending in Sri Lanka</p>
      <h1 className="h-section">Most searched. Biggest drops.</h1>
      <p className="mt-3 max-w-xl text-fg2">A drop only counts when the price falls against the recent 45-day high, with a verified in-stock offer. Illustrative data.</p>

      <h2 className="h-card mb-6 mt-16">Biggest genuine price drops</h2>
      <ol className="space-y-3">
        {data?.biggestDrops.map((d, i) => (
          <RevealItem key={d.product.id}>
            <Link to={`/product/${d.product.id}`} className="glass grid items-center gap-4 rounded-[24px] p-4 transition-colors hover:bg-[var(--surface-strong)] sm:grid-cols-[48px_1fr_auto_auto_auto]">
              <span className="price text-[22px] text-fg3 tnum">{i + 1}</span>
              <div className="min-w-0"><p className="truncate text-[18px] font-semibold tracking-[-0.02em]">{d.product.brand} {d.product.name}</p><p className="text-[14px] text-fg3">{d.product.storage} · {d.storeCount} stores</p></div>
              <Sparkline data={d.spark} width={110} height={36} className="hidden sm:block" />
              <div className="text-right"><p className="price text-[20px]">{formatLkr(d.lowestPriceLkr)}</p><p className="text-[13px] text-fg3 line-through tnum">{formatLkr(d.was)}</p></div>
              <motion.span className="rounded-full bg-success/12 px-3 py-1.5 text-[14px] font-semibold text-success tnum">−{d.dropPct.toFixed(1)}%</motion.span>
            </Link>
          </RevealItem>
        )) ?? [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-24 rounded-[24px]" />)}
      </ol>

      <h2 className="h-card mb-6 mt-20">Most searched</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data ? data.mostSearched.map((p, i) => <ProductCard key={p.product.id} item={p} index={i} />) : [0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)}
      </div>
    </div>
  );
}
