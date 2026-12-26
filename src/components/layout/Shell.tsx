import { AnimatePresence, motion } from 'framer-motion';
import { Bell, GitCompareArrows, Home, Presentation, Search, Sparkles, TrendingUp, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Wordmark } from '@/components/ui/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Overlays';
import { ProductImage } from '@/components/ui/ProductImage';
import { useApp } from '@/store/useApp';
import { api } from '@/services';
import { brandConfig } from '@/config/brand.config';
import { cn } from '@/lib/format';
import { springSoft, springSnappy } from '@/lib/motion';

const nav = [
  { to: '/search', label: 'Search' },
  { to: '/trending', label: 'Trending' },
  { to: '/compare', label: 'Compare' },
  { to: '/retailers', label: 'Sellers' },
  { to: '/assistant', label: 'Assistant' },
  { to: '/seller-portal', label: 'Seller Portal' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const setPalette = useApp((s) => s.setPalette);
  const setAuth = useApp((s) => s.setAuth);
  const wishCount = useApp((s) => s.wishlist.length);
  const demoMode = useApp((s) => s.demoMode);
  const setDemoMode = useApp((s) => s.setDemoMode);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 24);
    h();
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);
  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-[background,border-color,backdrop-filter] duration-500 ease-apple', scrolled ? 'border-b border-line bg-[color-mix(in_srgb,var(--bg)_78%,transparent)] backdrop-blur-2xl' : 'border-b border-transparent')}>
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/" aria-label={`${brandConfig.name} home`} className="rounded-full"><Wordmark /></Link>
          <button
            type="button"
            onClick={() => setDemoMode(!demoMode)}
            title="Toggle Demo Mode watermark"
            className={cn(
              'hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors sm:inline-flex',
              demoMode ? 'border-[var(--accent-a)]/40 bg-[var(--accent-a)]/10 text-fg2' : 'border-line text-fg3 hover:text-fg',
            )}
          >
            <span className={cn('h-1.5 w-1.5 rounded-full', demoMode ? 'bg-[var(--accent-b)]' : 'bg-fg3')} />
            {demoMode ? brandConfig.legal.demoWatermark : 'Live mode'}
          </button>
        </div>
        <nav aria-label="Primary" className="hidden items-center gap-0.5 xl:flex">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => cn('rounded-full px-3.5 py-2 text-[14px] transition-colors', isActive ? 'bg-surface text-fg' : 'text-fg2 hover:text-fg')}>{n.label}</NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Link to="/pitch" aria-label="Investor pitch overview" title="Investor & Buyer Pitch" className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-[13px] text-fg2 hover:bg-surface hover:text-fg md:inline-flex">
            <Presentation size={16} strokeWidth={1.5} /> Pitch
          </Link>
          <button onClick={() => setPalette(true)} aria-label="Search (press /)" className="grid h-11 w-11 place-items-center rounded-full text-fg2 hover:bg-surface hover:text-fg"><Search size={20} strokeWidth={1.5} /></button>
          <Link to="/wishlist" aria-label={`Wishlist and alerts, ${wishCount} saved`} className="relative grid h-11 w-11 place-items-center rounded-full text-fg2 hover:bg-surface hover:text-fg">
            <Bell size={20} strokeWidth={1.5} />
            {wishCount > 0 && <span className="bg-accent-grad absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-semibold text-white">{wishCount}</span>}
          </Link>
          <ThemeToggle />
          <div className="ml-1 hidden sm:block"><Button variant="secondary" size="sm" onClick={() => setAuth('signin')}>Sign in</Button></div>
        </div>
      </div>
    </header>
  );
}

const tabs = [
  { to: '/', label: 'Home', icon: Home }, { to: '/search', label: 'Search', icon: Search }, { to: '/trending', label: 'Deals', icon: TrendingUp },
  { to: '/assistant', label: 'Assistant', icon: Sparkles }, { to: '/wishlist', label: 'Saved', icon: Bell },
];

