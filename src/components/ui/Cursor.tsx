import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useMediaQuery, useReducedMotion } from '@/hooks/utils';

/** Custom cursor: small dot + trailing ring that expands over interactive elements. Desktop, fine pointers only. */
export function Cursor() {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reduce = useReducedMotion();
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 220, damping: 22, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 220, damping: 22, mass: 0.5 });
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const on = fine && !reduce;
  useEffect(() => {
    if (!on) return;
    document.body.classList.add('has-cursor');
    const mv = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      setHover(!!(e.target as HTMLElement | null)?.closest('a,button,input,textarea,select,[role="button"],[role="tab"],label'));
    };
    const d = () => setDown(true), u = () => setDown(false);
    window.addEventListener('pointermove', mv); window.addEventListener('pointerdown', d); window.addEventListener('pointerup', u);
    return () => { document.body.classList.remove('has-cursor'); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerdown', d); window.removeEventListener('pointerup', u); };
  }, [on, x, y]);
  if (!on) return null;
  return (
    <>
      <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[100] h-2 w-2 -ml-1 -mt-1 rounded-full bg-white mix-blend-difference" style={{ x, y }} />
      <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[100] h-9 w-9 -ml-[18px] -mt-[18px] rounded-full border border-white/70 mix-blend-difference" style={{ x: rx, y: ry }}
        animate={{ scale: down ? 0.7 : hover ? 1.7 : 1, backgroundColor: hover ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0)' }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
    </>
  );
}
