# Pricora — Data Sources & Retailer Verification

## Seeded Sri Lankan Electronics Sellers (`src/config/retailers.seed.ts`)

| Retailer | Domain | Focus | Integration Adapter | Initial Label |
| --- | --- | --- | --- | --- |
| LuxuryX | luxuryx.lk | Apple, Samsung, Google Pixel, DJI | `permitted_crawl` | Listed retailer |
| ONEi | onei.lk | Multi-brand phones, laptops, smart accessories | `seller_portal` | Listed retailer |
| Abans | buyabans.com | Electronics & appliance chain; Authorised Apple service provider (per listings) | `official_feed` | Listed retailer |
| Future World Lanka | futureworld.com.lk | Apple & consumer electronics; Authorised Apple service provider (per listings) | `official_feed` | Listed retailer |
| Genxt | genxt.lk | Apple reseller & service; Authorised Apple service provider (per listings) | `official_feed` | Listed retailer |
| Singer Sri Lanka | singersl.com | Nationwide showrooms: phones, laptops, appliances | `official_feed` | Listed retailer |
| Daraz Sri Lanka | daraz.lk | Marketplace (DarazMall + independent third-party sellers) | `affiliate_feed` | Marketplace |
| Kapruka | kapruka.com | Online electronics & same-day delivery | `affiliate_feed` | Listed retailer |
| Softlogic | mysoftlogic.lk | Retail chain & official brand distribution | `official_feed` | Listed retailer |
| Dialog | dialog.lk | Telecom operator TRCSL-approved device offers | `official_feed` | Listed retailer |
| SLT-Mobitel | mobitel.lk | Telecom operator device offers & regional branches | `permitted_crawl` | Listed retailer |

## Pre-Launch Verification Checklist (Mandatory)

Before launching commercially:
1. Verify each retailer's exact legal entity name, domain, showroom addresses, telephone/WhatsApp numbers and current warranty wording directly from their official website.
2. Keep `hasSignedAgreement: false` (which displays **"Listed retailer"**) until a signed partnership or feed agreement is executed. Never imply endorsement or official affiliation without written consent.
3. Keep `imagePermission: 'pending'` or `'none'` until the retailer grants written permission to display their product imagery.

## Safe Collection Methods (`integrationType`)

1. **`official_feed`** (preferred): CSV, XML, JSON or Google Merchant feed provided by the retailer with permission.
2. **`affiliate_feed`**: Approved affiliate network product feeds.
3. **`permitted_crawl`**: Public price checks ONLY where `robots.txt` and Terms of Service permit it, with conservative rate limits, identifying User-Agent (`PricoraBot/1.0 (+https://pricora.lk/legal/takedown)`), and immediate opt-out compliance.
4. **`seller_portal`**: Self-service price/stock uploads by verified retailers at `/seller-portal`.

## Fields Collected vs Prohibited

- **Collect only**: product name, model code, specifications, price, stock status, condition, warranty terms, delivery fee, product URL, and (only if permitted) image URLs.
- **Never copy wholesale**: retailer editorial descriptions, customer reviews or unpermitted media.
- **Always link out**: every offer row links directly to the original retailer store to complete purchase.

## Freshness & Marketplace Safeguards

- Every listing displays its source adapter, source record ID and `Last updated X hours ago`.
- Listings older than **48 hours** (`brandConfig.freshness.staleAfterHours`) are automatically greyed out and excluded from Best Price highlights.
- Unverified third-party marketplace sellers (e.g. non-DarazMall sellers on Daraz) are separated into an **"Unverified marketplace sellers"** caution block and excluded from Best Price unless the user explicitly toggles them on.
