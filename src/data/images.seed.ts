import { products } from '@/data/seed';
import type { ImageAngle, ProductImageAsset } from '@/types';

const ANGLES: { angle: ImageAngle; label: string }[] = [
  { angle: 'hero', label: 'Front hero' },
  { angle: 'back', label: 'Rear finish' },
  { angle: 'side', label: 'Side profile' },
  { angle: 'camera', label: 'Camera & detail' },
  { angle: 'angle', label: 'Three-quarter' },
];

const CHECKED_AT = '2026-12-21T06:00:00+05:30';

/**
 * Seeded image licence manifest.
 *
 * Legal compliance rule (Section 1.2):
 * - Never blindly hotlink copyrighted retailer or brand images.
 * - Never fabricate studio renders for real models.
 * - Only assets with `licenceStatus === 'approved'` may render in the UI.
 *
 * Every model + colour variant is registered with 5 gallery angle slots in
 * `pending` status awaiting official press-kit upload or retailer-permitted
 * media approval in the Admin Console (/admin → Image Approvals).
 *
 * To activate real licensed press photography in production, place approved
 * AVIF/WebP files in `public/media/<modelKey>/<colourKey>/<angle>.webp` (or
 * upload directly in Admin → Image Approvals) and set `licenceStatus: 'approved'`.
 */
const seen = new Set<string>();
export const initialImageAssets: ProductImageAsset[] = [];

for (const p of products) {
  for (const col of p.availableColors) {
    const variantKey = `${p.modelKey}::${col.colourKey}`;
    if (seen.has(variantKey)) continue;
    seen.add(variantKey);

    for (const a of ANGLES) {
      initialImageAssets.push({
        id: `img-${p.modelKey}-${col.colourKey}-${a.angle}`,
        sourceUrl: `/media/${p.modelKey}/${col.colourKey}/${a.angle}.webp`,
        sourceType: 'official_press',
        licenceStatus: 'pending',
        attribution: `Official ${p.brand} Newsroom / Press Kit (pending licence verification)`,
        width: 1600,
        height: 1600,
        checkedAt: CHECKED_AT,
        modelKey: p.modelKey,
        colourKey: col.colourKey,
        angle: a.angle,
        angleLabel: a.label,
        dominantColor: col.glowHex,
        responsiveWidths: [320, 640, 960, 1600],
      });
    }
  }
}
