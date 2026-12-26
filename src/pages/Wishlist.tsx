import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { api } from '@/services';
import { useApp } from '@/store/useApp';
import { ProductCard } from '@/components/features/ProductCard';
import { ChannelToggles } from '@/components/features/AlertPanel';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { formatLkr } from '@/lib/format';
import { ProductImage } from '@/components/ui/ProductImage';
import { springSoft } from '@/lib/motion';

export default function Wishlist() {
  const ids = useApp((s) => s.wishlist);
  const alerts = useApp((s) => s.alerts);
  const removeAlert = useApp((s) => s.removeAlert);
  const { data = [] } = useQuery({ queryKey: ['wish', ids], queryFn: () => api.getProducts(ids), enabled: ids.length > 0 });
  return (
    <div className="wrap pb-32 pt-28">
      <p className="eyebrow mb-3">Wishlist and alerts</p>
      <h1 className="h-section">Saved, and watching.</h1>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          {!ids.length ? (
            <EmptyState title="Nothing saved yet" body="Tap the heart on any product to save it. Set a target price and Pricora will watch it for you." action={<Button to="/search">Find products</Button>} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {data.map((d, i) => {
                  const a = alerts.find((x) => x.productId === d.product.id);
                  return (
                    <motion.div layout key={d.product.id} exit={{ opacity: 0, scale: 0.9 }} transition={springSoft}>
                      <ProductCard item={d} index={i} />
                      <p className="mt-2 px-2 text-[14px] text-fg2">{a ? <>Alert at <span className="price">{formatLkr(a.targetPriceLkr)}</span> · <button onClick={() => removeAlert(d.product.id)} className="underline-offset-4 hover:underline">remove</button></> : <Link to={`/product/${d.product.id}`} className="underline-offset-4 hover:underline">Set a target price</Link>}</p>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
        <aside className="space-y-6">
          <div className="glass rounded-[28px] p-6"><h2 className="h-card mb-3">Notify me by</h2><ChannelToggles />
            <p className="mt-3 px-3 text-[12px] text-fg3">Channel settings are a front-end preview. Delivery arrives with the notification service.</p></div>
          <div className="glass rounded-[28px] p-6">
            <h2 className="h-card mb-4">Active alerts</h2>
            {alerts.length ? <ul className="space-y-3">{alerts.map((a) => {
              const p = data.find((d) => d.product.id === a.productId);
              return p ? <li key={a.id} className="flex items-center gap-3"><span className="h-11 w-12 overflow-hidden rounded-xl bg-[var(--bg)]"><ProductImage product={p.product} compact /></span>
                <span className="min-w-0 flex-1 text-[14px]"><span className="block truncate font-medium">{p.product.name}</span><span className="text-fg3 tnum">≤ {formatLkr(a.targetPriceLkr)}</span></span>
                <button onClick={() => removeAlert(a.productId)} aria-label="Remove alert" className="text-fg3 hover:text-danger"><Trash2 size={17} strokeWidth={1.5} /></button></li> : null;
            })}</ul> : <p className="text-[14px] text-fg2">No alerts yet.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
