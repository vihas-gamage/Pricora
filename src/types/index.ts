export type Category =
  | 'phones' | 'laptops' | 'components' | 'gaming' | 'headphones' | 'cameras' | 'watches' | 'accessories';

export interface ProductColorVariant {
  colourKey: string;
  name: string;
  hex: string;
  glowHex: string;
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  model: string;
  /** Storage-independent model key used for strict image matching (never mixes generations). */
  modelKey: string;
  category: Category;
  storage?: string;
  color: string;
  colourKey: string;
  availableColors: ProductColorVariant[];
  specs: Record<string, string>;
  images: string[];
  canonicalKey: string;
  seoSlug: string;
}

/* ---------- Image pipeline & licensing ---------- */
export type ImageSourceType = 'official_press' | 'retailer_permitted' | 'licensed_api' | 'manual_upload';
export type ImageLicenceStatus = 'approved' | 'pending' | 'rejected';
export type ImageAngle = 'hero' | 'back' | 'side' | 'camera' | 'detail' | 'angle';

export interface ProductImageAsset {
  id: string;
  sourceUrl: string;
  sourceType: ImageSourceType;
  licenceStatus: ImageLicenceStatus;
  attribution: string;
  width: number;
  height: number;
  checkedAt: string;
  modelKey: string;
  colourKey: string;
  angle: ImageAngle;
  angleLabel: string;
  dominantColor: string;
  responsiveWidths?: number[];
  blurDataUrl?: string;
  spinFrames?: string[];
}

/* ---------- Retailers & Trust ---------- */
export interface PhysicalShop {
  name: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
}

export type VerificationTier = 'listed' | 'verified' | 'authorised';
export type IntegrationType = 'official_feed' | 'affiliate_feed' | 'permitted_crawl' | 'seller_portal';
export type ImagePermissionStatus = 'granted' | 'pending' | 'none';

export interface TrustInputs {
  priceAccuracy: number;
  stockAccuracy: number;
  listingFreshness: number;
  warrantyClarity: number;
  deliveryReliability: number;
  verifiedBranch: boolean;
  userReportsPenalty: number;
}

export interface TrustBreakdownFactor {
  key: string;
  label: string;
  weight: string;
  score: number;
  note: string;
}

export interface TrustScoreResult {
  score: number;
  factors: TrustBreakdownFactor[];
}

export interface Retailer {
  id: string;
  name: string;
  slug: string;
  logo: string;
  accentColor: string;
  focus: string;
  description: string;
  notes: string;
  yearEstablished?: number;
  headOffice: string;
  website: string;
  isMarketplace: boolean;
  verificationTier: VerificationTier;
  /** True only when a signed partnership contract is on file. Otherwise UI must say "Listed retailer". */
  hasSignedAgreement: boolean;
  integrationType: IntegrationType;
  imagePermission: ImagePermissionStatus;
  categories: Category[];
  brands: string[];
  authorisedBrandNotes: string[];
  warrantyPolicy: string;
  warrantyBreakdown: {
    official: string;
    seller: string;
    none: string;
  };
  returnPolicy: string;
  deliveryInfo: string;
  paymentOptions: string[];
  contact: {
    phone: string;
    whatsapp?: string;
    address: string;
    hours: string;
  };
  trustInputs: TrustInputs;
  reliabilityScore: number;
  physicalShops: PhysicalShop[];
  featured?: boolean;
}

/* ---------- Offers ---------- */
export type Condition = 'new' | 'refurbished';
export type WarrantyType = 'official' | 'seller' | 'none';

export interface Offer {
  id: string;
  productId: string;
  retailerId: string;
  colourKey?: string;
  priceLkr: number;
  inStock: boolean;
  condition: Condition;
  warranty: { type: WarrantyType; months: number };
  deliveryFeeLkr: number;
  lastUpdated: string;
  sourceType: IntegrationType;
  sourceRecordId: string;
  url: string;
  marketplaceSeller?: {
    name: string;
    verified: boolean;
    rating?: number;
  };
  sponsored?: boolean;
}

export interface PricePoint { productId: string; date: string; lowestPriceLkr: number }

export type NotificationChannel = 'email' | 'push' | 'whatsapp' | 'telegram';
export interface Alert { id: string; userId: string; productId: string; targetPriceLkr: number; channels: NotificationChannel[] }

export type Verdict = 'excellent' | 'good' | 'wait';
export interface DealFactor { key: string; label: string; score: number; note: string }
export interface Deal {
  productId: string;
  verdict: Verdict;
  score: number;
  factors: DealFactor[];
  typicalPriceLkr: number;
  currentPriceLkr: number;
  summary: string;
}

export type HistoryRange = '1M' | '3M' | '6M' | '1Y' | 'All';

/* ---------- DTOs ---------- */
export interface ProductSummary {
  product: Product;
  lowestPriceLkr: number;
  lowestEffectivePriceLkr: number;
  highestPriceLkr: number;
  storeCount: number;
  cheapestRetailerId: string;
  verdict: Verdict;
  spark: number[];
  hasRefurbished: boolean;
  lastUpdated: string;
}

export interface SearchFilters {
  query?: string;
  category?: Category | 'all';
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  condition?: Condition | 'any';
  warranty?: WarrantyType | 'any';
  inStockOnly?: boolean;
  verifiedOnly?: boolean;
  retailerIds?: string[];
}
export type SortKey = 'relevance' | 'price-asc' | 'price-desc' | 'deal';

export interface SearchResult { items: ProductSummary[]; total: number; brands: string[]; priceMin: number; priceMax: number }

export interface OfferWithRetailer extends Offer {
  retailer: Retailer;
  effectivePriceLkr: number;
  isStale: boolean;
  isUnknownMarketplaceSeller: boolean;
}

export interface AssistantReply { text: string; products: ProductSummary[] }

export interface MatchReviewItem {
  id: string;
  rawTitle: string;
  retailerName: string;
  proposedProductId: string;
  proposedProductName: string;
  confidence: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface AdminStats {
  crawls: {
    retailerId: string;
    retailer: string;
    integrationType: IntegrationType;
    status: 'healthy' | 'degraded' | 'paused';
    listings: number;
    lastRun: string;
    errorRate: number;
    matchConfidence: number;
  }[];
  totals: {
    listings: number;
    products: number;
    avgMatchConfidence: number;
    avgErrorRate: number;
    missingImages: number;
    pendingMatches: number;
  };
  throughput: { t: string; listings: number; errors: number }[];
  feed: { id: string; productName: string; retailer: string; from: number; to: number; at: string }[];
  matchQueue: MatchReviewItem[];
}

export interface SellerReport {
  id: string;
  retailerId: string;
  retailerName: string;
  issueType: 'wrong_price' | 'out_of_stock' | 'warranty_mismatch' | 'counterfeit_concern' | 'other';
  details: string;
  createdAt: string;
}

export interface AnalyticsEvent {
  id: string;
  type: 'page_view' | 'search' | 'product_view' | 'offer_click' | 'affiliate_click' | 'sponsored_click' | 'alert_set' | 'seller_report';
  label: string;
  meta?: Record<string, string | number>;
  at: string;
}
