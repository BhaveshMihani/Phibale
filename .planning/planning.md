# Project Planning — PHIABLE Product Catalogue Website

## 1. Product Overview
Rebuild the **PHIABLE (Premier Healthcare Industries, Delhi)** website from a single 1.88 MB base64-embedded HTML file (`Phiable-Website-Hamilton-Style.html`) into a fast, crawlable, category-wise static product catalogue website hosted on **Netlify**.

- **Brand:** PHIABLE
- **Manufacturer:** Premier Healthcare Industries, Delhi, India
- **Source of Truth for Styling:** `Phiable-Website-Hamilton-Style.html` (RULE ZERO: base styling, typography, colour tokens, and layout must remain unchanged).
- **Source of Truth for Product Data:** `assets/Phiable Catalogue 2025-26 FINAL print-1.pdf` (36 pages, flattened/no text layer — requires OCR + visual verification).
- **Source of Truth for Images:** `assets/` folder (extracted archives + originals).

## 2. Target Audience & Needs
- **Hospitals & Nursing Homes:** Need clear product categories, model codes, functions/positions (electric vs. mechanical), dimensions, and quick quote/WhatsApp enquiry.
- **Clinics & Diagnostic Centres:** Need examination couches, dialysis beds/chairs, ward equipment, and biomedical waste bins.
- **Medical Procurement & Biomedical Engineering Teams:** Need accurate per-product specifications, technical data tables (e.g., OT lights), certifications (ISO 9001, ISO 13485, ISO 14001, ISO 45001, CE, MD-5 CDSCO, WHO-GMP, FDA, BIFMA, IEC), and downloadable PDF catalogue.
- **Distributors, Dealers & Export Buyers (India, Nepal, Bhutan, South Africa, etc.):** Need manufacturer-direct credibility, OEM/customisation info, GeM listing info, dealership enquiry flow, and fast mobile/desktop access.

## 3. Project Goals
1. **Accurate Category-Wise Catalogue:** Extract every product from the 36-page PDF with real per-product descriptions, features/positions, optional features, dimensions, and technical tables (never generic/static placeholder specs).
2. **Lead Generation:** Floating WhatsApp button on all pages + enquiry form & per-product "Request a quote" buttons that open WhatsApp with pre-filled product code/name and form details.
3. **Maximum Technical & On-Page SEO:** Pre-rendered HTML catalogue grid, static HTML pages per series and per product (`/products/<series>/<slug>.html`), JSON-LD structured data (`Organization`, `WebSite`, `LocalBusiness`/`Manufacturer`, `CollectionPage`, `Product`, `FAQPage`, `BreadcrumbList`), `sitemap.xml`, `robots.txt`, Core Web Vitals optimization.
4. **Visual Continuity (RULE ZERO):** Keep the exact same brand identity, Roboto typography, `#0061af` / `#67bfbb` palette, header/sub-nav, hero, showcase sections, and pill buttons.
5. **Client Services & Post-Launch Manageability:** Branded image watermarks (Phase 6), Netlify deployment + DNS + SSL guide (Phase 7), and a secure server-validated `/admin/` area for adding/editing categories and products (Phase 8, last).

## 4. Scope
### In Scope
- Phase 1: `.planning/` setup, audit of old HTML, PDF, and `assets/`.
- Phase 2: PDF OCR + visual extraction of all products, image mapping from `assets/`, removal of all `data:image` base64 strings.
- Phase 3: Static site build (header, hero, showcase, 10 series tiles, category-wise catalogue with sub-groups/filters/search/pagination, product detail modal, highlights, dealer band, certificates, who we serve, contact/enquiry, scroll animations).
- Phase 4: Static series & product pages via `/tools/` generator, SEO metadata, JSON-LD, `sitemap.xml`, `robots.txt`, `404.html`, FAQ section, `SEO_KEYWORDS.md`.
- Phase 5: Client content tweaks, floating WhatsApp button, WhatsApp-prefilled enquiry form, desktop/mobile & cross-browser testing.
- Phase 6: Subtle PHIABLE watermark on web copies of unwatermarked product images via `/tools/` script.
- Phase 7: Netlify deployment config (`netlify.toml`, `_headers`, `_redirects`), custom domain/DNS guide, SSL/HTTPS checklist in `README.md`.
- Phase 8 (Last, after approval): Secure `/admin/` with server-side authentication (Netlify Functions + env vars) to manage categories and products.

### Out of Scope
- Visual redesign, new colour palettes, new fonts, or dark mode (forbidden by RULE ZERO).
- Frameworks or client-side build tools (React, Vue, Angular, Tailwind, jQuery).
- Inventing product specifications, dimensions, prices, ratings, or reviews.
- Modifying DNS records directly (documented as step-by-step instructions for the client).

## 5. Success Criteria
- Zero `data:image` base64 strings in any HTML, CSS, or JS file.
- Every product card shows model code, product name, summary, and links to a crawlable static product page.
- Side-by-side screenshots of old vs. new site at 360 px, 768 px, and 1280 px confirm identical base theme and typography.
- Valid JSON-LD across all pages; Lighthouse 90+ target on Performance, Accessibility, Best Practices, and SEO.
- All 7 client-paid services and Phase 8 admin delivered and verified.

