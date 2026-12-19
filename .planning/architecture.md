# Architecture — PHIABLE Static Product Catalogue

## 1. Tech Stack (Strict)
- **Frontend:** Plain HTML5 + CSS3 + Vanilla JavaScript (ES6+). No React, Vue, Angular, jQuery, Tailwind, or frontend bundler.
- **Hosting:** Static site on **Netlify** (drag-and-drop or Git-connected deploy, no frontend build step required for Phases 1–7; Phase 8 admin uses Netlify Functions and optional rebuild trigger if Git-backed).
- **Generator & Utility Scripts (`/tools/`):** Node.js or Python scripts run locally (and optionally in CI for Phase 8) to:
  - Extract/verify PDF catalogue data
  - Optimize/watermark web images into `assets/optimized/`
  - Generate static series pages, static product pages, `sitemap.xml`, and `robots.txt` from `data/products.json`

## 2. Folder Structure
```text
/
├── index.html                      # Main landing page (pre-rendered initial catalogue + full sections)
├── 404.html                        # Custom 404 page
├── robots.txt                      # Search engine directives + Sitemap URL
├── sitemap.xml                     # Generated XML sitemap with lastmod
├── netlify.toml                    # Netlify config (headers, redirects, functions dir in Phase 8)
├── _headers                        # Caching & security headers
├── _redirects                      # Clean URL redirects (e.g. /index.html -> /)
├── README.md                       # Setup, Netlify deploy, DNS, SSL, WhatsApp & Admin docs
├── NEEDS_CHECK.md                  # Items requiring manual client verification
├── SEO_KEYWORDS.md                 # Keyword strategy, titles, metas, post-launch SEO steps
├── css/
│   └── style.css                   # Extracted & component-polished styles (RULE ZERO preserved)
├── js/
│   ├── main.js                     # Navigation, subnav spy, filters, search, modal, WhatsApp, animations
│   └── products.js                 # Optional lightweight helper / data loader if needed
├── data/
│   └── products.json               # Single source of truth for all series & products
├── <series-slug>/
│   └── index.html                  # Static series landing pages (e.g. /hospital-beds/index.html)
├── products/
│   └── <series-slug>/
│       └── <product-slug>.html     # Static crawlable product detail pages
├── assets/                         # Untouched original source files & archives
│   ├── Phiable-Website-Hamilton-Style.html
│   ├── Phiable Catalogue 2025-26 FINAL print-1.pdf
│   ├── Certificates.rar
│   ├── FOR CATELOG.zip
│   ├── certificates/               # Extracted certificate PDFs
│   ├── for-catelog/                # Extracted product JPGs
│   └── optimized/                  # Web-ready WebP/JPG copies (watermarked in Phase 6)
├── tools/                          # Local generation, image optimization & watermarking scripts
└── .planning/                      # Project brain (planning, architecture, design, phases, rules, memory)
```

## 3. Data Flow
1. **Extraction (Phase 2):** PDF pages are rendered at 200–300 DPI, OCR'd + visually verified, and compiled into `data/products.json` with series metadata, sub-groups, product codes, names, descriptions, features, optional features, dimensions, technical_data, and mapped image paths.
2. **Image Pipeline (Phases 2 & 6):** Originals stay untouched in `assets/`. Web copies with descriptive SEO filenames (e.g., `electric-icu-bed-5-function-fc-11002.webp`) are placed in `assets/optimized/` with width/height recorded in `data/products.json`. Phase 6 applies subtle PHIABLE watermarks to unwatermarked product web copies.
3. **Static Generation (Phase 4):** `/tools/build_site.py` (or `.js`) reads `data/products.json` and HTML templates to output:
   - Pre-rendered initial catalogue cards & series tiles in `index.html`
   - Static series pages (`/<series-slug>/index.html`)
   - Static product pages (`/products/<series-slug>/<product-slug>.html`)
   - `sitemap.xml`
4. **Runtime JS (Phase 3+):** `js/main.js` enhances the pre-rendered DOM with live series filtering, sub-group display, search by name/code, "Show more" pagination (batches of 12), quick-view product modal, certificate lightbox, enquiry-to-WhatsApp prefill, and `IntersectionObserver` scroll animations.

## 4. Naming Conventions
- **Series Slugs:** Clean, keyword-rich, lowercase-hyphenated (e.g., `hospital-beds`, `hospital-bed-accessories`, `transfer-stretchers-and-trolleys`, `examination-couches-and-tables`, `gynae-and-obstetric-beds`, `hospital-chairs-and-wheelchairs`, `ot-tables-and-lights`, `ward-equipment`, `infant-care-equipment`, `biomedical-waste-management`).
- **Product Slugs:** `<descriptive-name>-<lowercase-code>` (e.g., `electric-icu-bed-5-function-super-deluxe-fc-11002`).
- **Image Filenames:** `<product-slug>.webp` (or `-2.webp` for alternate views).
- **Site URL Placeholder:** Single `SITE_URL` constant (e.g., `https://www.example.com`) used consistently across canonicals, Open Graph, JSON-LD, and `sitemap.xml`, documented in `README.md`.
- **WhatsApp Constant:** Single `WHATSAPP_NUMBER` constant in `js/main.js` (e.g., `918851742371` or placeholder `91XXXXXXXXXX` pending client confirmation).

