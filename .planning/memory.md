# Project Memory Log — PHIABLE Website Rebuild

- **Past:** Phase 1 (Setup & Audit), Phase 2 (PDF extraction & image mapping into `data/products.json` and `assets/optimized/`), and Phase 3 (Core catalogue site: `css/style.css`, `js/main.js`, `index.html`, `tools/render_index.py`) are complete.
- **Present:** Phase 3 complete; waiting for user's "go" to start Phase 4 (SEO, static series & product pages, JSON-LD schema, sitemap, robots, 404, FAQ, `SEO_KEYWORDS.md`).
- **Future:** Phase 4 (SEO & static pages) -> Phase 5 (Client services & QA) -> Phase 6 (Watermarking) -> Phase 7 (Netlify deployment prep) -> Phase 8 (Admin area, last).

---

## [2026-12-17 18:48] Phase 1: Initial Setup, Asset Extraction & Audit
- Phase: Phase 1 (Step 0 + Audit)
- What changed:
  - Created `assets/`, `assets/certificates/`, `assets/for-catelog/`.
  - Moved `Certificates.rar`, `FOR CATELOG.zip`, and `Phiable Catalogue 2025-26 FINAL print-1.pdf` into `assets/`.
  - Copied `Phiable-Website-Hamilton-Style.html` into `assets/Phiable-Website-Hamilton-Style.html` (kept original in root as reference).
  - Extracted `Certificates.rar` (11 certificate PDFs) and `FOR CATELOG.zip` (3 JPG product images).
  - Audited `Phiable-Website-Hamilton-Style.html`: 10 series, 122 products, 136 `data:image/` base64 occurrences, 0 WhatsApp links, Roboto 300/400/500, `#0061af` / `#67bfbb` theme.
  - Audited `Phiable Catalogue 2025-26 FINAL print-1.pdf`: 36 pages, 0 extractable text characters (outlined/flattened; requires OCR + visual verification).
  - Created `.planning/planning.md`, `.planning/architecture.md`, `.planning/design.md`, `.planning/phases.md`, `.planning/rules.md`, `.planning/memory.md`, and `NEEDS_CHECK.md`.
- Why: Step 0 and Phase 1 requirements to establish project memory/rules and audit all input assets before building.
- Decisions: Extracted archives into dedicated subfolders (`assets/certificates/`, `assets/for-catelog/`) so originals stay clean and organized; kept `Phiable-Website-Hamilton-Style.html` in root as well as `assets/` for easy side-by-side comparison.
- Issues / needs check:
  - `FOR CATELOG.zip` only contains 3 JPG images (`IMG-20260124-WA0047 (2).jpg`, `IMG-20260423-WA0023 (2).jpg`, `IMG20250729164652 (1).jpg`), whereas the catalogue has 122+ products. Logged in `NEEDS_CHECK.md`.
  - `Certificates.rar` contains 11 PDF files rather than JPG/PNG images; will need rendering to clean web images (or client-supplied image files) in Phase 2/3. Logged in `NEEDS_CHECK.md`.
- Next: Present Phase 1 summary and audit findings to user and wait for "go" before starting Phase 2.



## [2026-12-17 18:54] Phase 2: PDF Data Extraction & Image Mapping
- Phase: Phase 2
- What changed:
  - Rendered all 36 pages of `assets/Phiable Catalogue 2025-26 FINAL print-1.pdf` at 200 DPI and ran `pytesseract` OCR; visually verified codes, OT light technical tables, and accessories on pages 15–16, 24, 26, 27, and 36.
  - Created `tools/extract_catalogue.py` and generated `data/products.json` with **130 products across 10 series** (including all 20 bed accessories on PDF pages 15–16, up from 12 in the old HTML).
  - Converted 3 original product photos from `assets/for-catelog/` (`PHI-101`, `PHI-101D`, `PHI-101WS`), 11 certificate PDFs from `assets/certificates/`, 5 brand images (`phiable-logo.webp`, `hero-cover-icu-room.webp`, `factory-manufacturing.webp`, `nurse-control-panel-acp.webp`, `central-locking-castors.webp`), and 127 PDF-fallback product crops into `assets/optimized/` as WebP with recorded `width`/`height`.
  - Copied `assets/Phiable Catalogue 2025-26 FINAL print-1.pdf` to `assets/Phiable_Catalogue_2026-27.pdf` for clean download linking.
  - Updated `NEEDS_CHECK.md` with PDF-fallback image list, products without dimensions/descriptions in the PDF, and contact comparison.
