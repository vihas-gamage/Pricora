import { motion } from 'framer-motion';
import { GitCompareArrows, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ProductSummary } from '@/types';
import { formatLkr, cn, timeAgo } from '@/lib/format';
import { useApp } from '@/store/useApp';
import { DealBadge } from '@/components/ui/Pills';
import { ProductImage } from '@/components/ui/ProductImage';
import { Sparkline } from '@/components/ui/Sparkline';
import { TiltCard } from '@/components/ui/Glass';
import { springSnappy } from '@/lib/motion';

export function ProductCard({ item, view = 'grid', index = 0 }: { item: ProductSummary; view?: 'grid' | 'list'; index?: number }) {
  const { product: p } = item;
  const wished = useApp((s) => s.wishlist.includes(p.id));
  const toggleWish = useApp((s) => s.toggleWishlist);
  const inCompare = useApp((s) => s.compare.includes(p.id));
  const toggleCompare = useApp((s) => s.toggleCompare);
  const push = useApp((s) => s.pushToast);
  const list = view === 'list';
  const title = `${p.brand} ${p.name}`;
  const sub = [p.storage, p.availableColors.length > 1 ? `${p.availableColors.length} colours` : p.color].filter(Boolean).join(' · ');

  const onCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!toggleCompare(p.id)) push({ title: 'Compare tray is full', body: 'Remove a product to add another. Up to 4 at once.' });
  };

  return (
    <motion.div layout="position" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 8) * 0.05 }}>
      <TiltCard className="rounded-[28px]">
        <Link to={`/product/${p.id}`} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', p.id)} className={cn('glass group relative flex h-full overflow-hidden rounded-[28px] p-4 transition-colors duration-300 hover:bg-[var(--surface-strong)]', list ? 'flex-row items-center gap-5' : 'flex-col')}>
          <motion.div layoutId={`img-${p.id}`} transition={{ type: 'spring', stiffness: 170, damping: 22 }} className={cn('relative overflow-hidden rounded-[20px] bg-[var(--bg-elevated)]', list ? 'h-28 w-28 shrink-0 sm:h-32 sm:w-40' : 'aspect-[5/4] w-full')}>
            <ProductImage product={p} compact={list} />
          </motion.div>
          <div className={cn('flex min-w-0 flex-1 flex-col', list ? '' : 'pt-4')}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] text-fg3">{p.brand} · {p.model}</p>
                <motion.h3 layoutId={`title-${p.id}`} transition={{ type: 'spring', stiffness: 170, damping: 22 }} className="truncate text-[19px] font-semibold tracking-[-0.02em] leading-tight">{p.name}</motion.h3>
                {sub && <p className="mt-0.5 truncate text-[14px] text-fg2">{sub}</p>}
              </div>
              <DealBadge verdict={item.verdict} className="hidden xl:inline-flex" />
            </div>
            {p.availableColors.length > 1 && (
              <div className="mt-2.5 flex items-center gap-1.5" aria-label="Available colours">
                {p.availableColors.slice(0, 5).map((c) => (
                  <span key={c.colourKey} title={c.name} className="h-3 w-3 rounded-full ring-1 ring-white/25" style={{ background: c.hex }} />
                ))}
              </div>
            )}
            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-[12px] text-fg3">From</p>
                <p className="price text-[22px] leading-none" aria-label={`Lowest price ${formatLkr(item.lowestPriceLkr)}`}>{formatLkr(item.lowestPriceLkr)}</p>
                <p className="mt-1.5 text-[12px] text-fg3">{item.storeCount} sellers · {timeAgo(item.lastUpdated)}</p>
              </div>
              <Sparkline data={item.spark} width={84} height={34} />
            </div>
            <div className="mt-3 xl:hidden"><DealBadge verdict={item.verdict} /></div>
          </div>
          <div className="absolute right-3 top-3 flex gap-1.5">
            <motion.button whileTap={{ scale: 0.85 }} transition={springSnappy} onClick={(e) => { e.preventDefault(); toggleWish(p.id); }} aria-label={wished ? `Remove ${title} from wishlist` : `Save ${title}`} aria-pressed={wished}
              className={cn('glass grid h-11 w-11 place-items-center rounded-full', wished ? 'text-[#FF5C93]' : 'text-fg2')}>
              <Heart size={18} strokeWidth={1.5} fill={wished ? 'currentColor' : 'none'} />
            </motion.button>
            <motion.button whileTap={{ scale: 0.85 }} transition={springSnappy} onClick={onCompare} aria-label={inCompare ? `Remove ${title} from compare` : `Compare ${title}`} aria-pressed={inCompare}
              className={cn('glass grid h-11 w-11 place-items-center rounded-full', inCompare ? 'text-accent-b' : 'text-fg2')} style={inCompare ? { color: 'var(--accent-b)' } : undefined}>
              <GitCompareArrows size={18} strokeWidth={1.5} />
            </motion.button>
          </div>
        </Link>
      </TiltCard>
    </motion.div>
  );
}

export function ProductCardSkeleton({ view = 'grid' }: { view?: 'grid' | 'list' }) {
  return (
    <div className={cn('glass overflow-hidden rounded-[28px] p-4', view === 'list' && 'flex items-center gap-5')}>
      <div className={cn('skeleton', view === 'list' ? 'h-28 w-28 shrink-0' : 'aspect-[5/4] w-full rounded-[20px]')} />
      <div className={cn('flex-1 space-y-3', view === 'grid' && 'pt-4')}>
        <div className="skeleton h-3 w-16" /><div className="skeleton h-5 w-3/4" /><div className="skeleton h-7 w-1/2" />
      </div>
    </div>
  );
}
