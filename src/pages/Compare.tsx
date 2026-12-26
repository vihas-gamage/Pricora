import { motion } from 'framer-motion';
import { Plus, Trophy, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts, useSearch } from '@/hooks/queries';
import { useApp } from '@/store/useApp';
import { formatLkr, cn } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { DealBadge } from '@/components/ui/Pills';
import { ProductImage } from '@/components/ui/ProductImage';
import { Tabs } from '@/components/ui/Controls';
import { EmptyState } from '@/components/ui/EmptyState';
import { springSoft, easeApple } from '@/lib/motion';
import type { ProductSummary } from '@/types';

const HIGHER = /battery|read|write|endurance|cache|cores|memory|capacity|output|sensor|driver|ram|resolution/i;
const LOWER = /weight/i;
const num = (s: string) => { const m = s.replace(/,/g, '').match(/[\d.]+/); return m ? parseFloat(m[0]) : NaN; };

function winners(items: ProductSummary[], key: string) {
  const vals = items.map((i) => num(i.product.specs[key] ?? ''));
  if (vals.some(Number.isNaN) || new Set(vals).size < 2) return new Set<number>();
  const best = LOWER.test(key) ? Math.min(...vals) : HIGHER.test(key) ? Math.max(...vals) : NaN;
  if (Number.isNaN(best)) return new Set<number>();
  return new Set(vals.map((v, i) => (v === best ? i : -1)).filter((i) => i >= 0));
}