- Why: Phase 2 requirement to extract accurate per-product data from the PDF and replace all base64 images with external WebP files.
- Decisions: Used 250 DPI PDF page bounding-box crops for the 127 products lacking original files in `assets/for-catelog/`, and flagged them in `NEEDS_CHECK.md` per Image Rule 3.
- Issues / needs check:
  - 127 products use PDF-fallback crops pending original image files from the client.
  - 4 Chair Series products (`PHI-304`, `PHI-305`, `PHI-306`, `PHI-306C`) and 20 Bed Accessories have no dimensions or bullet descriptions printed in the PDF.
  - Contact details on PDF page 36 match the old HTML 100%; WhatsApp number defaults to domestic number `918851742371` pending confirmation.
- Next: Present Phase 2 summary and product table to user and wait for "go" before starting Phase 3.


## [2026-12-17 19:20] Phase 3: Core Catalogue Site Built
- Phase: Phase 3
- What changed:
  - Created `css/style.css` preserving all RULE ZERO tokens (`--blue:#0061af`, `--blue-d:#004b88`, `--teal:#67bfbb`, `--teal-bg:#e1f2f1`, greys, `--rad:8px`), Roboto (`300/400/500`), header, subnav, hero, showcase, and pill button styles; replaced CSS SVG data-URI checkmark with pure CSS borders; added sub-group headers/chips, dynamic modal spec tables/badges, `:focus-visible` states, responsive breakpoints (`1180px`, `820px`, `480px`), and scroll-reveal animations (`.reveal-up`, `.reveal-left`, `.reveal-right`, `.reveal-pop`, `.reveal-zoom`, `prefers-reduced-motion`).
  - Created `js/main.js` with `data/products.json` loading, series tiles, filter chips, sub-group chips & sub-group grid headings, live search by name/code, "Show more" in batches of 12, empty state, dynamic per-product modal (only rendering sections present in `products.json`), certificate lightbox, focus-trap + `Esc` modal accessibility, scroll-spy subnav, `IntersectionObserver` scroll animations, and WhatsApp enquiry prefill.
  - Created `tools/render_index.py` and generated `index.html` with pre-rendered series tiles, first 12 product cards, 6 certificates, and "Download full catalogue (PDF)" button.
  - Verified zero `data:image` occurrences across `index.html`, `css/style.css`, and `js/main.js`.
- Why: Phase 3 requirement to build the improved static catalogue site while keeping RULE ZERO intact.
- Decisions: Pre-rendered the 10 series tiles and first 12 product cards directly in `index.html` for SEO crawlability and instant first paint, with `js/main.js` enhancing filtering, search, pagination, and quick-view modal.
- Issues / needs check: None new; static product pages linked from cards (`products/<series-slug>/<product-slug>.html`) will be generated in Phase 4.
- Next: Present Phase 3 summary to user and wait for "go" before starting Phase 4.


## [2026-12-17 19:50] Phase 3 Fix: Removed Redundant Secondary Nav Bar
- Phase: Phase 3 (User feedback)
- What changed:
  - Removed `<nav class="sub">` from `tools/render_index.py` and regenerated `index.html`.
  - Updated `scroll-padding-top` in `css/style.css` from `130px` to `96px`.
  - Updated scroll-spy in `js/main.js` to track `#nav a` directly instead of `#subnav a`.
- Why: User reported having two nav bars ("we have two nav bars one is useless fix this thing") with duplicate links.
- Decisions: Kept the primary sticky `<header>` (`#nav`) with active underline scroll-spy and removed the redundant `.sub` bar.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-17 19:52] Phase 3 Fix: Reordered Navbar Links to Match Page Flow
- Phase: Phase 3 (User feedback)
- What changed: Reordered `#nav` in `tools/render_index.py` and regenerated `index.html` to: `Products` → `Why Phiable` → `Dealers` → `Quality` → `About us` → `Contact`.
- Why: `#dealer` appears before `#quality` and `#about` on the page, so the previous order (`Quality` → `About us` → `Dealers`) was out of sequence.
- Decisions: Matched navbar order 1:1 with top-to-bottom page section order.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4.


