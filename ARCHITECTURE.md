# Pricora architecture

This document describes the **future** data pipeline. None of it is implemented in the front end yet. The UI runs on a typed mock layer (`src/services`) and labels every figure "Illustrative data".

## Principles

1. **Permitted sources only.** Retailer APIs, product feeds, affiliate feeds and, where a retailer allows it, crawling.
2. **Respect the web.** Honour `robots.txt`, terms of service, rate limits and copyright. Retailers that decline are not collected.
3. **Organic ranking is independent of money.** Price, stock and deal quality decide order. Paid promotion is a separate, clearly labelled slot and never alters organic position.
4. **Strict variants.** Storage, model number, condition and warranty type each create a distinct variant. A 256GB seller-warranty unit is never merged with a 512GB official-warranty one.
5. **No invented data.** The AI assistant answers only from stored listings. If nothing matches, it says so.

## System overview

```mermaid
flowchart LR
  subgraph Sources
    A[Retailer APIs]
    B[Product feeds]
    C[Affiliate feeds]
    D[Permitted crawling]
  end
  subgraph Collection["Python collection service"]
    E[Fetchers + adapters]
    F[Normaliser]
    G[Product matcher]
  end
  R[(Redis: schedule, cache, queues)]
  P[(PostgreSQL)]
  S[Spring Boot REST API]
  N[Notification service]
  AI[AI service]
  W[React + TypeScript app]

  A & B & C & D --> E --> F --> G --> P
  R <--> E
  P --> S --> W
  S --> N
  S --> AI
  R --> S
```

## Components

| Component | Responsibility |
| --- | --- |
| Crawler scheduler | Redis-backed schedule per source, per-host rate limiting, jittered retries, a robots.txt cache. |
| Fetchers | One adapter per source type (API, feed, crawl). Each declares its permission basis and rate budget. |
| Normaliser | Cleans names, parses price to integer LKR, detects condition and warranty text, extracts model numbers. |
| Product matcher | Matches on canonical key (brand, model number, storage, colour) with a confidence score. Low-confidence matches go to a review queue instead of the catalogue. |
| Price engine | Writes offers and daily lowest-price points; detects change events. |
| Deal engine | Same six factors as `src/lib/deal.ts`: history, cross-retailer price, discount, stock, reliability, warranty. |
| Notification service | Evaluates alerts when a price changes. Channels: email, browser push, WhatsApp (where supported), Telegram. |
| AI service | Retrieval over the catalogue. Prompts include only stored facts; prices are rendered from data, never generated. |
| Spring Boot API | Auth, catalogue, offers, history, alerts, admin. Implements the DTOs in `src/types`. |

## Data model (PostgreSQL)

`product`, `retailer`, `offer`, `price_point`, `alert`, `deal_snapshot`, `crawl_run`, `match_review`. Field names mirror `src/types/index.ts`.

Key constraints:

- `product.canonical_key` is unique.
- `offer (product_id, retailer_id, condition, warranty_type, warranty_months)` identifies a listing variant.
- `price_point (product_id, date)` is unique and stores the lowest eligible new, in-stock price.

## Plugging real data into the front end

The UI depends only on the `PricoraService` interface (`src/services/types.ts`). To go live:

1. Implement `HttpPricoraService` that calls the Spring Boot endpoints and returns the same DTOs.
2. Change one line in `src/services/index.ts`.
3. Remove the "Illustrative data" labels only for data that is genuinely real. Never label mock data as live.

## Monetisation guardrails

- Affiliate links are disclosed.
- Featured retailers appear in a labelled "Promoted" slot, outside organic ranking.
- Retailer analytics and market insights use aggregated data only.
