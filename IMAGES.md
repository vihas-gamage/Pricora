# Pricora — Product Image Licensing & Pipeline Guide

## Core Policy (Non-Negotiable)

1. **No blind hotlinking or scraping.** Product photographs are copyrighted. Pricora never scrapes or hotlinks images from retailer websites without written permission.
2. **No fabricated renders for real models.** AI-generated or generic studio shapes are not used to impersonate real hardware models.
3. **Strict generation & colour matching.** Images are keyed by `modelKey` (brand + model + model code, storage-independent) and `colourKey`. An `iPhone 18 Pro Max` (`apple-iphone-18-pro-max-a3409`) can never inherit an `iPhone 17 Pro Max` photo.
4. **Licence gate in UI.** `ProductImage` and `ProductGallery` (`src/components/ui/ProductImage.tsx`) will **only** render an `<img>` when `asset.licenceStatus === 'approved'`.
5. **Branded missing-media state.** When no approved image exists for a variant, Pricora renders a branded **"Image coming soon"** studio card with the variant's true colour ambient glow and shimmer, and automatically flags that `modelKey + colourKey` in **Admin Console → Image Approvals** (`/admin`).

## Pluggable `ImageProvider` Priority Order

Implemented in `src/services/imageProvider.ts`:

| Priority | `sourceType` | Description |
| --- | --- | --- |
| 1 | `official_press` | Official manufacturer newsroom & press kits (Apple Newsroom, Samsung Newsroom, Sony Press, ASUS Press, etc.) within published editorial usage guidelines and attribution. |
| 2 | `retailer_permitted` | Retailer-supplied product feeds where `retailer.imagePermission === 'granted'` (backed by written permission or partner agreement). |
| 3 | `licensed_api` | Commercial product-data / GTIN / UPC image services (e.g. Icecat, Syndigo, CNET Content Solutions) with active licence. |
| 4 | `manual_upload` | Owner-uploaded images in **Admin Console → Image Approvals** where the owner holds rights. |

## Asset Schema (`ProductImageAsset`)

Every image record stores:
- `sourceUrl`, `sourceType`, `licenceStatus` (`approved | pending | rejected`)
- `attribution`, `width`, `height`, `checkedAt`
- `modelKey`, `colourKey`, `angle` (`hero | back | side | camera | detail | angle`), `angleLabel`
- `dominantColor` (used to drive the ambient radial glow behind the hero product)
- `responsiveWidths` (`[320, 640, 960, 1600]`), `blurDataUrl`, optional `spinFrames[]` (360° viewer)

## Normalisation Pipeline (Production CDN)

When onboarding official press-kit assets into `public/media/<modelKey>/<colourKey>/` or an S3/Cloudflare R2 bucket:

1. Remove background where appropriate (transparent PNG/WebP) and trim transparent padding.
2. Export standardised `1:1` (search cards) and `4:5` (hero/gallery) crops.
3. Generate AVIF & WebP derivatives at **320px, 640px, 960px, 1600px** plus a tiny blur-up placeholder.
4. Extract dominant colour hex into `dominantColor` so each colour swatch smoothly morphs the product backdrop glow.
5. Approve the manifest record in `/admin` → **Image Approvals**.

## Testing Approved Media Right Now

Open `/admin` → **Image Approvals**, select `Apple iPhone 18 Pro Max (A3409)` and any colour (e.g. `Desert Titanium`), upload an official press PNG/WebP from your computer, enter its attribution, and click **Upload & approve licence**. It immediately renders across Hero, Search, Compare and the iPhone 18 Pro Max gallery.