## [2026-12-17 19:57] Note: Suggested Website Section Order & Modular Structure
- Phase: Phase 3 (Planning note)
- What changed: Recorded client/team suggested section order in `.planning/memory.md` and `.planning/design.md`:
  `Hero → Trust Badges (Quick Facts) → Flagship → Series & Catalogue (merged) → Why Phiable (open) → Services & Support → Who We Serve → Certificates → Dealer → Contact & Quote`.
- Why: User noted this suggested order may be requested/adjusted by the client later, so the page generator (`tools/render_index.py`) should keep sections modular for easy reordering.
- Decisions: Keep section blocks in `tools/render_index.py` modular so any client-requested reordering in Phase 5 (minor content/layout modifications) can be applied cleanly without touching CSS/JS logic.
- Issues / needs check: Confirm with client whether to apply this exact section order in Phase 5.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-17 20:08] Phase 2/3 Fix: Re-extracted All 127 PDF Product Images to Perfection
- Phase: Phase 3 (Image extraction fix)
- What changed:
  - Fixed Page 15 coordinates (`FC-1013`, `FC-1014`, and all 8 accessories) and Page 23 (`PHI-302P` vs `PHI-303C` swap).
  - Upgraded `tools/extract_catalogue.py` to extract raw embedded PDF images (`doc.extract_image(xref)` + `smask` alpha compositing onto white + placement flips), completely eliminating overlapping blue code-badge slivers, card border lines, and text overlaps (including `PHI-306C`).
  - Added precise corner-badge masking for the 7 images (`FC-2004`, `FC-2008`, `FC-5001`, `FC-5002`, `FC-9004`, `FC-9005`, `PHI-510`) and `BM-301` where badges were baked into the raster image.
  - Visually verified all 130 product images across 4 generated contact sheets (`sheet_1.png`–`sheet_4.png`) and individual checks, then regenerated `data/products.json` and `index.html`.
- Why: User reported cropped/improper images on Bed Accessories (caused by shifted Page 15 bounding boxes) and requested perfection across all product images.
- Decisions: Extracted raw embedded PDF images with alpha masks instead of page-rendered crops wherever possible so zero UI badges or borders appear in product thumbnails.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-17 21:42] Phase 3 Redesign: Unified 50:50 Flagship Showcase Component
- Phase: Phase 3 (Flagship showcase redesign per user specification)
- What changed:
  - Replaced the two separate `.show` blocks for `PHI-101` and `PHI-101D` in `tools/render_index.py` (and regenerated `index.html`) with a single unified `<section class="flagship-sec" id="flagship">` featuring accessible `role="tablist"` product tabs (`PHI-101 · Electric ICU Bed` and `PHI-101D · Electric Dialysis Bed`).
  - Added scoped `.flagship-*` CSS in `css/style.css` (without altering `.show`, `.img`, `.card`, header, hero, overview, catalogue, certs, contact, or footer): 50:50 desktop layout (`1fr 1fr`), left column with subtle `#0061af` semicircle behind the product photo, right column with clean white-background typography, `.chk` feature list, `openByCode()` and `prefill()` CTAs, 350ms fade+slide transition, `prefers-reduced-motion` support, and tablet/mobile responsive stacking.
  - Added `initFlagshipTabs()` in `js/main.js` with click + keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
  - Tested `rembg` (`u2net` and `isnet-general-use`) on `PHI-101` and `PHI-101D` showroom photos; both left background stretcher/floor artifacts and eroded white headboard edges, so retained the original `assets/for-catelog/` WebP assets per user fallback instruction and logged the limitation.
  - Tested rendered `#flagship` in headless Chrome at `1280px`, `900px`, and `375px` widths.
