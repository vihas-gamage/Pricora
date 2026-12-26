# Pricora — Commercial Buyer Handover Checklist

This document lists every file, service, account, legal review and credential a buyer must transfer or configure when acquiring and launching Pricora.

## 1. White-Label Brand & Localisation (5-Minute Rebrand)
Edit just two files to launch under a new brand, country or currency (e.g., Pricora Maldives or Pricora India):
- [ ] `src/config/brand.config.ts` — Brand name, tagline, domain, country, currency symbol/code, contact emails, crawler User-Agent, legal notices.
- [ ] `src/config/retailers.seed.ts` — Local retailer directory, branch coordinates, warranties and integration adapters.
- [ ] `public/favicon.svg`, `public/og-default.svg`, `public/sitemap.xml`, `public/robots.txt`, `index.html` — Update domain & metadata.

## 2. Domain, DNS & Hosting Transfer
- [ ] Domain registrar transfer (`pricora.lk` or buyer domain) + DNS records (`A` / `CNAME` / `TXT` for SPF/DKIM).
- [ ] SSL/TLS certificate (automatic on Vercel / Cloudflare / Nginx + Let's Encrypt).
- [ ] Frontend hosting account (Vercel / Cloudflare Pages / Docker host).
- [ ] CDN / Object Storage bucket (Cloudflare R2 or AWS S3) for normalised AVIF/WebP product media (`/media/*`).

## 3. Phase 2 Backend & Infrastructure Accounts
- [ ] Managed PostgreSQL 16 database credentials (`DATABASE_URL`).
- [ ] Managed Redis 7 credentials (`REDIS_URL`).
- [ ] Spring Boot API host + JWT signing secret (`JWT_SECRET`).
- [ ] Python Collector worker host + per-retailer feed API keys / SFTP credentials.
- [ ] Transactional email / notification providers (Resend/SES for email, Web Push VAPID keys, WhatsApp Business API, Telegram Bot Token).

## 4. Affiliate & Commercial Partnerships
- [ ] Daraz Affiliate programme account & tracking ID.
- [ ] Kapruka / local retailer affiliate agreements (stored in writing).
- [ ] Retailer Seller Portal Stripe / PayHere billing merchant account for Rs. 25K–75K monthly plans.
- [ ] Written feed & image permissions per retailer (`hasSignedAgreement` and `imagePermission` flags).

## 5. Mandatory Pre-Launch Legal & Compliance Sign-Off
- [ ] Have a qualified lawyer review all template pages in `src/pages/Legal.tsx` (Terms, Privacy, Cookies, Affiliate Disclosure, Takedown).
- [ ] Verify every retailer's legal name, phone, branch addresses and warranty policy directly from their official website.
- [ ] Upload approved press-kit or licensed API imagery via `/admin` → **Image Approvals** (see `IMAGES.md`).
- [ ] Set `demoMode: false` default in `src/store/useApp.ts` once `HttpPricoraService` replaces `mockService` in `src/services/index.ts`.
