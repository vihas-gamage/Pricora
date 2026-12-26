import Lenis from 'lenis';
import { useEffect } from 'react';
import { useReducedMotion } from '@/hooks/utils';

let lenisRef: Lenis | null = null;
export const getLenis = () => lenisRef;

/** Lenis smooth scrolling, disabled for reduced motion. Drives GSAP ScrollTrigger when present. */
export function useSmoothScroll() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenisRef = lenis;
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); lenisRef = null; };
  }, [reduce]);
}
