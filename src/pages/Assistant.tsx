import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/services';
import { ProductCard } from '@/components/features/ProductCard';
import type { ProductSummary } from '@/types';
import { cn } from '@/lib/format';
import { springSoft } from '@/lib/motion';

interface Msg { id: number; role: 'user' | 'assistant'; text: string; products?: ProductSummary[]; done?: boolean }

const PROMPTS = [
  'iPhone 18 Pro Max price in Sri Lanka',
  'Find the best gaming laptop under Rs. 500,000',
  'Which phone has the best camera under Rs. 400,000?',
  'Compare iPhone 17 and Samsung S26',
  'Find the cheapest 1TB SSD in Sri Lanka',
  'I need a laptop for programming and gaming',
];

export default function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, thinking]);

  const ask = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setInput(''); setBusy(true); setThinking(true);
    setMsgs((m) => [...m, { id: nextId.current++, role: 'user', text: q }]);
    const reply = await api.assistant(q);
    setThinking(false);
    const id = nextId.current++;
    setMsgs((m) => [...m, { id, role: 'assistant', text: '', products: undefined }]);
    // stream the text word by word
    const words = reply.text.split(' ');
    for (let i = 1; i <= words.length; i++) {
      await new Promise((r) => setTimeout(r, 28));
      setMsgs((m) => m.map((x) => (x.id === id ? { ...x, text: words.slice(0, i).join(' ') } : x)));
    }
    setMsgs((m) => m.map((x) => (x.id === id ? { ...x, products: reply.products, done: true } : x)));
    setBusy(false);
  };

  return (
    <div className="mx-auto flex h-[100dvh] max-w-3xl flex-col px-4 pb-28 pt-20 lg:pb-6">
      <div className="no-scrollbar flex-1 overflow-y-auto py-6" aria-live="polite">
        {!msgs.length && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={springSoft} className="bg-accent-grad mb-6 grid h-16 w-16 place-items-center rounded-3xl text-white"><Sparkles size={28} strokeWidth={1.5} /></motion.span>
            <h1 className="h-section">Ask Pricora.</h1>
            <p className="mt-3 max-w-md text-fg2">Answers come only from listings in the Pricora database. I never invent prices or stock.</p>
          </div>
        )}
        <div className="space-y-6">
          {msgs.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={springSoft} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={cn('max-w-[92%]', m.role === 'user' ? 'rounded-[24px] rounded-br-lg bg-accent-grad px-5 py-3 text-white' : 'w-full')}>
                <p className="text-[17px] leading-relaxed">{m.text}{m.role === 'assistant' && !m.done && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-fg" />}</p>
                {m.products && m.products.length > 0 && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">{m.products.map((p, i) => <motion.div key={p.product.id} initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...springSoft, delay: i * 0.12 }}><ProductCard item={p} view="list" /></motion.div>)}</div>
                )}
              </div>
            </motion.div>
          ))}
          <AnimatePresence>
            {thinking && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="thinking-border glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-fg2"><Sparkles size={16} strokeWidth={1.5} /> Searching listings…</motion.div>}
          </AnimatePresence>
          <div ref={end} />
        </div>
      </div>

      <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4">
        {PROMPTS.map((p) => <button key={p} onClick={() => ask(p)} disabled={busy} className="glass min-h-[44px] shrink-0 rounded-full px-4 text-[14px] text-fg2 transition-colors hover:text-fg disabled:opacity-50">{p}</button>)}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className={cn('glass relative flex items-center gap-2 rounded-full p-2 pl-6', busy && 'thinking-border')}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about phones, laptops, SSDs…" aria-label="Message the assistant" className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-fg3" />
        <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="bg-accent-grad grid h-12 w-12 place-items-center rounded-full text-white disabled:opacity-40"><ArrowUp size={22} strokeWidth={1.75} /></button>
      </form>
      <p className="mt-2 text-center text-[12px] text-fg3">Illustrative data. Replies are generated from the mock database only.</p>
    </div>
  );
}