export function BottomTabBar() {
  return (
    <nav aria-label="Mobile" className="glass fixed inset-x-3 bottom-3 z-50 flex items-center justify-around rounded-[28px] px-2 pb-[env(safe-area-inset-bottom)] xl:hidden" style={{ background: 'color-mix(in srgb, var(--bg-elevated) 80%, transparent)' }}>
      {tabs.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('relative flex min-h-[56px] min-w-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium', isActive ? 'text-fg' : 'text-fg3')}>
          {({ isActive }) => (<>
            {isActive && <motion.span layoutId="tab-pill" transition={springSnappy} className="absolute inset-x-1 inset-y-1.5 rounded-2xl bg-[var(--surface-strong)]" />}
            <Icon size={21} strokeWidth={1.5} className="relative" /><span className="relative">{label}</span>
          </>)}
        </NavLink>
      ))}
    </nav>
  );
}

export function Footer() {
  const demoMode = useApp((s) => s.demoMode);
  return (
    <footer className="border-t border-line pb-32 pt-16 xl:pb-16">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-[15px] text-fg2">{brandConfig.tagline} Price intelligence for {brandConfig.country} electronics.</p>
          <p className="mt-5 text-[12px] text-fg3">{brandConfig.legal.trademarkNotice}</p>
          {demoMode && <p className="mt-2 text-[12px] text-fg3">Demo mode active: listed sellers are real {brandConfig.country} businesses; sample prices & stock are illustrative until live feeds connect.</p>}
        </div>
        {[
          ['Explore', [['Search', '/search'], ['Trending deals', '/trending'], ['Compare', '/compare'], ['Price insights', '/insights'], ['iPhone 18 Pro Max price', '/price/iphone-18-pro-max-256gb-price-in-sri-lanka']]],
          ['Sellers', [['Seller directory', '/retailers'], ['Seller Portal', '/seller-portal'], ['AI assistant', '/assistant'], ['Wishlist & alerts', '/wishlist']]],
          ['Commercial', [['Investor pitch', '/pitch'], ['Admin console', '/admin'], ['Budget wizard', '/#budget'], ['Savings calculator', '/#savings']]],
          ['Legal', [['Terms of Service', '/legal/terms'], ['Privacy Policy', '/legal/privacy'], ['Cookie Notice', '/legal/cookies'], ['Affiliate Disclosure', '/legal/affiliate'], ['Data & Image Credits', '/legal/credits'], ['Retailer Takedown', '/legal/takedown']]],
        ].map(([title, links]) => (
          <div key={title as string}>
            <p className="eyebrow mb-4">{title as string}</p>
            <ul className="space-y-2.5">
              {(links as string[][]).map(([l, to]) => (
                <li key={l}><Link to={to} className="text-[14px] text-fg2 transition-colors hover:text-fg">{l}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="wrap mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[13px] text-fg3">
        <span>© 2026 {brandConfig.name} ({brandConfig.domain}). Prices in {brandConfig.currency.code}. Organic ranking is never influenced by paid promotion.</span>
        <span>Listed retailers are independent businesses unless explicitly marked Official Partner.</span>
      </div>
    </footer>
  );
}

/** Compare tray: products dragged or added to compare live here. */
export function CompareTray() {
  const ids = useApp((s) => s.compare);
  const toggle = useApp((s) => s.toggleCompare);
  const clear = useApp((s) => s.clearCompare);
  const push = useApp((s) => s.pushToast);
  const nv = useNavigate();
  const loc = useLocation();
  const { data = [] } = useQuery({ queryKey: ['tray', ids], queryFn: () => api.getProducts(ids), enabled: ids.length > 0 });
  const hidden = loc.pathname === '/compare';
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    if (id && !ids.includes(id) && !toggle(id)) push({ title: 'Compare tray is full', body: 'Remove a product to add another. Up to 4 at once.' });
  };
  return (
    <AnimatePresence>
      {ids.length > 0 && !hidden && (
        <motion.div initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 120, opacity: 0 }} transition={springSoft}
          className="fixed inset-x-3 bottom-[88px] z-40 mx-auto flex max-w-xl items-center gap-3 rounded-[28px] glass p-3 pl-4 xl:bottom-6" style={{ background: 'color-mix(in srgb, var(--bg-elevated) 85%, transparent)' }}
          onDragOver={(e) => e.preventDefault()} onDrop={onDrop} role="region" aria-label="Compare tray">
          <GitCompareArrows size={20} strokeWidth={1.5} className="shrink-0 text-fg2" />
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto no-scrollbar">
            {data.map((d) => (
              <motion.span layout key={d.product.id} className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--bg)]">
                <ProductImage product={d.product} compact />
                <button onClick={() => toggle(d.product.id)} aria-label={`Remove ${d.product.name}`} className="absolute inset-0 grid place-items-center bg-black/55 text-white opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100"><X size={16} /></button>
              </motion.span>
            ))}
            {ids.length < 2 && <span className="self-center text-[14px] text-fg3">Add one more to compare</span>}
          </div>
          <button onClick={clear} className="px-2 text-[13px] text-fg3 hover:text-fg">Clear</button>
          <Button size="sm" disabled={ids.length < 2} onClick={() => nv('/compare')}>Compare {ids.length}</Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AssistantLauncher() {
  const loc = useLocation();
  if (loc.pathname === '/assistant') return null;
  return (
    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...springSoft, delay: 1.5 }} className="fixed bottom-[92px] right-4 z-40 xl:bottom-6 xl:right-6">
      <Link to="/assistant" aria-label="Open AI shopping assistant" className="bg-accent-grad grid h-14 w-14 place-items-center rounded-full text-white shadow-[0_10px_40px_-6px_rgba(124,92,255,0.8)] transition-transform duration-300 ease-apple hover:scale-105">
        <Sparkles size={24} strokeWidth={1.5} />
      </Link>
    </motion.div>
  );
}

export function AuthModal() {
  const mode = useApp((s) => s.authOpen);
  const setAuth = useApp((s) => s.setAuth);
  const push = useApp((s) => s.pushToast);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuth(null);
    push({ title: mode === 'signup' ? 'Account created' : 'Signed in', body: 'Demo preview mode. Connect Spring Boot Auth in Phase 2.', tone: 'success' });
  };
  const field = 'h-12 w-full rounded-2xl border border-line bg-surface px-4 text-[16px] outline-none transition-colors placeholder:text-fg3 focus:border-[var(--accent-a)]';
  return (
    <Modal open={!!mode} onClose={() => setAuth(null)} title={mode === 'signup' ? 'Create your account' : 'Sign in'}>
      <h2 className="h-card mb-1">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
      <p className="mb-6 text-[15px] text-fg2">{mode === 'signup' ? 'Save products and set price alerts.' : 'Sign in to sync your wishlist and alerts.'}</p>
      <form onSubmit={submit} className="space-y-3">
        {mode === 'signup' && <label className="block"><span className="sr-only">Name</span><input className={field} placeholder="Full name" autoComplete="name" required /></label>}
        <label className="block"><span className="sr-only">Email</span><input className={field} type="email" placeholder="Email" autoComplete="email" required /></label>
        <label className="block"><span className="sr-only">Password</span><input className={field} type="password" placeholder="Password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={8} /></label>
        <Button type="submit" size="lg" className="w-full">{mode === 'signup' ? 'Create account' : 'Sign in'}</Button>
      </form>
      <p className="mt-5 text-center text-[14px] text-fg2">
        {mode === 'signup' ? 'Already have an account?' : `New to ${brandConfig.name}?`}{' '}
        <button className="font-medium text-fg underline-offset-4 hover:underline" onClick={() => setAuth(mode === 'signup' ? 'signin' : 'signup')}>{mode === 'signup' ? 'Sign in' : 'Create one'}</button>
      </p>
    </Modal>
  );
}
