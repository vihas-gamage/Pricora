# Pricora — Deployment Guide

## Quick Local Preview

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # TypeScript strict check + Vite production bundle in /dist
```

## Full-Stack Production Stack (`docker-compose.yml`)

The included `docker-compose.yml` wires all five production services:

| Service | Port | Role |
| --- | --- | --- |
| `frontend` | `80` / `443` | Nginx serving the compiled React + Vite SPA (`dist/`) with SPA fallback and `/media` static cache |
| `api` | `8080` | Phase 2 Spring Boot 3 REST API (catalogue, offers, history, auth, alerts, seller portal, admin) |
| `postgres` | `5432` | PostgreSQL 16 primary store (`product`, `retailer`, `offer`, `price_point`, `image_asset`, `alert`) |
| `redis` | `6379` | Redis 7 cache, crawl scheduler queues and rate-limit buckets |
| `collector` | internal | Python data-collection service (`official_feed`, `affiliate_feed`, `permitted_crawl` respecting `robots.txt`) |

### Run Frontend Container Today

```bash
docker compose up --build frontend
```

### Enable Full Phase 2 Stack

1. Copy `.env.example` values into `.env` (PostgreSQL password, Redis password, JWT secret, CDN bucket URL, `VITE_API_BASE_URL`).
2. Add your Spring Boot backend in `./backend` and Python collector in `./collector` (the compose file is pre-wired with healthchecks and shared network).
3. Run:

```bash
docker compose --profile full up -d --build
```

## Static Hosting (Vercel / Cloudflare Pages / Netlify)

1. Build command: `npm run build`
2. Output directory: `dist`
3. Configure SPA rewrite (`/* -> /index.html` status `200`).
4. Point `pricora.lk` (or your white-label domain in `src/config/brand.config.ts`) to your host with HTTPS enabled.
5. Submit `https://<domain>/sitemap.xml` to Google Search Console.
