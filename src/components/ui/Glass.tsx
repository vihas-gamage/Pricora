import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { cn } from '@/lib/format';
import { useReducedMotion } from '@/hooks/utils';

export function GlassCard({ children, className, as: Tag = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' | 'li' } & React.HTMLAttributes<HTMLElement>) {
  return <Tag className={cn('glass rounded-[24px]', className)} {...(rest as object)}>{children}</Tag>;
}

/** TiltCard: up to 6° 3D tilt following the cursor, with a moving specular highlight. */
export function TiltCard({ children, className, max = 6 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 170, damping: 22 });
  const ry = useSpring(useMotionValue(0), { stiffness: 170, damping: 22 });
  const mx = useMotionValue(50), my = useMotionValue(50);
  const hl = useMotionTemplate`radial-gradient(420px circle at ${mx}% ${my}%, rgba(255,255,255,0.13), transparent 55%)`;
  const op = useSpring(useMotionValue(0), { stiffness: 170, damping: 22 });
  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * max); rx.set(-(py - 0.5) * 2 * max);
    mx.set(px * 100); my.set(py * 100); op.set(1);
  };
  const leave = () => { rx.set(0); ry.set(0); op.set(0); };
  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div ref={ref} onPointerMove={move} onPointerLeave={leave} style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className={cn('relative h-full', className)}>
        {children}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: hl, opacity: op }} />
      </motion.div>
    </div>
  );
}

export function AmbientGlow({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} style={{ opacity: 'var(--glow-opacity)' }}>
      <div className="absolute -left-[10%] -top-[20%] h-[60vmax] w-[60vmax] rounded-full blur-[120px] animate-drift" style={{ background: 'radial-gradient(circle, #7c5cff 0%, transparent 65%)' }} />
      <div className="absolute -right-[15%] top-[5%] h-[55vmax] w-[55vmax] rounded-full blur-[130px] animate-drift [animation-delay:-6s]" style={{ background: 'radial-gradient(circle, #2dd4ff 0%, transparent 65%)', opacity: 0.7 }} />
      <div className="absolute bottom-[-30%] left-[25%] h-[45vmax] w-[45vmax] rounded-full blur-[140px] animate-drift [animation-delay:-12s]" style={{ background: 'radial-gradient(circle, #5b3df5 0%, transparent 65%)', opacity: 0.5 }} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} aria-hidden />;
}