- Why: User requested a unified 50:50 flagship showcase with tabs, semicircle `#0061AF` backdrop, no alternating layout, and no floating cards.
- Decisions: Retained original `assets/for-catelog/` assets after testing two `rembg` models to avoid erasing equipment details or leaving background stretcher ghosts.
- Issues / needs check: Reliable automated background removal on the two workshop photos is limited by adjacent beds/stretchers; clean studio cutouts from the client would allow transparent placement in front of the semicircle.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 09:32] Phase 3 Refinement: Optical Symmetry in Product Range (#products)
- Phase: Phase 3 (Product Range refinement)
- What changed:
  - Scoped `.tiles` / `.tile` refinements in `css/style.css`: fixed uniform image-stage height (`168px` desktop, `156px` `<=1180px`, `148px` `<=820px`) with `overflow: hidden` and `align-items: stretch`, eliminating the vertical expansion bug on tall/narrow images (`Ward Equipment Series` `FC-3001`, `ar=0.58`).
  - Added category-specific CSS optical scale variables (`--tile-s`) per `[data-series]` (`beds: 1` with `mix-blend-mode: normal; border-radius: 6px`, `accessories/transfer/examination/ward: 1.06`, `gynae: 1.05`, `infant: 1.04`, `chairs/ot: 1.02`, `bmw: 1.08`) so wide/narrow products maintain equal visual prominence without clipping.
  - Verified before-and-after browser screenshots at `1280px` and `900px` and cleaned up all temporary test HTML/PNG files.
- Why: User requested optical alignment and symmetry across `#products` without shrinking products or sacrificing visual impact.
- Decisions: Used CSS-only `[data-series]` custom properties (`--tile-s`) and a fixed `.ph` stage height so `index.html`, `js/main.js`, and `data/products.json` needed zero structural changes.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 09:35] Phase 3 Update: Replaced Flagship Tabs with Manual Carousel
- Phase: Phase 3 (Flagship carousel update)
- What changed:
  - Replaced `.flagship-tabs` with `.flagship-controls` (`#flagshipCount`, `#flagshipPrev`, `.flagship-dots`, `#flagshipNext`) in `tools/render_index.py`, `index.html`, and `css/style.css`.
  - Replaced `initFlagshipTabs()` with `initFlagshipCarousel()` in `js/main.js` (strictly manual Prev/Next, dot indicators, and ArrowLeft/ArrowRight keyboard navigation; no autoplay).
  - Kept the 50:50 layout, `#0061af` semicircle backdrop, content, CTAs, and responsive rules unchanged.
- Why: User requested a manual carousel with previous/next buttons and indicators instead of tabs.
- Decisions: Added a compact `1 / 2` counter alongside Prev/Next circular buttons and pill dot indicators matching existing `--blue` / `--g2` tokens.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 09:44] Phase 3/6 Update: Transparent Backgrounds & Mandatory Watermark Across All 130 Products
- Phase: Phase 3 / Watermarking
- What changed:
  - Created `tools/process_transparent_watermarked.py` and processed all 130 product images in `assets/optimized/products/` into transparent RGBA WebP files (without touching stock images: `hero-cover-icu-room.webp`, `factory-manufacturing.webp`, `phiable-logo.webp`, or certificates).
  - Removed studio white backgrounds & enclosed white cutouts via border-connected flood-fill + anti-aliased edge feathering; used PDF native studio alpha cutouts for `PHI-101` (Page 5) and `PHI-101D` (Page 17) and `rembg` (`isnet-general-use` + `alpha_matting`) for `PHI-101WS`, keeping all `assets/` originals untouched.
  - Preserved existing `PREMIER HEALTHCARE INDUSTRIES` watermarks on all 86 already-watermarked images and restored the matching diagonal `PREMIER HEALTHCARE INDUSTRIES` watermark (36° grey at ~20% opacity) on all remaining 44 product images so 100% of product images display the watermark.
  - Updated `data/products.json` dimensions and regenerated `index.html`.
  - Visually verified all 130 transparent watermarked images on tinted `#e1f2f1` contact sheets + Flagship Carousel & Product Range browser preview, then cleaned up temporary verification directories.
