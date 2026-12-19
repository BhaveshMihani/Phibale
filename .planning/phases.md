# Project Phases — PHIABLE Website Rebuild

## Phase Progress
- [x] **Phase 1: Setup & Audit** — Create `.planning/` files. Audit the old HTML, the PDF, and the `assets/` folder.
- [x] **Phase 2: Data & Image Extraction** — Extract product data from the PDF (OCR + visual verification). Map each product to its image in `assets/`. Remove all base64 images.
- [x] **Phase 3: Core Catalogue Site** — Build the catalogue site: header, hero, series tiles, catalogue grid, filters, search, product detail view, existing sections (certificates, who we serve, contact). Component polish and scroll animations. Base style stays unchanged.
- [ ] **Phase 4: SEO & Static Generation** — Static series and product pages (`/tools/` generator), titles, meta descriptions, Open Graph, JSON-LD schema, `sitemap.xml`, `robots.txt`, `404.html`, FAQ section, `SEO_KEYWORDS.md`.
- [ ] **Phase 5: Client Services & QA Testing** — Content modifications, floating WhatsApp button, WhatsApp-prefilled enquiry form, and full mobile/desktop & cross-browser testing.
- [ ] **Phase 6: Image Watermarking** — Apply subtle PHIABLE watermark to unwatermarked web-copy product images via `/tools/` script (never modifying `assets/` originals or removing existing watermarks).
- [ ] **Phase 7: Deployment Preparation** — Netlify config (`netlify.toml`, `_headers`, `_redirects`), custom domain & DNS guide, SSL/HTTPS verification checklist in `README.md`.
- [ ] **Phase 8 (LAST): Admin Area** — Server-authenticated `/admin/` (Netlify Functions + env vars) to add/edit/delete categories and products and trigger updates. **Do not start before Phases 1–7 are approved.**

## Client-Paid Services Checklist (Section 8B)
- [ ] 1. Website deployment on Netlify (`netlify.toml`, `_headers`, `_redirects`, `README.md` deploy guide)
- [ ] 2. Custom domain connection and DNS configuration guide (`README.md`)
- [ ] 3. SSL and HTTPS setup and verification checklist (no mixed content, HTTPS canonicals/sitemap)
- [ ] 4. Floating WhatsApp button and redirection (all pages, single number constant)
- [ ] 5. Product enquiry form with pre-filled WhatsApp message (code + name + form fields)
- [ ] 6. Minor website content modifications (as requested, logged in `memory.md`)
- [ ] 7. Website functionality, mobile and desktop testing (results logged in `memory.md`)

