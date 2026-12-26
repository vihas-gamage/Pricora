import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CornerDownLeft, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import { useApp } from '@/store/useApp';
import { useDebounced } from '@/hooks/utils';
import { formatLkr, cn } from '@/lib/format';
import { ProductImage } from '@/components/ui/ProductImage';
import { Sparkline } from '@/components/ui/Sparkline';
import { springSoft } from '@/lib/motion';
import { categoryMeta } from '@/data/seed';
import { trackEvent } from '@/lib/analytics';

export function CommandPalette() {
  const open = useApp((s) => s.paletteOpen);
  const setOpen = useApp((s) => s.setPalette);
  const demoMode = useApp((s) => s.demoMode);
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const dq = useDebounced(q, 120);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data = [], isFetching } = useQuery({ queryKey: ['suggest', dq], queryFn: () => api.suggest(dq, 7), enabled: open });

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement).tagName);
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); setOpen(!useApp.getState().paletteOpen); }
      else if (e.key === '/' && !typing) { e.preventDefault(); setOpen(true); }
      else if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [setOpen]);

  useEffect(() => { if (open) { setQ(''); setIdx(0); setTimeout(() => inputRef.current?.focus(), 60); } }, [open]);
  useEffect(() => setIdx(0), [dq]);

  const go = (path: string) => {
    if (q.trim()) trackEvent('search', q.trim());
    setOpen(false);
    nav(path);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, Math.max(data.length - 1, 0))); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (data[idx]) go(`/product/${data[idx].product.id}`); else if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[85] flex flex-col items-center px-4 pt-[10vh] sm:pt-[14vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--bg)_70%,transparent)] backdrop-blur-2xl" onClick={() => setOpen(false)} />
          <motion.div role="dialog" aria-modal="true" aria-label="Search products" initial={{ y: 24, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 12, opacity: 0 }} transition={springSoft}
            className="glass relative w-full max-w-2xl overflow-hidden rounded-[28px]" style={{ background: 'color-mix(in srgb, var(--bg-elevated) 85%, transparent)' }}>
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search size={20} strokeWidth={1.5} className="text-fg3" aria-hidden />
              <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Try iPhone 18 Pro Max, ASUS ROG, 1TB NVMe…" aria-label="Search products" role="combobox" aria-expanded aria-controls="palette-list" aria-activedescendant={data[idx] ? `opt-${data[idx].product.id}` : undefined}
                className="h-16 flex-1 bg-transparent text-[19px] outline-none placeholder:text-fg3" />
              <button onClick={() => setOpen(false)} aria-label="Close search" className="grid h-11 w-11 place-items-center rounded-full text-fg3 hover:bg-surface"><X size={18} strokeWidth={1.5} /></button>
            </div>
            <ul id="palette-list" role="listbox" className="max-h-[56vh] overflow-y-auto p-2">
              {data.map((r, i) => (
                <motion.li key={r.product.id} id={`opt-${r.product.id}`} role="option" aria-selected={i === idx} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...springSoft, delay: i * 0.035 }}>
                  <button onMouseEnter={() => setIdx(i)} onClick={() => go(`/product/${r.product.id}`)} className={cn('flex min-h-[64px] w-full items-center gap-4 rounded-2xl px-3 py-2 text-left transition-colors', i === idx ? 'bg-[var(--surface-strong)]' : '')}>
                    <span className="h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--bg)]"><ProductImage product={r.product} compact /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-[16px] font-medium">{r.product.brand} {r.product.name}</span><span className="block truncate text-[13px] text-fg3">{[r.product.storage, r.product.color].filter(Boolean).join(' · ')} · {r.storeCount} sellers</span></span>
                    <Sparkline data={r.spark} width={64} height={24} className="hidden sm:block" />
                    <span className="price text-[16px]">{formatLkr(r.lowestPriceLkr)}</span>
                  </button>
                </motion.li>
              ))}
              {!data.length && !isFetching && <li className="px-4 py-10 text-center text-fg2">No products match “{q}”. Try a model number like A3409 or a brand.</li>}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[13px] text-fg3">
              <div className="flex flex-wrap gap-2">{categoryMeta.slice(0, 4).map((c) => <button key={c.id} onClick={() => go(`/search?category=${c.id}`)} className="rounded-full border border-line px-3 py-1.5 hover:bg-surface hover:text-fg">{c.label}</button>)}</div>
              <div className="flex items-center gap-3">
                {q.trim() && <button onClick={() => go(`/search?q=${encodeURIComponent(q.trim())}`)} className="inline-flex items-center gap-1 hover:text-fg">All results <ArrowRight size={14} strokeWidth={1.5} /></button>}
                <span className="hidden items-center gap-1 sm:inline-flex"><CornerDownLeft size={14} strokeWidth={1.5} /> open</span>
              </div>
            </div>
          </motion.div>
          {demoMode && <p className="relative mt-4 text-[12px] text-fg3">Demo data</p>}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
