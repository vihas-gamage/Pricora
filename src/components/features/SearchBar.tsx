import { motion } from 'framer-motion';
import { ScanBarcode, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/store/useApp';
import { useReducedMotion } from '@/hooks/utils';
import { cn } from '@/lib/format';

const EXAMPLES = ['iPhone 18 Pro Max', 'ASUS ROG laptop', '1TB NVMe SSD', 'Sony WH-1000XM6', 'PlayStation 5 Pro'];

/** Typing placeholder that rotates example queries. */
function useTypedPlaceholder(active: boolean) {
  const reduce = useReducedMotion();
  const [text, setText] = useState(EXAMPLES[0]);
  useEffect(() => {
    if (!active || reduce) { setText(EXAMPLES[0]); return; }
    let i = 0, c = 0, del = false, t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const w = EXAMPLES[i];
      c += del ? -1 : 1;
      setText(w.slice(0, c));
      let wait = del ? 28 : 70;
      if (!del && c === w.length) { del = true; wait = 1500; }
      else if (del && c === 0) { del = false; i = (i + 1) % EXAMPLES.length; wait = 350; }
      t = setTimeout(tick, wait);
    };
    t = setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, [active, reduce]);
  return text;
}

/** SearchBar: giant glass bar that glows on focus. Opens the command palette with / or Cmd/Ctrl+K; Enter searches. */
export function SearchBar({ large = false, initial = '' }: { large?: boolean; initial?: string }) {
  const [q, setQ] = useState(initial);
  const [focus, setFocus] = useState(false);
  const nav = useNavigate();
  const setPalette = useApp((s) => s.setPalette);
  const ph = useTypedPlaceholder(!focus && !q);
  const submit = (e: React.FormEvent) => { e.preventDefault(); nav(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : '/search'); };
  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <motion.div animate={{ boxShadow: focus ? '0 0 0 1.5px rgba(124,92,255,0.8), 0 0 70px -6px rgba(124,92,255,0.5), 0 0 110px -10px rgba(45,212,255,0.35)' : '0 0 0 0 rgba(124,92,255,0)' }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className={cn('glass flex items-center gap-3 rounded-full', large ? 'h-[72px] pl-7 pr-3 sm:h-20' : 'h-14 pl-5 pr-2')}>
        <Search size={large ? 24 : 20} strokeWidth={1.5} className="shrink-0 text-fg3" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} placeholder={ph || ' '} aria-label="Search products or enter a model number"
          className={cn('min-w-0 flex-1 bg-transparent outline-none placeholder:text-fg3', large ? 'text-[19px] sm:text-[22px]' : 'text-[17px]')} />
        <kbd className="hidden rounded-lg border border-line px-2 py-1 text-[12px] text-fg3 md:block">/</kbd>
        <button type="button" onClick={() => setPalette(true)} aria-label="Open quick search" className="hidden h-11 w-11 place-items-center rounded-full text-fg3 hover:bg-surface hover:text-fg sm:grid"><ScanBarcode size={20} strokeWidth={1.5} /></button>
        <button type="submit" className={cn('bg-accent-grad grid shrink-0 place-items-center rounded-full text-white shadow-[0_8px_30px_-8px_rgba(124,92,255,0.7)]', large ? 'h-14 w-14 sm:h-16 sm:w-16' : 'h-11 w-11')} aria-label="Search">
          <Search size={20} strokeWidth={1.75} />
        </button>
      </motion.div>
    </form>
  );
}
