import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { AmbientGlow } from '@/components/ui/Glass';

export default function NotFound() {
  return (
    <section className="relative grid min-h-screen place-items-center overflow-hidden px-6 text-center">
      <AmbientGlow />
      <div className="relative">
        <motion.p initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} className="price text-gradient text-[clamp(6rem,24vw,14rem)] leading-none tracking-[-0.06em]">404</motion.p>
        <h1 className="h-section mt-2">This price does not exist.</h1>
        <p className="mx-auto mt-4 max-w-sm text-fg2">The page you are looking for has moved, or never existed. Let us get you back to the deals.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Button to="/" magnetic>Back home</Button><Button to="/search" variant="secondary">Search products</Button></div>
      </div>
    </section>
  );
}
