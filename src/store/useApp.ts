import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Alert, NotificationChannel, Offer, Retailer, SellerReport } from '@/types';

export interface ToastItem { id: number; title: string; body?: string; tone?: 'default' | 'success' | 'deal' }

export interface StoreClaim {
  id: string;
  retailerName: string;
  website: string;
  contactEmail: string;
  brNumber: string;
  feedUrl?: string;
  status: 'submitted' | 'verified';
  createdAt: string;
}

interface AppState {
  theme: 'dark' | 'light';
  setTheme: (t: 'dark' | 'light') => void;
  demoMode: boolean;
  setDemoMode: (v: boolean) => void;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  alerts: Alert[];
  setAlert: (productId: string, target: number, channels: NotificationChannel[]) => void;
  removeAlert: (productId: string) => void;
  channels: Record<NotificationChannel, boolean>;
  toggleChannel: (c: NotificationChannel) => void;
  compare: string[];
  toggleCompare: (id: string) => boolean;
  clearCompare: () => void;
  paletteOpen: boolean;
  setPalette: (v: boolean) => void;
  authOpen: null | 'signin' | 'signup';
  setAuth: (v: null | 'signin' | 'signup') => void;
  toasts: ToastItem[];
  pushToast: (t: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: number) => void;
  /* Commercial & Seller Portal live state */
  sellerReports: SellerReport[];
  addSellerReport: (r: Omit<SellerReport, 'id' | 'createdAt'>) => void;
  customRetailers: Retailer[];
  addCustomRetailer: (r: Retailer) => void;
  storeClaims: StoreClaim[];
  addStoreClaim: (c: Omit<StoreClaim, 'id' | 'createdAt' | 'status'>) => void;
  sellerPortalOffers: Offer[];
  upsertPortalOffer: (o: Offer) => void;
  matchDecisions: Record<string, 'approved' | 'rejected'>;
  setMatchDecision: (id: string, d: 'approved' | 'rejected') => void;
}

let toastId = 1;

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      setTheme: (theme) => set({ theme }),
      demoMode: true,
      setDemoMode: (demoMode) => set({ demoMode }),
      wishlist: [],
      toggleWishlist: (id) =>
        set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((x) => x !== id) : [...s.wishlist, id] })),
      alerts: [],
      setAlert: (productId, targetPriceLkr, channels) =>
        set((s) => ({
          alerts: [...s.alerts.filter((a) => a.productId !== productId), { id: `a-${productId}`, userId: 'me', productId, targetPriceLkr, channels }],
          wishlist: s.wishlist.includes(productId) ? s.wishlist : [...s.wishlist, productId],
        })),
      removeAlert: (productId) => set((s) => ({ alerts: s.alerts.filter((a) => a.productId !== productId) })),
      channels: { email: true, push: false, whatsapp: false, telegram: false },
      toggleChannel: (c) => set((s) => ({ channels: { ...s.channels, [c]: !s.channels[c] } })),
      compare: [],
      toggleCompare: (id) => {
        const cur = get().compare;
        if (cur.includes(id)) { set({ compare: cur.filter((x) => x !== id) }); return true; }
        if (cur.length >= 4) return false;
        set({ compare: [...cur, id] });
        return true;
      },
      clearCompare: () => set({ compare: [] }),
      paletteOpen: false,
      setPalette: (paletteOpen) => set({ paletteOpen }),
      authOpen: null,
      setAuth: (authOpen) => set({ authOpen }),
      toasts: [],
      pushToast: (t) => {
        const id = toastId++;
        set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
        setTimeout(() => get().dismissToast(id), 5200);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      sellerReports: [],
      addSellerReport: (r) =>
        set((s) => ({
          sellerReports: [{ ...r, id: `rep-${Date.now()}`, createdAt: new Date().toISOString() }, ...s.sellerReports],
        })),
      customRetailers: [],
      addCustomRetailer: (r) => set((s) => ({ customRetailers: [r, ...s.customRetailers] })),
      storeClaims: [],
      addStoreClaim: (c) =>
        set((s) => ({
          storeClaims: [{ ...c, id: `clm-${Date.now()}`, status: 'submitted', createdAt: new Date().toISOString() }, ...s.storeClaims],
        })),
      sellerPortalOffers: [],
      upsertPortalOffer: (o) =>
        set((s) => ({
          sellerPortalOffers: [o, ...s.sellerPortalOffers.filter((x) => x.id !== o.id)],
        })),
      matchDecisions: {},
      setMatchDecision: (id, d) => set((s) => ({ matchDecisions: { ...s.matchDecisions, [id]: d } })),
    }),
    {
      name: 'pricora-state-v2',
      partialize: (s) => ({
        theme: s.theme,
        demoMode: s.demoMode,
        wishlist: s.wishlist,
        alerts: s.alerts,
        channels: s.channels,
        compare: s.compare,
        sellerReports: s.sellerReports,
        customRetailers: s.customRetailers,
        storeClaims: s.storeClaims,
        sellerPortalOffers: s.sellerPortalOffers,
        matchDecisions: s.matchDecisions,
      }),
    },
  ),
);
