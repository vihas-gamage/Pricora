import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check, Tag, X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '@/store/useApp';
import { useMediaQuery } from '@/hooks/utils';
import { easeApple, springSoft } from '@/lib/motion';
import { cn } from '@/lib/format';

function useEsc(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, close]);
}

/** Modal: centred glass dialog on desktop, bottom sheet on phones. */
export function Modal({ open, onClose, title, children, className }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string }) {
  const sheet = useMediaQuery('(max-width: 640px)');
  const ref = useRef<HTMLDivElement>(null);
  useEsc(open, onClose);
  useEffect(() => { if (open) setTimeout(() => ref.current?.querySelector<HTMLElement>('input,button')?.focus(), 80); }, [open]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <div className="absolute inset-0 bg-black/55 backdrop-blur-md" onClick={onClose} />
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={title}
            className={cn('glass relative w-full max-w-md rounded-t-[32px] p-7 sm:rounded-[32px]', className)} style={{ background: 'var(--bg-elevated)' }}
            initial={sheet ? { y: '100%' } : { opacity: 0, y: 24, scale: 0.97 }} animate={sheet ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }} exit={sheet ? { y: '100%' } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={springSoft} drag={sheet ? 'y' : false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => i.offset.y > 120 && onClose()}>
            {sheet && <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--border)]" />}
            <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full text-fg3 hover:bg-surface hover:text-fg"><X size={20} strokeWidth={1.5} /></button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>, document.body);
}

export function Drawer({ open, onClose, title, children, side = 'right' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; side?: 'left' | 'right' }) {
  useEsc(open, onClose);
  const x = side === 'right' ? '100%' : '-100%';
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
          <motion.aside role="dialog" aria-modal="true" aria-label={title} initial={{ x }} animate={{ x: 0 }} exit={{ x }} transition={{ duration: 0.5, ease: easeApple }}
            className={cn('glass absolute top-0 h-full w-[min(92vw,420px)] overflow-y-auto p-6', side === 'right' ? 'right-0' : 'left-0')} style={{ background: 'var(--bg-elevated)' }}>
            <div className="mb-5 flex items-center justify-between"><h2 className="h-card">{title}</h2>
              <button onClick={onClose} aria-label="Close" className="grid h-11 w-11 place-items-center rounded-full text-fg3 hover:bg-surface hover:text-fg"><X size={20} strokeWidth={1.5} /></button></div>
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>, document.body);
}

export function Toaster() {
  const toasts = useApp((s) => s.toasts);
  const dismiss = useApp((s) => s.dismissToast);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[95] flex flex-col items-center gap-3 px-4 sm:items-end sm:pr-6" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: -24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }} transition={springSoft}
            className="glass pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[22px] p-4" style={{ background: 'var(--bg-elevated)' }} role="status">
            <span className={cn('mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full', t.tone === 'deal' ? 'bg-success/15 text-success' : t.tone === 'success' ? 'bg-success/15 text-success' : 'bg-surface text-fg2')}>
              {t.tone === 'deal' ? <Tag size={18} strokeWidth={1.5} /> : t.tone === 'success' ? <Check size={18} strokeWidth={1.5} /> : <Bell size={18} strokeWidth={1.5} />}
            </span>
            <div className="min-w-0 flex-1"><p className="text-[15px] font-semibold leading-tight">{t.title}</p>{t.body && <p className="mt-1 text-[14px] text-fg2">{t.body}</p>}</div>
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-fg3 hover:text-fg"><X size={16} strokeWidth={1.5} /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
