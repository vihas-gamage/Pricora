import { initialImageAssets } from '@/data/images.seed';
import { retailersSeed } from '@/config/retailers.seed';
import type { ImageLicenceStatus, ImageSourceType, ProductImageAsset } from '@/types';

/**
 * Pluggable ImageProvider contract.
 * Priority order (Section 1.2):
 *  1. official_press      — Brand press kits & newsroom assets
 *  2. retailer_permitted  — Retailer-supplied images with written permission
 *  3. licensed_api        — Commercial product-data / GTIN image API
 *  4. manual_upload       — Admin-uploaded images the owner has rights to
 */
export interface ImageProvider {
  readonly id: string;
  readonly sourceType: ImageSourceType;
  readonly priority: number;
  getAssets(modelKey: string, colourKey: string): ProductImageAsset[];
}

const SOURCE_PRIORITY: Record<ImageSourceType, number> = {
  official_press: 1,
  retailer_permitted: 2,
  licensed_api: 3,
  manual_upload: 4,
};

/* In-memory + listener-backed asset store so Admin Console uploads/approvals update the UI live. */
let assets: ProductImageAsset[] = [...initialImageAssets];
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export function subscribeImages(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function getAllImageAssets(): ProductImageAsset[] {
  return assets;
}

export function updateImageLicence(id: string, status: ImageLicenceStatus, attribution?: string) {
  assets = assets.map((a) =>
    a.id === id
      ? { ...a, licenceStatus: status, attribution: attribution ?? a.attribution, checkedAt: new Date().toISOString() }
      : a,
  );
  notify();
}

export function upsertManualImageAsset(asset: Omit<ProductImageAsset, 'id' | 'checkedAt'> & { id?: string }) {
  const id = asset.id ?? `img-${asset.modelKey}-${asset.colourKey}-${asset.angle}`;
  const next: ProductImageAsset = {
    ...asset,
    id,
    checkedAt: new Date().toISOString(),
  };
  const exists = assets.some((a) => a.id === id);
  assets = exists ? assets.map((a) => (a.id === id ? next : a)) : [next, ...assets];
  notify();
  return next;
}

/* Individual provider adapters */
const officialPressProvider: ImageProvider = {
  id: 'official-press',
  sourceType: 'official_press',
  priority: 1,
  getAssets: (modelKey, colourKey) =>
    assets.filter((a) => a.sourceType === 'official_press' && a.modelKey === modelKey && a.colourKey === colourKey),
};

const retailerPermittedProvider: ImageProvider = {
  id: 'retailer-permitted',
  sourceType: 'retailer_permitted',
  priority: 2,
  getAssets: (modelKey, colourKey) => {
    const hasPermittedRetailer = retailersSeed.some((r) => r.imagePermission === 'granted');
    if (!hasPermittedRetailer) return [];
    return assets.filter((a) => a.sourceType === 'retailer_permitted' && a.modelKey === modelKey && a.colourKey === colourKey);
  },
};

const licensedApiProvider: ImageProvider = {
  id: 'licensed-api',
  sourceType: 'licensed_api',
  priority: 3,
  getAssets: (modelKey, colourKey) =>
    assets.filter((a) => a.sourceType === 'licensed_api' && a.modelKey === modelKey && a.colourKey === colourKey),
};

const manualUploadProvider: ImageProvider = {
  id: 'manual-upload',
  sourceType: 'manual_upload',
  priority: 4,
  getAssets: (modelKey, colourKey) =>
    assets.filter((a) => a.sourceType === 'manual_upload' && a.modelKey === modelKey && a.colourKey === colourKey),
};

export const imageProviders: ImageProvider[] = [
  officialPressProvider,
  retailerPermittedProvider,
  licensedApiProvider,
  manualUploadProvider,
].sort((a, b) => a.priority - b.priority);

/**
 * Resolves ONLY `licenceStatus === 'approved'` images matching the exact
 * `modelKey` and `colourKey` (never mixes generations or wrong colours).
 */
export function resolveApprovedGallery(modelKey: string, colourKey: string): ProductImageAsset[] {
  const byAngle = new Map<string, ProductImageAsset>();
  const sorted = [...assets]
    .filter((a) => a.modelKey === modelKey && a.colourKey === colourKey && a.licenceStatus === 'approved')
    .sort((a, b) => SOURCE_PRIORITY[a.sourceType] - SOURCE_PRIORITY[b.sourceType]);
  for (const a of sorted) {
    if (!byAngle.has(a.angle)) byAngle.set(a.angle, a);
  }
  return [...byAngle.values()];
}

/** Resolves all manifest slots (approved or pending) for a variant so gallery angle tabs stay structured. */
export function resolveVariantSlots(modelKey: string, colourKey: string): ProductImageAsset[] {
  const byAngle = new Map<string, ProductImageAsset>();
  const all = assets
    .filter((a) => a.modelKey === modelKey && a.colourKey === colourKey)
    .sort((a, b) => {
      if (a.licenceStatus === 'approved' && b.licenceStatus !== 'approved') return -1;
      if (b.licenceStatus === 'approved' && a.licenceStatus !== 'approved') return 1;
      return SOURCE_PRIORITY[a.sourceType] - SOURCE_PRIORITY[b.sourceType];
    });
  for (const a of all) {
    if (!byAngle.has(a.angle)) byAngle.set(a.angle, a);
  }
  return [...byAngle.values()];
}

export function getMissingMediaVariants(): { modelKey: string; colourKey: string; count: number; dominantColor: string }[] {
  const groups = new Map<string, { modelKey: string; colourKey: string; approved: number; total: number; dominantColor: string }>();
  for (const a of assets) {
    const k = `${a.modelKey}::${a.colourKey}`;
    const g = groups.get(k) ?? { modelKey: a.modelKey, colourKey: a.colourKey, approved: 0, total: 0, dominantColor: a.dominantColor };
    g.total += 1;
    if (a.licenceStatus === 'approved') g.approved += 1;
    groups.set(k, g);
  }
  return [...groups.values()]
    .filter((g) => g.approved === 0)
    .map((g) => ({ modelKey: g.modelKey, colourKey: g.colourKey, count: g.total, dominantColor: g.dominantColor }));
}
