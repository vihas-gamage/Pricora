import type { Transition } from 'framer-motion';

export const easeOutExpo = [0.16, 1, 0.3, 1] as const;
export const easeApple = [0.22, 1, 0.36, 1] as const;
export const springSoft: Transition = { type: 'spring', stiffness: 170, damping: 22, mass: 1 };
export const springSnappy: Transition = { type: 'spring', stiffness: 400, damping: 30 };
export const dur = { micro: 0.2, standard: 0.5, cinematic: 1.1 } as const;
