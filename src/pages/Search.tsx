import { AnimatePresence, motion } from 'framer-motion';
import { LayoutGrid, List, ScanBarcode, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { useRetailers, useSearch } from '@/hooks/queries';
import { categoryMeta } from '@/data/seed';
import { ProductCard, ProductCardSkeleton } from '@/components/features/ProductCard';
import { SearchBar } from '@/components/features/SearchBar';
import { DualRange, Tabs } from '@/components/ui/Controls';
import { Drawer } from '@/components/ui/Overlays';
import { Button } from '@/components/ui/Button';
import { formatLkr, cn } from '@/lib/format';
import { useMediaQuery } from '@/hooks/utils';
import type { Category, Condition, SearchFilters, SortKey, WarrantyType } from '@/types';
import { EmptyState } from '@/components/ui/EmptyState';

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return <button onClick={onClick} aria-pressed={on} className={cn('min-h-[40px] rounded-full border px-3.5 text-[14px] transition-colors', on ? 'border-transparent bg-[var(--text)] text-[var(--bg)]' : 'border-line text-fg2 hover:text-fg')}>{children}</button>;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="border-t border-line py-5"><legend className="eyebrow mb-3 float-left w-full">{title}</legend><div className="clear-both">{children}</div></fieldset>;
}

function BarcodeSearch() {
  const [code, setCode] = useState('');
  const { data } = useQuery({ queryKey: ['code', code], queryFn: () => api.findByCode(code), enabled: code.trim().length >= 3 });
  return (
    <div className="glass mb-6 rounded-[24px] p-4">
      <label className="flex items-center gap-3"><ScanBarcode size={20} strokeWidth={1.5} className="text-fg3" />
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Model number or barcode, e.g. A3409 (iPhone 18 Pro Max)" aria-label="Model number or barcode" className="h-10 flex-1 bg-transparent text-[16px] outline-none placeholder:text-fg3" /></label>
      {data && <div className="mt-3 flex flex-wrap gap-2">{data.length ? data.map((d) => <Button key={d.product.id} to={`/product/${d.product.id}`} variant="secondary" size="sm">{d.product.brand} {d.product.name} {d.product.storage} · {d.product.model}</Button>) : <p className="text-[14px] text-fg2">No product with that model number.</p>}</div>}
    </div>
  );
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = (params.get('category') as Category | null) ?? 'all';
  const [brands, setBrands] = useState<string[]>([]);
  const [range, setRange] = useState<[number, number] | null>(null);
  const [condition, setCondition] = useState<Condition | 'any'>('any');
  const [warranty, setWarranty] = useState<WarrantyType | 'any'>('any');
  const [inStockOnly, setInStock] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [stores, setStores] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>('relevance');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [open, setOpen] = useState(false);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const { data: retailers = [] } = useRetailers();

  const filters: SearchFilters = useMemo(() => ({ query: q, category, brands, minPrice: range?.[0], maxPrice: range?.[1], condition, warranty, inStockOnly, verifiedOnly, retailerIds: stores }), [q, category, brands, range, condition, warranty, inStockOnly, verifiedOnly, stores]);
  const { data, isLoading } = useSearch(filters, sort);
  const lo = data?.priceMin ?? 0, hi = data?.priceMax ?? 1000000;
  const cur: [number, number] = range ?? [lo, hi];
  const toggle = <T,>(arr: T[], v: T, set: (a: T[]) => void) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const reset = () => { setBrands([]); setRange(null); setCondition('any'); setWarranty('any'); setInStock(false); setVerifiedOnly(false); setStores([]); };

  const panel = (
    <div>
      <Group title="Brand"><div className="flex flex-wrap gap-2">{data?.brands.map((b) => <Chip key={b} on={brands.includes(b)} onClick={() => toggle(brands, b, setBrands)}>{b}</Chip>)}</div></Group>
      <Group title="Price"><DualRange label="Price" min={lo} max={hi} lo={Math.max(cur[0], lo)} hi={Math.min(cur[1], hi)} step={5000} onChange={(a, b) => setRange([a, b])} />
        <div className="mt-2 flex justify-between text-[13px] text-fg2 tnum"><span>{formatLkr(Math.max(cur[0], lo))}</span><span>{formatLkr(Math.min(cur[1], hi))}</span></div></Group>
      <Group title="Condition"><div className="flex gap-2">{(['any', 'new', 'refurbished'] as const).map((c) => <Chip key={c} on={condition === c} onClick={() => setCondition(c)}>{c === 'any' ? 'Any' : c === 'new' ? 'New' : 'Refurbished'}</Chip>)}</div></Group>
      <Group title="Warranty"><div className="flex flex-wrap gap-2">{(['any', 'official', 'seller'] as const).map((c) => <Chip key={c} on={warranty === c} onClick={() => setWarranty(c)}>{c === 'any' ? 'Any' : c === 'official' ? 'Official agent' : 'Seller'}</Chip>)}</div></Group>
      <Group title="Availability & trust">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[15px]"><input type="checkbox" checked={inStockOnly} onChange={(e) => setInStock(e.target.checked)} className="h-5 w-5" /> In stock only</label>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[15px]"><input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="h-5 w-5" /> Verified / high-trust sellers only</label>
      </Group>
      <Group title="Store"><div className="flex flex-wrap gap-2">{retailers.map((r) => <Chip key={r.id} on={stores.includes(r.id)} onClick={() => toggle(stores, r.id, setStores)}>{r.name}</Chip>)}</div></Group>
      <Button variant="ghost" onClick={reset} className="mt-2">Reset filters</Button>
    </div>
  );

  return (
    <div className="wrap pb-32 pt-28">
      <h1 className="h-section">{q ? <>Results for “{q}”</> : category !== 'all' ? categoryMeta.find((c) => c.id === category)?.label : 'All electronics'}</h1>
      <p className="mt-2 text-[15px] text-fg2">{data ? `${data.total} products` : 'Searching…'} · Illustrative data</p>
      <div className="mt-8 max-w-2xl"><SearchBar initial={q} key={q} /></div>
      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
        <Chip on={category === 'all'} onClick={() => { params.delete('category'); setParams(params); }}>All</Chip>
        {categoryMeta.map((c) => <Chip key={c.id} on={category === c.id} onClick={() => { params.set('category', c.id); setParams(params); }}>{c.label}</Chip>)}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[280px_1fr]">
        {desktop && <aside aria-label="Filters" className="sticky top-24 h-fit max-h-[calc(100vh-7rem)] overflow-y-auto pr-2 no-scrollbar">{panel}</aside>}
        <div>
          <BarcodeSearch />
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            {!desktop ? <Button variant="secondary" size="sm" onClick={() => setOpen(true)} icon={<SlidersHorizontal size={16} strokeWidth={1.5} />}>Filters</Button> : <span />}
            <div className="flex items-center gap-3">
              <label className="sr-only" htmlFor="sort">Sort</label>
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="glass h-10 rounded-full bg-transparent px-4 text-[14px] outline-none">
                <option value="relevance">Relevance</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="deal">Best deals</option>
              </select>
              <Tabs layoutId="view" value={view} onChange={setView} tabs={[{ id: 'grid', label: 'Grid' }, { id: 'list', label: 'List' }]} className="hidden sm:inline-flex" />
              <button className="glass grid h-10 w-10 place-items-center rounded-full sm:hidden" onClick={() => setView(view === 'grid' ? 'list' : 'grid')} aria-label="Toggle view">{view === 'grid' ? <List size={18} strokeWidth={1.5} /> : <LayoutGrid size={18} strokeWidth={1.5} />}</button>
            </div>
          </div>
          <motion.div layout className={cn('grid gap-4', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1')} aria-live="polite">
            {isLoading && Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} view={view} />)}
            <AnimatePresence mode="popLayout">{data?.items.map((it, i) => <ProductCard key={it.product.id} item={it} view={view} index={i} />)}</AnimatePresence>
          </motion.div>
          {data && !data.items.length && <EmptyState title="No matches" body="Try a different spelling, a broader price range or fewer filters." action={<Button onClick={() => { reset(); params.delete('q'); params.delete('category'); setParams(params); }}>Clear everything</Button>} />}
        </div>
      </div>
      <Drawer open={open && !desktop} onClose={() => setOpen(false)} title="Filters" side="left">{panel}</Drawer>
    </div>
  );
}