- Why: User required clean transparent backgrounds on all product images and mandatory `PREMIER HEALTHCARE INDUSTRIES` watermark preservation across Flagship Carousel, Product Range, Catalogue, and Product Details.
- Decisions: Used PDF studio cutouts for `PHI-101` and `PHI-101D` (matching the reference HTML) so they float cleanly over the Flagship `#0061AF` semicircle without workshop clutter.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 09:44] Phase 3 Fix: Flipped PHI-101 Image Horizontally
- Phase: Phase 3 (Image orientation fix)
- What changed: Updated `pdf_studio_special` in `tools/process_transparent_watermarked.py` (`flip_x=False`) and re-exported `assets/optimized/products/electric-icu-bed-with-embedded-controls-phi-101.webp` so the bed faces left while keeping the `PREMIER HEALTHCARE INDUSTRIES` watermark upright.
- Why: User requested rotating/flipping the `PHI-101` image 180° horizontally.
- Decisions: Applied the horizontal flip before compositing the watermark so the watermark text remains readable.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 10:34] Phase 3 Fix: Restored Broken Hero Component After Rollback
- Phase: Phase 3 (Hero component fix)
- What changed: Regenerated `index.html` from `tools/render_index.py` to remove the leftover `<div class="hero-bg" aria-hidden="true"><img src="assets/optimized/brand/hero-icu-room.webp" ...></div>` element inside `.hero`.
- Why: After an external rollback removed `.hero-bg` CSS from `css/style.css`, the leftover `<div class="hero-bg">` in `index.html` rendered as an unstyled ~600px block above the Hero heading and CTAs.
- Decisions: Regenerated `index.html` cleanly from `tools/render_index.py` (which already had the original Hero markup) rather than adding CSS workarounds.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 12:35] Phase 3 Update: Moved Catalogue Section to Dedicated catalogue.html Page
- Phase: Phase 3 (Catalogue page separation)
- What changed:
  - Updated `tools/render_index.py` to generate both `index.html` and `catalogue.html`.
  - Removed `#catalogue` from `index.html` and added a centered "View full catalogue (130 products)" + "Download full catalogue (PDF)" CTA row at the bottom of `#products`.
  - Converted `#products` series tiles into `<a href="catalogue.html?series=...">` links (and updated header/footer `e-Catalog` links to `catalogue.html`).
  - Built `catalogue.html` with the full `#catalogue` section (series chips, sub-group chips, live search, pre-rendered 12 cards, "Show more products", PDF download, and modal).
  - Updated `js/main.js` to support `?series=`, `?q=`, and `?quote=` query parameters for seamless navigation between `index.html` and `catalogue.html`.
  - Verified `catalogue.html` and `catalogue.html?series=beds` in headless Chrome and cleaned up temporary screenshots.
- Why: User requested moving the catalogue section to a separate page with a "View full catalogue" button at the bottom of the Product Range section.
- Decisions: Kept `data/products.json` and `js/main.js` shared across both pages with URL query parameter support (`?series=`, `?q=`, `?quote=`) so deep-linking and quote prefill work cleanly.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 13:36] Phase 3 Update: Pagination & Lazy Loading
- Phase: Phase 3 (Catalogue pagination & lazy loading)
- What changed:
  - Replaced "Show more products" with full 12-item-per-page pagination (`#pager`: `← Prev`, page numbers with ellipsis, `Next →`, `aria-current="page"`, and `Showing X–Y of Z products (Page P of N)`) in `js/main.js`, `css/style.css`, `tools/render_index.py`, and `catalogue.html`.
  - Added URL state syncing (`?series=`, `?sub=`, `?page=`, `?q=`) via `history.replaceState` so paginated/filtered views are shareable and reloadable.
  - Added `loading="lazy" decoding="async"` across all below-the-fold product cards, series tiles, and certificate images.
  - Verified `catalogue.html?page=2` in headless Chrome and cleaned up the temporary screenshot.
- Why: User requested pagination and lazy loading.
- Decisions: Rendered 12 cards per page across both "All" and series-filtered views so large categories (e.g., 30 beds, 25 ward items) stay lightweight and fast.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 13:38] Phase 3 Polish: Smooth Dropdown, Modal, Gallery & Card Animations
- Phase: Phase 3 (Micro-animations)
- What changed:
  - Added smooth height & opacity open/close animation to the Why Phiable `.acc details` accordion in `js/main.js` and `css/style.css` (using Web Animations API with `prefers-reduced-motion` guard).
  - Added smooth opacity + scale-slide open and close transitions (`220ms–260ms`) to the View Details / Certificate `.modal` & `.mbox` in `css/style.css` and `js/main.js`.
  - Added smooth image crossfade to the Why Phiable gallery (`#gmain`), subtle hover lift to `.sv` ("Who we serve") cards, and slide-down animation (`navDrop`) to the mobile `.nav.open` menu.
  - Verified `js/main.js` syntax via `node --check js/main.js`.
