import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { LogoMark } from './Logo';
import { easeOutExpo } from '@/lib/motion';

const KEY = 'pricora-intro-seen';
export const isFirstVisit = (() => { try { return !localStorage.getItem(KEY); } catch { return false; } })();

/** Preloader: 1.2s wordmark draw, accent sweep, curtain lift. Skipped instantly on repeat visits. */
export function Preloader() {
  const [show, setShow] = useState(isFirstVisit);
  useEffect(() => {
    if (!show) return;
    try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    const t = setTimeout(() => setShow(false), 1250);
    return () => clearTimeout(t);
  }, [show]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[200] grid place-items-center bg-[#050507]" exit={{ y: '-100%' }} transition={{ duration: 0.7, ease: easeOutExpo }} role="status" aria-label="Loading Pricora">
          <div className="flex flex-col items-center">
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: easeOutExpo }}><LogoMark size={56} /></motion.div>
            <div className="mt-5 overflow-hidden"><motion.div className="text-[2.4rem] font-semibold tracking-[-0.05em] text-[#F5F5F7]" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.8, ease: easeOutExpo, delay: 0.15 }}>Pricora</motion.div></div>
            <motion.div className="mt-4 h-px w-40 origin-left bg-gradient-to-r from-[#7C5CFF] to-[#2DD4FF]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease: easeOutExpo, delay: 0.3 }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
