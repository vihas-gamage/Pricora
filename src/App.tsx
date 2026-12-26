import { AnimatePresence, motion } from 'framer-motion';
import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AssistantLauncher, AuthModal, BottomTabBar, CompareTray, Footer, Header } from '@/components/layout/Shell';
import { CommandPalette } from '@/components/features/CommandPalette';
import { Toaster } from '@/components/ui/Overlays';
import { Cursor } from '@/components/ui/Cursor';
import { Preloader } from '@/components/ui/Preloader';
import { useThemeEffect } from '@/components/ui/ThemeToggle';
import { useSmoothScroll, getLenis } from '@/hooks/useSmoothScroll';
import { Skeleton } from '@/components/ui/Glass';
import { useApp } from '@/store/useApp';
import { brandConfig } from '@/config/brand.config';

const HomePage = lazy(() => import('@/pages/Home'));
const SearchPage = lazy(() => import('@/pages/Search'));
const ProductPage = lazy(() => import('@/pages/Product'));
const SeoPricePage = lazy(() => import('@/pages/SeoPricePage'));
const ComparePage = lazy(() => import('@/pages/Compare'));
const InsightsPage = lazy(() => import('@/pages/Insights'));
const AssistantPage = lazy(() => import('@/pages/Assistant'));
const TrendingPage = lazy(() => import('@/pages/Trending'));
const WishlistPage = lazy(() => import('@/pages/Wishlist'));
const RetailersPage = lazy(() => import('@/pages/Retailers'));
const RetailerProfilePage = lazy(() => import('@/pages/RetailerProfile'));
const SellerPortalPage = lazy(() => import('@/pages/SellerPortal'));
const AdminPage = lazy(() => import('@/pages/Admin'));
const LegalPage = lazy(() => import('@/pages/Legal'));
const PitchPage = lazy(() => import('@/pages/Pitch'));
const NotFoundPage = lazy(() => import('@/pages/NotFound'));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const l = getLenis();
    const go = () => {
      if (hash) {
        const el = document.querySelector<HTMLElement>(hash);
        if (el) { if (l) l.scrollTo(el, { offset: -80 }); else el.scrollIntoView(); return; }
      }
      if (l) l.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
    };
    const t = setTimeout(go, hash ? 450 : 0);
    return () => clearTimeout(t);
  }, [pathname, hash]);
  return null;
}

function Fallback() {
  return <div className="wrap pt-32"><Skeleton className="h-12 w-2/3" /><Skeleton className="mt-6 h-72 w-full rounded-[28px]" /></div>;
}

function DemoWatermark() {
  const demo = useApp((s) => s.demoMode);
  if (!demo) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed bottom-24 left-4 z-30 hidden rounded-full border border-line bg-[var(--bg-elevated)]/80 px-3 py-1 text-[11px] font-medium tracking-wide text-fg3 backdrop-blur-md xl:bottom-4 xl:block">
      {brandConfig.legal.demoWatermark} · {brandConfig.name}
    </div>
  );
}

export default function App() {
  useThemeEffect();
  useSmoothScroll();
  const loc = useLocation();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-black">Skip to content</a>
      <Preloader />
      <Cursor />
      <ScrollManager />
      <Header />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.main key={loc.pathname} id="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="min-h-screen">
          <Suspense fallback={<Fallback />}>
            <Routes location={loc}>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/product/:id" element={<ProductPage />} />
              <Route path="/price/:slug" element={<SeoPricePage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/trending" element={<TrendingPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/retailers" element={<RetailersPage />} />
              <Route path="/retailers/:slug" element={<RetailerProfilePage />} />
              <Route path="/seller-portal" element={<SellerPortalPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/legal/:doc" element={<LegalPage />} />
              <Route path="/pitch" element={<PitchPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <DemoWatermark />
      <CompareTray />
      <AssistantLauncher />
      <BottomTabBar />
      <CommandPalette />
      <AuthModal />
      <Toaster />
    </>
  );
}