- Why: User requested slight animations for dropdown opening/closing, View Details modal/cards, and Why Phiable cards section.
- Decisions: Used CSS transitions + native `Element.animate()` for `<details>` height so no external animation library was needed and `prefers-reduced-motion` disables them cleanly.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 13:45] Phase 3 Polish: Custom Styled Enquiry Type Dropdown
- Phase: Phase 3 (UI polish)
- What changed:
  - Added `.cselect`, `.cselect-btn`, `.cselect-menu`, `.cselect-opt` styles in `css/style.css` using PHIABLE's `--blue`, `--teal-bg`, `--g1`, `--g2`, and `--rad` tokens with smooth open/close and chevron rotation animations.
  - Added `initCustomSelects()` in `js/main.js` to progressively enhance `form.q select` (`#ftype`) while keeping the native `<select>` synced for `FormData`, keyboard navigation (`ArrowUp`/`ArrowDown`/`Esc`), and programmatic updates (e.g. `"Apply for dealership"`).
  - Verified `node --check js/main.js`.
- Why: Native browser `<select>` popup conflicted with the rounded, clean PHIABLE UI.
- Decisions: Progressively enhanced the native `<select>` rather than replacing it, preserving form submission, accessibility, and no-JS fallback.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 13:47] Phase 3 Polish: Upgraded "Who We Serve" Icons & Cards
- Phase: Phase 3 (UI polish)
- What changed:
  - Upgraded the 5 `#about` (`.serve`) SVG icons in `tools/render_index.py` & `index.html` to distinct healthcare/institutional icons (multi-wing hospital with cross, graduation cap, pillared government building, microscope, and heart-with-medical-cross).
  - Updated `.sv` and `.sv-ico` in `css/style.css` to `#fff` cards with `1px solid var(--g2)` border and `54px × 54px` `--teal-bg` icon badges containing `28px` `--blue` stroke icons (`stroke-width: 1.6`).
  - Verified rendered `#about` in headless Chrome, cleaned up temporary preview files, and logged.
- Why: User requested better suiting icons and proper sizing in the "Who we serve" section.
- Decisions: Framed `#fff` cards on the `--g1` section background with `--teal-bg` icon badges so the cards and icons have clear contrast and visual hierarchy.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-18 14:02] Phase 3 Polish: Add Home Nav Link, Group Home Sections & Remove Hero Top Buttons
- Phase: Phase 3 (UI polish)
- What changed:
  - Updated `tools/render_index.py` and regenerated `index.html` and `catalogue.html`:
    - Added `Home` (`#home`) as the first link in `#nav` on `index.html` (and `index.html#home` on `catalogue.html`), and pointed the header logo link to `#home`.
    - Wrapped `.hero` and `#overview` ("Inspired by caregivers. Designed for patients.") inside `<div id="home">...</div>`.
    - Removed `.hero .top` (the `← Products`, `Contact`, and `Print` buttons) from `.hero`, and updated the Hero `Explore the range` CTA to `#flagship` so `Products` starts at Flagship Equipment.
  - Updated `css/style.css`: set `.hero .wrap { padding-top: 72px; padding-bottom: 72px }`, removed `.hero .top`, and set `.hero h1 { margin-top: 0 }`.
  - Updated `js/main.js` `initNavigation()`: mapped `#home` to `#home` and both `#flagship` and `#products` to `#flagship` in the `IntersectionObserver` scroll-spy.
  - Verified `python tools/render_index.py`, `node --check js/main.js`, and visually inspected `index.html` in headless Chrome (`1280×900`), then cleaned up the temporary screenshot.
- Why: User requested adding a Home link, grouping Hero + Overview under Home, starting Products at Flagship Equipment, removing the Back to Products/Contact/Print buttons, and updating active-section tracking.
- Decisions: Used `<div id="home">` rather than `<section id="home">` so it does not inherit `section { padding: 100px 0 }` and preserves existing spacing.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).