export default function Compare() {
  const ids = useApp((s) => s.compare);
  const toggle = useApp((s) => s.toggleCompare);
  const push = useApp((s) => s.pushToast);
  const { data: items = [] } = useProducts(ids);
  const { data: all } = useSearch({ category: items[0]?.product.category ?? 'all' }, 'price-asc');
  const [over, setOver] = useState(false);
  const [pri, setPri] = useState<'value' | 'price'>('value');

  const add = (id: string) => { if (!toggle(id) ) push({ title: 'Compare tray is full', body: 'Remove a product to add another.' }); };
  const onDrop = (e: React.DragEvent) => { e.preventDefault(); setOver(false); const id = e.dataTransfer.getData('text/plain'); if (id && !ids.includes(id)) add(id); };

  const keys = [...new Set(items.flatMap((i) => Object.keys(i.product.specs)))];
  const lowest = items.length ? Math.min(...items.map((i) => i.lowestPriceLkr)) : 0;
  const rank = { excellent: 0, good: 1, wait: 2 } as const;
  const pick = [...items].sort((a, b) => (pri === 'price' ? a.lowestPriceLkr - b.lowestPriceLkr : rank[a.verdict] - rank[b.verdict] || a.lowestPriceLkr - b.lowestPriceLkr))[0];

  const cols = `repeat(${Math.max(items.length, 1)}, minmax(190px, 1fr))`;

  return (
    <div className="wrap pb-32 pt-28">
      <p className="eyebrow mb-3">Compare</p>
      <h1 className="h-section">Side by side.</h1>
      <p className="mt-3 max-w-xl text-fg2">Up to four products. Drag from the shelf into the tray, or tap to add.</p>

      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={onDrop}
        className={cn('mt-10 flex min-h-[96px] items-center gap-3 rounded-[28px] border border-dashed p-4 transition-colors duration-300', over ? 'border-[var(--accent-b)] bg-[var(--surface-strong)]' : 'border-line')} role="region" aria-label="Comparison tray">
        {items.map((i) => (
          <motion.div layout key={i.product.id} transition={springSoft} className="glass flex items-center gap-3 rounded-2xl py-2 pl-2 pr-3">
            <span className="h-12 w-14 overflow-hidden rounded-xl bg-[var(--bg)]"><ProductImage product={i.product} compact /></span>
            <span className="text-[14px] font-medium">{i.product.name}<span className="block text-[12px] text-fg3">{i.product.storage}</span></span>
            <button onClick={() => toggle(i.product.id)} aria-label={`Remove ${i.product.name}`} className="grid h-8 w-8 place-items-center rounded-full text-fg3 hover:bg-surface"><X size={16} strokeWidth={1.5} /></button>
          </motion.div>
        ))}
        {items.length < 4 && <span className="text-[14px] text-fg3">{items.length ? 'Drop another product here' : 'Drop products here'}</span>}
      </div>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-2" aria-label="Product shelf">
        {all?.items.slice(0, 24).map((s) => (
          <button key={s.product.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', s.product.id)} onClick={() => add(s.product.id)} disabled={ids.includes(s.product.id)}
            className="glass flex min-h-[44px] shrink-0 items-center gap-2 rounded-full py-2 pl-4 pr-3 text-[14px] disabled:opacity-40">{s.product.brand} {s.product.name} {s.product.storage}<Plus size={16} strokeWidth={1.5} /></button>
        ))}
      </div>

      {items.length < 2 ? (
        <EmptyState title="Pick at least two products" body="Add products from the shelf above, or from any product card, to see them side by side." action={<Button to="/search">Browse products</Button>} />
      ) : (
        <>
          <div className="mt-10 overflow-x-auto pb-4">
            <div className="min-w-max">
              <div className="grid gap-4" style={{ gridTemplateColumns: `140px ${cols}` }}>
                <div />
                {items.map((i, c) => (
                  <motion.div key={i.product.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: easeApple, delay: c * 0.12 }} className="glass rounded-[28px] p-4 text-center">
                    <div className="mx-auto h-32 w-full overflow-hidden rounded-2xl bg-[var(--bg-elevated)]"><ProductImage product={i.product} compact /></div>
                    <Link to={`/product/${i.product.id}`} className="mt-2 block text-[17px] font-semibold tracking-[-0.02em] hover:underline">{i.product.brand} {i.product.name}</Link>
                    <p className="text-[13px] text-fg3">{i.product.storage}</p>
                  </motion.div>
                ))}
                {[
                  { label: 'Lowest price', cell: (i: ProductSummary) => <span className="price text-[19px]">{formatLkr(i.lowestPriceLkr)}</span>, win: (i: ProductSummary) => i.lowestPriceLkr === lowest },
                  { label: 'Stores', cell: (i: ProductSummary) => <span className="tnum">{i.storeCount}</span>, win: (i: ProductSummary) => i.storeCount === Math.max(...items.map((x) => x.storeCount)) },
                  { label: 'Deal', cell: (i: ProductSummary) => <DealBadge verdict={i.verdict} />, win: (i: ProductSummary) => i.verdict === 'excellent' },
                  ...keys.map((k) => ({ label: k, cell: (i: ProductSummary) => <span>{i.product.specs[k] ?? '–'}</span>, win: (i: ProductSummary) => winners(items, k).has(items.indexOf(i)) })),
                ].map((row, r) => (
                  <div key={row.label} className="contents">
                    <div className="flex items-center py-3 text-[14px] text-fg2">{row.label}</div>
                    {items.map((i, c) => (
                      <motion.div key={i.product.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: easeApple, delay: 0.3 + c * 0.14 + r * 0.02 }}
                        className={cn('flex items-center justify-center rounded-2xl px-3 py-3 text-center text-[15px]', row.win(i) ? 'bg-success/10 text-success ring-1 ring-success/25' : 'bg-surface')}>
                        {row.cell(i)}
                      </motion.div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {pick && (
            <motion.div initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: easeApple }} className="glass relative mt-10 overflow-hidden rounded-[32px] p-8 md:p-10">
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="max-w-xl">
                  <p className="eyebrow mb-3 flex items-center gap-2"><Trophy size={14} strokeWidth={1.5} /> Best value for you</p>
                  <h2 className="h-section">{pick.product.brand} {pick.product.name} {pick.product.storage}</h2>
                  <p className="mt-4 text-fg2">{pri === 'price'
                    ? `It has the lowest starting price in this group at ${formatLkr(pick.lowestPriceLkr)}.`
                    : `It has the strongest deal verdict in this group (${pick.verdict === 'excellent' ? 'excellent' : pick.verdict === 'good' ? 'good' : 'wait for a deal'}) at ${formatLkr(pick.lowestPriceLkr)}, with ${pick.storeCount} stores listing it.`} Based on illustrative data.</p>
                </div>
                <div className="flex flex-col items-start gap-4">
                  <Tabs layoutId="pri2" value={pri} onChange={setPri} tabs={[{ id: 'value', label: 'Best deal' }, { id: 'price', label: 'Lowest price' }]} />
                  <Button to={`/product/${pick.product.id}`}>View offers</Button>
                </div>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
