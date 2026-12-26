import type {
  AdminStats, AssistantReply, Category, Deal, HistoryRange, OfferWithRetailer, PricePoint, Product, ProductSummary,
  Retailer, SearchFilters, SearchResult, SortKey,
} from '@/types';

/**
 * The single contract the UI depends on. The demo implementation lives in
 * ./mockService.ts. A future HttpPricoraService will call the Spring Boot API
 * and return identical DTOs, so nothing in the UI changes.
 */
export interface PricoraService {
  search(filters: SearchFilters, sort?: SortKey): Promise<SearchResult>;
  suggest(query: string, limit?: number): Promise<ProductSummary[]>;
  getProduct(id: string): Promise<ProductSummary | null>;
  getProductBySeoSlug(slug: string): Promise<ProductSummary | null>;
  getProducts(ids: string[]): Promise<ProductSummary[]>;
  getOffers(productId: string): Promise<OfferWithRetailer[]>;
  getHistory(productId: string, range: HistoryRange): Promise<PricePoint[]>;
  getDeal(productId: string): Promise<Deal | null>;
  getSimilar(productId: string, limit?: number): Promise<ProductSummary[]>;
  listRetailers(): Promise<Retailer[]>;
  getRetailer(slugOrId: string): Promise<Retailer | null>;
  getRetailerProducts(retailerId: string): Promise<ProductSummary[]>;
  trending(): Promise<{ mostSearched: ProductSummary[]; biggestDrops: (ProductSummary & { dropPct: number; was: number })[] }>;
  recommendForBudget(budget: number, category: Category, priority: 'value' | 'performance' | 'cheapest'): Promise<ProductSummary[]>;
  findByCode(code: string): Promise<ProductSummary[]>;
  assistant(prompt: string): Promise<AssistantReply>;
  adminStats(): Promise<AdminStats>;
}

export type { Product };
