import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { categoryMeta } from '@/data/seed';
import { RangeSlider, Tabs } from '@/components/ui/Controls';
import { ProductCard, ProductCardSkeleton } from '@/components/features/ProductCard';
import { formatLkr } from '@/lib/format';
import type { Category } from '@/types';
import { CountUp } from '@/components/ui/PriceTag';
import { useOffers, useSearch } from '@/hooks/queries';

const budgets: Record<Category, [number, number, number]> = {
  phones: [80000, 500000, 200000], laptops: [150000, 800000, 400000], components: [20000, 350000, 100000], gaming: [30000, 300000, 100000],
  headphones: [40000, 130000, 80000], cameras: [100000, 800000, 300000], watches: [80000, 160000, 120000], accessories: [10000, 60000, 30000],
};

/** "Best product for my budget" wizard. */
export function BudgetWizard() {
  const [cat, setCat] = useState<Category>('phones');
  const [budget, setBudget] = useState(200000);
  const [pri, setPri] = useState<'value' | 'performance' | 'cheapest'>('value');
  const [min, max] = budgets[cat];
  const b = Math.min(Math.max(budget, min), max);
  const { data, isFetching } = useQuery({ queryKey: ['budget', cat, b, pri], queryFn: () => api.recommendForBudget(b, cat, pri), placeholderData: (p) => p });
  return (
    <section id="budget" className="section-pad" aria-labelledby="budget-h">
      <div className="wrap">
        <p className="eyebrow mb-4">Best product for my budget</p>
        <h2 id="budget-h" className="h-section max-w-3xl">Tell us the budget. We find the best fit.</h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-[380px_1fr]">
          <div className="glass space-y-7 rounded-[32px] p-7">
            <div>
              <p className="mb-3 text-[14px] text-fg2">Category</p>
              <div className="flex flex-wrap gap-2">
                {categoryMeta.map((c) => <button key={c.id} onClick={() => { setCat(c.id); setBudget(budgets[c.id][2]); }} aria-pressed={cat === c.id} className={`min-h-[40px] rounded-full border px-4 text-[14px] transition-colors ${cat === c.id ? 'border-transparent bg-accent-grad text-white' : 'border-line text-fg2 hover:text-fg'}`}>{c.label}</button>)}
              </div>
            </div>
            <div>
              <div className="mb-1 flex items-baseline justify-between"><p className="text-[14px] text-fg2">Budget</p><p className="price text-[24px]">{formatLkr(b)}</p></div>
              <RangeSlider label="Budget" value={b} onChange={setBudget} min={min} max={max} step={5000} format={formatLkr} />
            </div>
            <div>
              <p className="mb-3 text-[14px] text-fg2">What matters most</p>
              <Tabs layoutId="pri" value={pri} onChange={setPri} tabs={[{ id: 'value', label: 'Value' }, { id: 'performance', label: 'Performance' }, { id: 'cheapest', label: 'Cheapest' }]} />
            </div>
          </div>
          <div className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-live="polite">
            {!data || (isFetching && !data.length) ? [0, 1, 2].map((i) => <ProductCardSkeleton key={i} />) : null}
            <AnimatePresence mode="popLayout">
              {data?.map((d, i) => <ProductCard key={d.product.id} item={d} index={i} />)}
            </AnimatePresence>
            {data && !data.length && <p className="col-span-full rounded-3xl border border-dashed border-line p-10 text-center text-fg2">Nothing in this category fits that budget. Try raising it a little.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Savings calculator: cheapest vs most expensive eligible offer. */
export function SavingsCalculator() {
  const { data } = useSearch({ category: 'all' }, 'price-desc');
  const [id, setId] = useState('apple-iphone-18-pro-max-256gb');
  const [qty, setQty] = useState(1);
  const { data: offers } = useOffers(id);
  const pool = (offers ?? []).filter((o) => o.condition === 'new' && o.inStock);
  const lo = pool.length ? Math.min(...pool.map((o) => o.priceLkr)) : 0;
  const hi = pool.length ? Math.max(...pool.map((o) => o.priceLkr)) : 0;
  const save = (hi - lo) * qty;
  return (
    <section id="savings" className="section-pad" aria-labelledby="sav-h">
      <div className="wrap">
        <div className="glass relative overflow-hidden rounded-[36px] p-8 md:p-14">
          <p className="eyebrow mb-4">Savings calculator</p>
          <h2 id="sav-h" className="h-section max-w-2xl">See what the right store is worth.</h2>
          <div className="mt-10 grid items-end gap-8 md:grid-cols-[1fr_1fr]">
            <div className="space-y-6">
              <label className="block"><span className="mb-2 block text-[14px] text-fg2">Product</span>
                <select value={id} onChange={(e) => setId(e.target.value)} className="h-12 w-full rounded-2xl border border-line bg-[var(--bg-elevated)] px-4 text-[16px] outline-none focus:border-[var(--accent-a)]">
                  {data?.items.map((i) => <option key={i.product.id} value={i.product.id}>{i.product.brand} {i.product.name} {i.product.storage ?? ''}</option>)}
                </select></label>
              <div><div className="flex justify-between text-[14px] text-fg2"><span>Quantity</span><span className="tnum text-fg">{qty}</span></div>
                <RangeSlider label="Quantity" value={qty} onChange={setQty} min={1} max={10} step={1} format={(n) => `${n}`} /></div>
              <p className="text-[13px] text-fg3">Compares the cheapest and the most expensive new, in-stock offer. Illustrative data.</p>
            </div>
            <div>
              <p className="text-[15px] text-fg2">You save</p>
              <p className="price text-gradient text-[clamp(2.5rem,7vw,4.5rem)] leading-none" key={`${id}-${qty}`}><CountUp to={save} format={formatLkr} duration={1.2} /></p>
              <p className="mt-3 text-[14px] text-fg2 tnum">Cheapest {formatLkr(lo)} · Highest {formatLkr(hi)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

