import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

/** Animated empty state with a drifting magnifier-orbit illustration. */
export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      <svg viewBox="0 0 160 120" className="mb-8 h-32 w-44" aria-hidden>
        <defs><linearGradient id="es" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7C5CFF" /><stop offset="1" stopColor="#2DD4FF" /></linearGradient></defs>
        <motion.circle cx="80" cy="60" r="44" fill="none" stroke="var(--border)" strokeWidth="2" strokeDasharray="4 8" animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }} style={{ originX: '80px', originY: '60px' }} />
        <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
          <circle cx="74" cy="56" r="20" fill="none" stroke="url(#es)" strokeWidth="5" />
          <path d="M89 71l16 16" stroke="url(#es)" strokeWidth="5" strokeLinecap="round" />
        </motion.g>
        <motion.circle cx="128" cy="30" r="4" fill="#2DD4FF" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 2.4, repeat: Infinity }} />
        <motion.circle cx="30" cy="92" r="3" fill="#7C5CFF" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 3, repeat: Infinity }} />
      </svg>
      <h2 className="h-card">{title}</h2>
      <p className="mt-2 text-fg2">{body}</p>
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}
