# Pricora — Admin Console & Operations Guide

Access the Commercial Admin Console at `/admin`.

## 1. Crawl Health & Adapter Monitoring (`/admin` → Crawl health)
- View total tracked listings, catalog models, average matching confidence, adapter error rate and missing-media variant count.
- Inspect per-retailer integration adapter (`official_feed`, `affiliate_feed`, `permitted_crawl`, `seller_portal`), status (`healthy | degraded | paused`), error percentage and last sync time.
- Pause any adapter immediately if a retailer requests opt-out via `/legal/takedown`.

## 2. Image Licence Approvals (`/admin` → Image approvals)
- Every model + colour variant without an approved photo is flagged here automatically.
- To add official press imagery:
  1. Choose the exact generation-locked **Product model** (e.g. `Apple iPhone 18 Pro Max (A3409)`).
  2. Choose the exact **Colour variant** and **Gallery angle**.
  3. Select the **Source type** (`official_press`, `retailer_permitted`, `licensed_api`, or `manual_upload`) and fill in **Attribution & licence record**.
  4. Upload the transparent PNG/WebP/JPG and click **Upload & approve licence**.
- Clicking the **X** action sets `licenceStatus = rejected`, immediately hiding that image across the entire site.

## 3. Retailer Management (`/admin` → Retailers)
- Add new Sri Lankan sellers directly via the form; new entries default to **Listed retailer** (`hasSignedAgreement: false`).
- Only upgrade a seller to `verified` or `authorised` (or `hasSignedAgreement: true`) after verifying business registration documents or signed partnership contracts.

## 4. Product Matching Review Queue (`/admin` → Match queue)
- Ambiguous feed titles (missing storage, missing model code, or unclear warranty tier) appear here with confidence scores.
- Approve only when model, storage, condition and warranty match strictly; reject otherwise so variants never mix.

## 5. Revenue, Analytics & Shopper Reports (`/admin` → Revenue & logs)
- Review live affiliate/sponsored click events and user-submitted seller issue reports.
- Click **Export analytics JSON** in the header to download an audit-ready snapshot.
