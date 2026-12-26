import { useQuery } from '@tanstack/react-query';
import { api } from '@/services';
import type { HistoryRange, SearchFilters, SortKey } from '@/types';

export const useSearch = (f: SearchFilters, sort: SortKey) =>
  useQuery({ queryKey: ['search', f, sort], queryFn: () => api.search(f, sort), placeholderData: (p) => p });
export const useProduct = (id: string) => useQuery({ queryKey: ['product', id], queryFn: () => api.getProduct(id) });
export const useProductBySeoSlug = (slug: string) => useQuery({ queryKey: ['product-seo', slug], queryFn: () => api.getProductBySeoSlug(slug) });
export const useProducts = (ids: string[]) => useQuery({ queryKey: ['products', ids], queryFn: () => api.getProducts(ids) });
export const useOffers = (id: string) => useQuery({ queryKey: ['offers', id], queryFn: () => api.getOffers(id) });
export const useHistory = (id: string, range: HistoryRange) =>
  useQuery({ queryKey: ['history', id, range], queryFn: () => api.getHistory(id, range), placeholderData: (p) => p });
export const useDeal = (id: string) => useQuery({ queryKey: ['deal', id], queryFn: () => api.getDeal(id) });
export const useSimilar = (id: string) => useQuery({ queryKey: ['similar', id], queryFn: () => api.getSimilar(id) });
export const useRetailers = () => useQuery({ queryKey: ['retailers'], queryFn: () => api.listRetailers() });
export const useRetailer = (slugOrId: string) => useQuery({ queryKey: ['retailer', slugOrId], queryFn: () => api.getRetailer(slugOrId) });
export const useRetailerProducts = (retailerId: string) => useQuery({ queryKey: ['retailer-products', retailerId], queryFn: () => api.getRetailerProducts(retailerId), enabled: !!retailerId });
export const useTrending = () => useQuery({ queryKey: ['trending'], queryFn: () => api.trending() });
export const useAdmin = () => useQuery({ queryKey: ['admin'], queryFn: () => api.adminStats() });
