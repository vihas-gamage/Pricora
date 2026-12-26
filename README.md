# Pricora

**One search. Every store. The best deal.**

A luxury, Apple-grade, white-label-ready electronics price intelligence platform for Sri Lanka. Built with React 18, TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, Lenis, Recharts, TanStack Query and Zustand.

## Quick Start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # strict TypeScript check + production build
npm run lint       # ESLint check
```

Requires Node 18+.

## Commercial & Product Highlights

- **Real Sri Lankan Seller Directory (`/retailers`, `/retailers/:slug`)**: LuxuryX, ONEi, Abans, Future World Lanka, Genxt, Singer Sri Lanka, Daraz Sri Lanka (marketplace), Kapruka, Softlogic, Dialog and SLT-Mobitel — with transparent 7-factor **Pricora Trust Scores**, verified badge tiers (`Listed retailer` until agreements are signed), branch maps and a "Report a problem" flow.
- **Licensed Product Image Pipeline (`src/services/imageProvider.ts`)**: Pluggable 4-tier provider (`official_press`, `retailer_permitted`, `licensed_api`, `manual_upload`). Only images with `licenceStatus === 'approved'` render; variants awaiting approved press media display a branded **"Image coming soon"** studio card with colour-matched ambient glow and auto-flag in Admin.
- **Flagship Gallery UX**: Colour swatches morph the backdrop glow, cross-fade + spring-rotate angles, wheel/pinch momentum zoom, 3D cursor parallax, idle float, and optional 360° spin viewer.
- **Safeguards**: Effective-price ranking (`price + delivery`), 48-hour stale-listing grey-out, unverified marketplace seller separation, and clearly labelled **Sponsored** slots independent of organic ranking.
- **Seller Portal (`/seller-portal`)**: Store claim & BR verification upload, automated feed registration, working bulk CSV price updater, click analytics and subscription plans.
- **Commercial Admin Console (`/admin`)**: Crawl health, Image Licence Approvals (with live file upload), Retailer Manager, Matching Review Queue, Seller Reports and Analytics JSON export.
- **White-Label & Investor Ready**: Single `src/config/brand.config.ts` + `src/config/retailers.seed.ts`, Demo Mode toggle, Investor Pitch page (`/pitch`), programmatic SEO (`/price/:slug`), `sitemap.xml`, and full legal templates (`/legal/*`).

## Documentation Pack

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Phase 2 full-stack pipeline (Spring Boot, PostgreSQL, Redis, Python collector)
- [IMAGES.md](./IMAGES.md) — Image licensing rules, `ImageProvider` pipeline & CDN normalisation
- [DATA-SOURCES.md](./DATA-SOURCES.md) — Real Sri Lankan seller adapters & verification rules
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Production deployment & `docker-compose.yml`
- [ADMIN-GUIDE.md](./ADMIN-GUIDE.md) — Operating the Admin Console
- [BUYER-HANDOVER.md](./BUYER-HANDOVER.md) — Turnkey transfer checklist for buyers
