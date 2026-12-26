import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/format';
import { useReducedMotion } from '@/hooks/utils';

/** Magnetic: attracts its child toward the cursor within `radius` px and springs back. */
export function Magnetic({ children, radius = 80, strength = 0.35, className }: { children: ReactNode; radius?: number; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.6 });
  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const dist = Math.hypot(dx - 0, dy - 0) - Math.max(r.width, r.height) / 2;
    if (dist < radius) { x.set(dx * strength); y.set(dy * strength); } else { x.set(0); y.set(0); }
  };
  const leave = () => { x.set(0); y.set(0); };
  return (
    // Listens on a padded zone so attraction starts ~radius px before the edge.
    <div className={cn('inline-block', className)} style={{ padding: radius / 2, margin: -radius / 2 }} onPointerMove={move} onPointerLeave={leave}>
      <motion.div ref={ref} style={{ x: sx, y: sy }}>{children}</motion.div>
    </div>
  );
}

type Variant = 'primary' | 'secondary' | 'ghost';
interface BtnProps {
  variant?: Variant; size?: 'md' | 'lg' | 'sm'; magnetic?: boolean; to?: string; href?: string;
  children: ReactNode; className?: string; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean; 'aria-label'?: string; icon?: ReactNode;
}

const base = 'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-medium select-none whitespace-nowrap transition-[background,border-color,opacity] duration-300 ease-apple disabled:opacity-50 disabled:pointer-events-none';
const variants: Record<Variant, string> = {
  primary: 'bg-accent-grad text-white shadow-[0_8px_30px_-8px_rgba(124,92,255,0.65)]',
  secondary: 'glass text-fg hover:bg-[var(--surface-strong)]',
  ghost: 'text-fg2 hover:text-fg hover:bg-surface',
};
const sizes = { sm: 'h-10 px-4 text-[15px]', md: 'h-11 px-6 text-[15px]', lg: 'h-14 px-8 text-[17px]' };

export function Button({ variant = 'primary', size = 'md', magnetic, to, href, children, className, onClick, type = 'button', disabled, icon, ...rest }: BtnProps) {
  const cls = cn(base, variants[variant], sizes[size], className, 'min-h-[44px]');
  const inner = (
    <>
      <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-out-expo group-hover/btn:translate-x-[300%] group-hover/btn:opacity-100" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}{icon}</span>
    </>
  );
  const el = to ? (
    <motion.span whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} className="inline-block">
      <Link to={to} className={cn(cls, 'group/btn')} {...rest}>{inner}</Link>
    </motion.span>
  ) : href ? (
    <motion.span whileTap={{ scale: 0.97 }} className="inline-block">
      <a href={href} target="_blank" rel="noopener noreferrer" className={cn(cls, 'group/btn')} {...rest}>{inner}</a>
    </motion.span>
  ) : (
    <motion.button whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} type={type} onClick={onClick} disabled={disabled} className={cn(cls, 'group/btn')} {...rest}>{inner}</motion.button>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
