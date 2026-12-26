import { motion, useInView, type Variants } from 'framer-motion';
import { Children, useRef, type ReactNode } from 'react';
import { easeApple, easeOutExpo } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/utils';

const item = (reduce: boolean): Variants => ({
  hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 24, filter: 'blur(8px)' },
  show: reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: easeApple } },
});

/** SectionReveal: opacity + 24px rise + blur-to-sharp, children staggered 60–90ms. */
export function SectionReveal({ children, className, stagger = 0.075, as = 'div', delay = 0 }: { children: ReactNode; className?: string; stagger?: number; as?: 'div' | 'section' | 'ul'; delay?: number }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-12% 0px' }} variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}>
      {Children.map(children, (c, i) => (
        <motion.div key={i} variants={item(reduce)} className="contents-wrapper">{c}</motion.div>
      ))}
    </M>
  );
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10% 0px' }} variants={item(reduce)}>
      {children}
    </motion.div>
  );
}

/** SplitText: masked word-by-word headline reveal; text rises from behind a clip. */
export function SplitText({ text, className, as = 'h2', delay = 0, gradientFrom, immediate }: { text: string; className?: string; as?: 'h1' | 'h2' | 'h3' | 'p'; delay?: number; gradientFrom?: number; immediate?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const reduce = useReducedMotion();
  const words = text.split(' ');
  const Tag = motion[as] as typeof motion.h2;
  const show = immediate || inView;
  return (
    <Tag ref={ref as never} className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
          <motion.span
            className={`inline-block ${gradientFrom !== undefined && i >= gradientFrom ? 'text-gradient' : ''}`}
            initial={reduce ? { opacity: 0 } : { y: '110%' }}
            animate={show ? (reduce ? { opacity: 1 } : { y: '0%' }) : undefined}
            transition={{ duration: 1, ease: easeOutExpo, delay: delay + i * 0.07 }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}
