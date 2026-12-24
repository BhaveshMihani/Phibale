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


## [2026-12-19 19:19] Remove PDF Brochure Download & Clean Up Tools/Temporary Files
- Phase: Phase 3 (content & cleanup)
- What changed:
  - Replaced all 3 `Download full catalogue (PDF)` links (`index.html` Hero, `index.html` Product Range bottom, and `catalogue.html` header actions) with `Request brochure on WhatsApp` links pointing to `https://wa.me/918851742371` with a pre-filled brochure request message.
  - Deleted `assets/Phiable_Catalogue_2026-27.pdf` so the brochure PDF is not exposed for download on the site.
  - Removed the `tools/` folder (`extract_catalogue.py`, `process_transparent_watermarked.py`, `render_index.py`, `__pycache__/`) as requested.
  - Verified zero `.pdf` or `download` references remain in `index.html`, `catalogue.html`, `js/main.js`, and `css/style.css`, and visually verified both pages in headless Chrome before deleting temporary screenshots.
- Why: Client requested removing all PDF brochure download functionality so visitors must message on WhatsApp to request the full brochure, and requested removing temporary files and the `tools/` Python scripts folder.
- Decisions: Kept the original source file `assets/Phiable Catalogue 2025-26 FINAL print-1.pdf` untouched in `assets/` (unlinked from any HTML/JS/CSS) per the asset-preservation rule; noted for the user in case they want to exclude it before Netlify upload.
- Issues / needs check: None.
- Next: Wait for user's "go" to start Phase 4 (SEO & static pages).


## [2026-12-21 20:54] Apply Permanent PREMIER HEALTHCARE INDUSTRIES Watermark to All Certificate Images
- Phase: Phase 3 / Phase 6 (certificate watermarking)
- What changed:
  - Analyzed the existing diagonal `PREMIER HEALTHCARE INDUSTRIES` watermark on product images (`assets/optimized/products/`).
  - Re-rendered all 11 certificate images in `assets/optimized/certs/` directly from the untouched source PDFs in `assets/certificates/` and permanently baked a centered diagonal `PREMIER HEALTHCARE INDUSTRIES` watermark (Arial Bold, `rgba(70, 70, 70, 58)`, ~22.7% opacity, scaled to 76% of the image diagonal and angled bottom-left to top-right for both portrait and landscape orientations) into each `.webp` file.
  - Visually verified the resulting `.webp` certificate images (`md-5-licence.webp`, `startup-india-dpiit-certificate.webp`, etc.).
- Why: User requested applying the existing Premier Healthcare watermark permanently and directly onto all certificate images rather than via a CSS/UI component overlay.
- Decisions: Re-rendered from `assets/certificates/*.pdf` so the watermark was applied cleanly in a single pass with no double-layering, while keeping `assets/certificates/*.pdf` untouched.
- Issues / needs check: None.
- Next: Await user confirmation on the anti-copy / scraper-deflection plan or `"go"` for Phase 4.


## [2026-12-21 20:57] Strengthen Certificate Watermark Visibility
- Phase: Phase 3 / Phase 6 (certificate watermarking)
- What changed: Re-rendered all 11 certificate `.webp` files in `assets/optimized/certs/` from `assets/certificates/*.pdf` using `Arial Black` (`ariblk.ttf`) at `rgba(55, 55, 55, 82)` (~32% opacity) so the diagonal `PREMIER HEALTHCARE INDUSTRIES` watermark is bolder and clearly visible across all certificates without obscuring text, seals, or QR codes.
- Why: User requested a bolder, more visible watermark on all certificates while preserving readability.
- Decisions: Switched from `arialbd.ttf` at ~22.7% opacity to `ariblk.ttf` at ~32% opacity.
- Issues / needs check: None.
- Next: Await user confirmation on the anti-copy / scraper-deflection plan or `"go"` for Phase 4.


## [2026-12-21 21:05] Update Hero Lead & Overview Card Copy (GeM OEM Messaging)
- Phase: Phase 3 / Phase 5 (minor website content modification)
- What changed:
  - Updated Hero `.lead` paragraph in `index.html` to: `"GeM OEM Registered Manufacturer, serving hospitals and government healthcare institutions."`
  - Updated `#overview` card heading and body copy in `index.html` to `"Engineered for Healthcare. Built on Trust."` and the two-paragraph GeM Registered OEM copy.
- Why: Client requested updating the Hero subtitle and Overview section text.
- Decisions: Preserved the `.t` two-tone heading structure (`Engineered for Healthcare. <span>Built on Trust.</span>`) and existing card styling.
- Issues / needs check: None.
- Next: Await user's next instruction or `"go"` for Phase 4.


## [2026-12-21 21:13] Remove Request Brochure on WhatsApp Buttons
- Phase: Phase 3 / Phase 5 (UI cleanup)
- What changed: Removed all 3 `Request brochure on WhatsApp` buttons from `index.html` (Hero `.acts` and Product Range `.more`) and `catalogue.html` (`.sec-actions`).
- Why: User requested removing the `Request brochure on WhatsApp` button.
- Decisions: Also removed the empty `.sec-actions` container in `catalogue.html` so no stray empty flex item remains.
- Issues / needs check: None.
- Next: Await user's next instruction or `"go"` for Phase 4.


## [2026-12-22 14:17] Show Only Key & Distinct Specifications in View Details Modal
- Phase: Phase 3 / Phase 5 (product detail refinement)
- What changed:
  - Updated `openProductModal()` in `js/main.js` to display only concise, distinct product details instead of dumping the full PDF spec sheet:
    - Motor/crank/function badges (`prod.motors`, `prod.cranks`, `prod.functions`)
    - Concise 1-line distinct overview (`prod.summary`)
    - Up to 4 key, distinct highlights (`Key Highlights`) filtered to deprioritize generic boilerplate lines
    - Overall `Dimensions` (`prod.dimensions`), when present
    - Up to 4 `Key Technical Specs` rows (`prod.technical_data`), when present
    - A footer note: `"Full technical specification sheet and optional configurations are available on request."`
  - Removed rendering of repetitive `positions`, `standard_accessories`, and `optional_features` lists from the modal.
  - Added `.msummary` and `.mnote` styles in `css/style.css` using existing tokens.
  - Verified `node --check js/main.js`.
- Why: User requested showing only the necessary and distinct specifications of each product in "View details" rather than exposing all specifications.
- Decisions: Kept motor/function badges, `summary`, up to 4 non-generic highlights, `dimensions`, and top 4 `technical_data` rows so every product remains clearly differentiated while protecting full spec sheets.
- Issues / needs check: None.
- Next: Await user's next instruction or `"go"` for Phase 4.


## [2026-12-22 14:28] Remove "Open product page" and "Full specs" Options
- Phase: Phase 3 / Phase 5 (UI cleanup)
- What changed:
  - Removed `#mfull` (`Open product page`) from the product modal actions in `index.html`, `catalogue.html`, and `js/main.js`.
  - Removed `<a class="lnk" ...>Full specs →</a>` from `cardHtml()` in `js/main.js` and from all pre-rendered product cards in `catalogue.html`.
  - Verified `node --check js/main.js` and confirmed zero remaining `mfull`, `Open product page`, or `Full specs` references across `index.html`, `catalogue.html`, and `js/main.js`.
- Why: User requested removing both the "Open product page" and "Full specs" options.
- Decisions: Kept the "View details" modal button, "Request a quote", and "Enquire on WhatsApp" actions intact.
- Issues / needs check: None.
- Next: Await user's next instruction or `"go"` for Phase 4.


## [2026-12-22 14:35] Add GeM Categories Section Above Product Range
- Phase: Phase 3 / Phase 5 (GeM category showcase)
- What changed:
  - Added `<section class="gem-sec" id="gem-categories">` in `index.html` directly above `#products` ("Product range"), titled **"40+ Product Categories. Available on Government e-Marketplace."**
  - Added a 5-column responsive grid (`.gem-grid`, `.gem-card`, `.gem-ico`) in `css/style.css` (5 columns desktop, 3 columns tablet, 2 columns mobile) with custom `--blue` stroke SVG icons inside `--teal-bg` icon badges for all 10 featured GeM categories:
    1. ICU Bed (V2)
    2. Patient Bed (Fowler)
    3. Patient Bed (Semi Fowler)
    4. Paediatric Patient Bed for ICU and HDU
    5. Treatment Couch (V2)
    6. Emergency Recovery Trolley (V2)
    7. Ceiling OT Light (V2)
    8. Delivery Bed (V2)
    9. Operating Table (V2)
    10. Blood Donor Couch (V2)
  - Updated `initNavigation()` scroll-spy in `js/main.js` so `#gem-categories` keeps `Products` active in `#nav`.
  - Also removed the remaining `Request brochure on WhatsApp` link in `index.html` Hero `.acts` spotted during visual verification.
- Why: User requested a dedicated section above Product Range listing the 10 featured GeM categories with suitable icons.
- Decisions: Used `var(--g1)` section background with subtle `var(--g2)` top/bottom borders so `#flagship` (`#fff`), `#gem-categories` (`var(--g1)`), and `#products` (`#fff`) separate cleanly while matching `.sv` card styling.
- Issues / needs check: None.
- Next: Await user's next instruction or `"go"` for Phase 4.


## [2026-12-22 14:49] Restyle GeM Categories Section with Brand-Matched Colorful Tiles
- Phase: Phase 3 / Phase 5 (GeM category styling)
- What changed:
  - Updated `.gem-card` and `.gem-ico` in `css/style.css` to use a 4-tone alternating PHIABLE brand palette (`--blue: #0061af`, deep clinical teal `#1f8a86`, `--blue-d: #004b88`, and `--teal-bg: #e1f2f1`) with crisp white/brand icons and clean hover lift.
  - Added `.gem-badge` (`GeM Registered OEM`) and wrapped the heading block inside a `<div>` in `index.html` `.sec-h` so the badge, heading, and subtitle stack cleanly left-aligned.
  - Visually verified the rendered section in headless Chrome (`1280×2900`) and deleted the temporary screenshot.
- Why: User shared the client's colorful diamond GeM graphic as inspiration and asked for a colorful treatment that still complements the website's existing design system.
- Decisions: Kept the clean 5×2 rounded-rectangle grid (`--rad: 8px`) and PHIABLE's blue/teal color family instead of rotated diamonds so it integrates seamlessly with the rest of the site.
- Issues / needs check: None.
- Next: Await user's next instruction or `"go"` for Phase 4.


## [2026-12-22 14:52] Replace Header e-Catalog Link with WhatsApp Redirect Icon
- Phase: Phase 3 / Phase 5 (header utility action)
- What changed: Replaced the `e-Catalog` link and document icon in the top header `.hr` utility bar of `index.html` and `catalogue.html` with a `WhatsApp` redirect link (`https://wa.me/918851742371?text=...`, `target="_blank" rel="noopener noreferrer"`) and matching outline WhatsApp SVG icon.
- Why: User requested replacing the `e-Catalog` header item with a WhatsApp redirect icon and pre-filled message.
- Decisions: Used a stroke-based WhatsApp SVG matching the existing `Call` and `Search` icons in `.hr`.
- Issues / needs check: None.
- Next: Await user's next instruction (including preference on GeM card styling vs. Hamilton Medical reference or `"go"` for Phase 4).


## [2026-12-22 15:02] Apply Brand-Matched Colorful Card Styling to "Who We Serve" Section
- Phase: Phase 3 / Phase 5 (section styling consistency)
- What changed: Updated `.sv`, `.sv:hover`, `.sv-ico`, `.sv svg`, and `.sv h3` in `css/style.css` to match the 4-tone alternating PHIABLE brand palette used in `#gem-categories` (`--blue: #0061af`, `#1f8a86` clinical teal, `--blue-d: #004b88`, and `--teal-bg: #e1f2f1`) with crisp white/brand icons and unified hover lift.
- Why: User requested applying the same colorful, brand-matched treatment to the "Who we serve" cards (`#about`).
- Decisions: Reused the exact 4-tone alternating color system and spacing rhythm from `.gem-card` for visual consistency across sections.
- Issues / needs check: None.
- Next: Await user's next instruction or `"go"` for Phase 4.


## [2026-12-22 15:04] Reduce Excess Side Whitespace Across Layout Containers
- Phase: Phase 3 / Phase 5 (layout spacing polish)
- What changed:
  - Updated `.wrap` and `.sub ul` in `css/style.css` from `max-width: 1248px; padding: 0 48px` to `max-width: 1480px; padding: 0 28px`.
  - Updated `.hd` padding from `0 32px` to `0 28px` (and gap from `40px` to `36px`) so header and page content edges align cleanly.
  - Tightened mobile (`@media(max-width:820px)`) `.wrap`/`.sub ul` padding to `0 18px` and `.hd` padding to `0 16px`.
  - Verified visually at `1440×2600` in headless Chrome and deleted the temporary screenshot.
- Why: User noted the site had too much empty space on the left and right sides.
- Decisions: Widened the content container to `1480px` with `28px` side padding so wide desktop screens use horizontal space effectively while keeping comfortable breathing room.
- Issues / needs check: None.
- Next: Await user's next instruction or `"go"` for Phase 4.


## [2026-12-22 15:10] Add Server-Authenticated Catalogue Admin (/admin/)
- Phase: Phase 8 (Admin area)
- What changed:
  - Created `/admin/` (`admin/index.html`, `admin/admin.css`, `admin/admin.js`) using PHIABLE's existing theme, Roboto typography, and components, with `<meta name="robots" content="noindex, nofollow">` and zero credentials in frontend code.
  - Created `netlify/functions/admin-auth.js` (zero-dependency Node): verifies `userId` and `password` against Netlify environment variables (`ADMIN_USER`, `ADMIN_PASS`, `ADMIN_SESSION_SECRET`) using `crypto.timingSafeEqual`, enforces IP rate limiting (5 failed attempts -> 5-minute lockout), and issues an 8-hour HMAC-SHA256 signed session token.
  - Created `netlify/functions/admin-save.js`: verifies Bearer session token on every write and commits uploaded images (`assets/optimized/products/`) + updated `data/products.json` to GitHub via GitHub Contents API (`GITHUB_TOKEN`, `GITHUB_REPO`, `GITHUB_BRANCH`), triggering an automatic Netlify redeploy.
  - Added `netlify.toml` and `_headers` (`X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store` for `/admin/*` and `/.netlify/functions/*`).
  - Added local `Download products.json` backup export and optional client-side `PREMIER HEALTHCARE INDUSTRIES` watermark on uploaded product images.
  - Verified syntax of all JS files (`node --check`), tested `admin-auth.js` handler (`401` on bad password/tampered token, `200` on valid login/token verify), visually inspected `admin/index.html` in headless Chrome, and fixed `.admin-login-card` centering (`margin: 0 auto`).
- Why: User requested a separate admin page to add/manage categories and products, protected by a static User ID and password not exposed to the frontend.
- Decisions: Used Netlify Functions + environment variables + HMAC session tokens so credentials never appear in HTML, JS, or Git, and GitHub Contents API for persistent updates to `data/products.json` on a static Netlify deployment.
- Issues / needs check: None.
- Next: User needs to set `ADMIN_USER`, `ADMIN_PASS`, `ADMIN_SESSION_SECRET`, and (for live publishing) `GITHUB_TOKEN`, `GITHUB_REPO`, `GITHUB_BRANCH` in Netlify environment variables.


## [2026-12-22 16:22] Move Admin to /adminproductaddpage/ & Add Dedicated Sub-category Controls
- Phase: Phase 8 (Admin area)
- What changed:
  - Renamed `admin/` to `adminproductaddpage/` so the admin page is only accessible via `/adminproductaddpage` (unlisted on all public pages).
  - Updated `netlify.toml` and `_headers` to apply `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store` to `/adminproductaddpage/*`.
  - Added a dedicated **Add Sub-category to Existing Category** form (`#subcatForm`) and sub-category display in `adminproductaddpage/index.html` & `adminproductaddpage/admin.js`, plus a dynamic `<datalist>` (`#pSubgroupList`) on the Product form populated with the selected category's sub-categories.
  - Verified `node --check adminproductaddpage/admin.js` and confirmed zero public links to `/adminproductaddpage`.
- Why: User requested a hidden custom path (`/adminproductaddpage`) and explicit support for adding products, categories, and sub-categories.
- Decisions: Renamed the directory directly rather than keeping `/admin/` so no predictable `/admin/` route exists.
- Issues / needs check: None.
- Next: User can test locally at `http://localhost:8888/adminproductaddpage/` via `npx netlify-cli dev`.


## [2026-12-22 16:27] Replace Sub-category Datalist with Real Dropdown + New Sub-category Option
- Phase: Phase 8 (Admin area fix)
- What changed: Replaced the `<input list="pSubgroupList">` in `adminproductaddpage/index.html` and `adminproductaddpage/admin.js` with a real `<select id="pSubgroup">` populated with the selected category's sub-categories plus a `+ Add new sub-category…` option that reveals `#pSubgroupNew`.
- Why: Native `<input list>` did not behave as a visible dropdown in the Add New Product form.
- Decisions: Merged `cat.subgroups` and existing product `subgroup` values so all sub-categories always appear in the dropdown.
- Issues / needs check: None.
- Next: Ready for user to test `/adminproductaddpage/`.


## [2026-12-22 16:30] Add Pagination to Admin "Browse Existing Products" Tab
- Phase: Phase 8 (Admin area enhancement)
- What changed:
  - Added `#browseCount` and `#browsePager` to `#browseTab` in `adminproductaddpage/index.html`.
  - Added `BROWSE_PAGE_SIZE = 12`, `browsePage` state, `renderBrowsePager()`, and page-reset on filter/search in `adminproductaddpage/admin.js`, reusing `.pager` / `.pg-btn` / `.pg-num` styles.
  - Updated `adminproductaddpage/admin.css` so `#browseTab .admin-list` expands cleanly per page without an inner scrollbar.
  - Verified `node --check adminproductaddpage/admin.js`.
- Why: User requested pagination for the Browse Existing Products tab.
- Decisions: Matched the 12-items-per-page size and `.pager` component styling used on `catalogue.html`.
- Issues / needs check: None.
- Next: Ready for user to test `/adminproductaddpage/` or proceed to Phase 4/7.


## [2026-12-22 16:33] Fix Admin Top Spacing, Remove Download JSON & Preserve Back Navigation
- Phase: Phase 8 (Admin area polish)
- What changed:
  - Removed the inherited `100px` `<section>` top/bottom padding on `#loginView` and `#dashboardView` in `adminproductaddpage/admin.css` and tightened `.admin-main` padding to `28px 0 64px`.
  - Removed the `Download products.json` button (`#downloadJsonBtn` and `downloadJson()`) from `adminproductaddpage/index.html` and `adminproductaddpage/admin.js`.
  - Updated `View Catalogue` in `adminproductaddpage/index.html` to `../catalogue.html?from=adminproductaddpage`, updated `js/main.js` to switch the catalogue back-link to `⟵ Back to Admin` (`adminproductaddpage/`) when navigated from admin, and added a `pageshow` (`e.persisted`) handler in `adminproductaddpage/admin.js` to re-verify the session on browser Back.
  - Verified `node --check` on both `adminproductaddpage/admin.js` and `js/main.js`.
- Why: User reported excess empty space above "Catalogue Manager.", asked to remove `Download products.json`, and asked for Back navigation from View Catalogue to return to the admin source page (re-prompting sign-in if needed).
- Decisions: Overrode `section { padding: 100px 0 }` specifically on `#loginView, #dashboardView` so public site sections remain untouched.
- Issues / needs check: None.
- Next: Ready for user to test `/adminproductaddpage/` or proceed to Phase 4/7.


## [2026-12-22 16:34] Fix Admin Pagination Button Classes to Match Site Design
- Phase: Phase 8 (Admin area polish)
- What changed: Updated `renderBrowsePager()` in `adminproductaddpage/admin.js` to use `.pg-btn`, `.pg-btn.on`, and `.pg-ellipsis` directly inside `#browsePager` so all page numbers and Prev/Next buttons match the pill pagination styling in `css/style.css`.
- Why: Page number buttons previously used unstyled `.pg-num` / `.pg-dots` classes instead of `.pg-btn` / `.pg-ellipsis`.
- Decisions: Reused the exact `.pager` classes from `css/style.css` rather than duplicating pagination CSS.
- Issues / needs check: None.
- Next: Ready for user verification.


## [2026-12-22 16:41] Add Centered Clear-Form Confirmation Modal & Discard Unsaved Uploaded Images
- Phase: Phase 8 (Admin area polish)
- What changed:
  - Added centered confirmation modal (`#clearConfirmModal`) in `adminproductaddpage/index.html` and `.admin-modal` / `.admin-modal-box` styles in `adminproductaddpage/admin.css` (dead-center overlay, Esc & backdrop close).
  - Separated `draftImageUpload` (current unsaved form) from `stagedImageUploads` (only populated when staging a product, and only persisted when clicking `Save & Publish Changes`).
  - Updated `resetProductForm()` to clear every field, file input (`#pImageFile`), image path (`#pImagePath`), `draftImageUpload`, and reset the preview image back to the default placeholder.
  - Updated `netlify/functions/admin-save.js` to accept `imageUploads` array so multiple staged product images publish cleanly on `Save & Publish Changes`.
  - Verified `node --check` on `adminproductaddpage/admin.js` and `netlify/functions/admin-save.js`.
- Why: User requested that clearing the form discards any uploaded image and unsaved product data, nothing is saved until Save & Publish is pressed, and Clear Form opens a dead-center confirmation modal.
- Decisions: Kept `admin-save.js` backwards compatible with single `imageUpload` as well as `imageUploads` array.
- Issues / needs check: None.
- Next: Ready for user verification.


## [2026-12-22 16:45] Real-Time Full "View Details" Live Preview in Admin
- Phase: Phase 8 (Admin area polish)
- What changed:
  - Updated `#prodPreviewCard` in `adminproductaddpage/index.html` and `updatePreview()` in `adminproductaddpage/admin.js` to render all details shown by the site's `View details` modal: `code · sub-category`, name, category, motors/cranks/functions badges, summary, up to 4 distinct `Key Highlights`, `Dimensions`, up to 4 `Key Technical Specs` rows, and the spec-sheet availability note.
  - Bound real-time `input` and `change` listeners to all product fields (`#pMotors`, `#pCranks`, `#pFunctions`, `#pHighlights`, `#pDimensions`, `#pTech`, `#pWatermark`, etc.) so every keystroke updates the sticky preview card immediately.
  - Verified `node --check adminproductaddpage/admin.js`.
- Why: User requested the live preview card to show all View Details fields and update in real time as details are typed or changed.
- Decisions: Reused `.mbadges`, `.msummary`, `.msec`, `.chk`, `.mdim`, `.spec-tbl`, and `.mnote` classes from `css/style.css` and made `.admin-preview-col` sticky on desktop.
- Issues / needs check: None.
- Next: Ready for user verification.


## [2026-12-22 16:46] Show All Entered Key Highlights & Technical Rows in Admin Live Preview
- Phase: Phase 8 (Admin area fix)
- What changed: Removed the 4-item cap and boilerplate filter in `updatePreview()` in `adminproductaddpage/admin.js` so every line entered in `Key Highlights` and `Technical Data Rows` appears immediately in the Live Preview card.
- Why: User noted that highlights beyond line 4 (e.g. lines 5–6 in `FC-5002`) were hidden in the Live Preview.
- Decisions: Kept `updatePreview()` 100% WYSIWYG with the admin form inputs.
- Issues / needs check: None.
- Next: Ready for user verification.


## [2026-12-22 16:49] Enforce 4-Bullet Limit on Key Highlights in Admin Product Form
- Phase: Phase 8 (Admin area polish)
- What changed:
  - Updated `adminproductaddpage/index.html` to label Key Highlights as `(max 4 bullets, one per line)` with a live `#pHighlightsCount` (`0 / 4`) counter.
  - Updated `adminproductaddpage/admin.js` to block adding a 5th bullet via `Enter` or paste (`input` & `keydown` handlers) and cap saved `highlights` at 4 items in `handleProductSubmit()` and `updatePreview()`.
  - Verified `node --check adminproductaddpage/admin.js`.
- Why: User requested limiting Key Highlights to 4 bullets max when adding a product so it matches the 4-bullet cap in the public View Details modal.
- Decisions: Enforced the limit both interactively while typing/pasting and on submit.
- Issues / needs check: None.
- Next: Ready for user verification.


## [2026-12-22 16:52] Add Local Netlify Dev Save Support & Clean Up admin-save Error Message
- Phase: Phase 8 (Admin area)
- What changed:
  - Updated `netlify/functions/admin-save.js` so when `process.env.NETLIFY_DEV === "true"` and GitHub env vars are not set, **Save & Publish Changes** writes uploaded images (`assets/optimized/products/...`) and `data/products.json` directly to disk for local testing.
  - Removed the obsolete `'Download products.json'` reference from the 501 configuration message.
  - Verified `node --check netlify/functions/admin-save.js`.
- Why: User tested **Save & Publish Changes** locally without `GITHUB_TOKEN`/`GITHUB_REPO` configured and hit the 501 error.
- Decisions: Restricted direct disk writes strictly to `NETLIFY_DEV === "true"` while keeping GitHub Contents API for production Netlify deployments.
- Issues / needs check: None.
- Next: User can re-test **Save & Publish Changes** locally under `npx netlify-cli dev` or set GitHub env vars on Netlify for live publishing.


## [2026-12-22 16:56] Add Static HTML Code Generator Modal for index.html, catalogue.html & products.json
- Phase: Phase 8 (Admin static export workflow)
- What changed:
  - Added `#exportHtmlBtn` ("Get HTML Code") and `#htmlExportModal` in `adminproductaddpage/index.html` and `adminproductaddpage/admin.css`.
  - Implemented `openHtmlExportModal()` in `adminproductaddpage/admin.js` generating copy-ready HTML for:
    1. `index.html` Product Range tile (`#tiles`) with updated category product count
    2. `catalogue.html` Category filter chip (`#chips`) with updated count
    3. `catalogue.html` Product card (`#grid`) for the newly added/edited product
    4. Updated `data/products.json` (reflecting all selected categories, sub-categories, and products) + download buttons for any uploaded watermarked `.webp` images.
  - Updated `publishChanges()` so if GitHub publishing is not configured (501) or unavailable, it automatically opens `#htmlExportModal` instead of failing with a GitHub setup error.
  - Verified `node --check adminproductaddpage/admin.js`.
- Why: User wanted a simple static-site workflow without configuring GitHub tokens/env vars, generating HTML snippets for `index.html` and `catalogue.html` with updated categories and sub-categories.
- Decisions: Kept local `netlify dev` disk-saving intact while adding the zero-config static HTML & JSON export modal for production static hosting.
- Issues / needs check: None.
- Next: Ready for user verification.


## [2026-12-22 17:04] Convert Project to React (Vite) + Netlify Blobs
- Phase: Tech stack migration (user-approved rules update)
- What changed:
  - Updated `.planning/rules.md` Section B to allow **React + Vite + Netlify Functions + Netlify Blobs** while preserving RULE ZERO (exact existing styling, tokens, Roboto `300/400/500`, layout, zero `data:image`).
  - Added `package.json`, `vite.config.js`, and Vite `index.html`; copied `assets/optimized/` → `public/assets/optimized/`, `data/products.json` → `public/data/products.json`, `css/style.css` → `src/styles/site.css`, and `adminproductaddpage/admin.css` → `src/styles/admin.css`.
  - Built React app (`src/main.jsx`, `src/App.jsx`, `src/context/CatalogueContext.jsx`, `src/hooks/useScrollReveal.js`, `src/components/Header.jsx`, `src/components/Footer.jsx`, `src/components/Modal.jsx`, `src/components/CustomSelect.jsx`, `src/pages/HomePage.jsx`, `src/pages/CataloguePage.jsx`, `src/pages/AdminPage.jsx`) preserving every existing section, animation, custom dropdown, WhatsApp link, pagination (12/page), concise 4-highlight View Details modal, and all `/adminproductaddpage` features (real sub-category dropdown, max 4 highlights counter, dead-center clear confirmation modal, unsaved image discard, sticky real-time View Details live preview, Back-to-Admin return link).
  - Upgraded `netlify/functions/` to ESM Netlify Functions v2 with **Netlify Blobs** (`@netlify/blobs`): `admin-auth.js`, `admin-save.js` (Blobs primary + `NETLIFY_DEV` local disk fallback), `catalogue-data.js` (live Blobs JSON with fallback to `/data/products.json`), and `catalogue-image.js` (serves uploaded watermarked WebP images from Blobs).
  - Updated `netlify.toml` (`command = "npm run build"`, `publish = "dist"`, SPA redirects, `noindex` headers on `/adminproductaddpage*` and `/.netlify/functions/*`).
  - Verified `npm run build` (clean `dist/` in 1.50s), zero `data:image` strings in `src/` or `dist/`, ESM `admin-auth.js` (`401`/`200`/`200`/`401`), and visually verified `/`, `/catalogue`, and `/adminproductaddpage` screenshots in headless Chrome before cleaning up temp screenshots.
- Why: User asked to update rules to React, keep exact visual parity and functionality, and use Netlify Blobs on Netlify's Free tier without GitHub token setup.
- Decisions: Reused the exact existing CSS stylesheets (`site.css`, `admin.css`) and kept `public/data/products.json` as seed data with Netlify Blobs as the live override store.
- Issues / needs check: None.
- Next: Ready for user to test locally via `npx netlify-cli dev` or deploy to Netlify.


## [2026-12-22 17:06] Clean Up Superseded Pre-React Files & Update .gitignore
- Phase: Post-migration cleanup
- What changed:
  - Updated `.gitignore` to ignore `node_modules/`, `dist/`, `.netlify/`, `.env*`, and logs (previously only `.netlify` was ignored, causing 2,000+ untracked files in Git).
  - Removed superseded pre-React duplicates: `catalogue.html`, `adminproductaddpage/`, `data/`, `js/`, `css/`, duplicate `assets/optimized/` (canonical web copies live in `public/assets/optimized/`), and `.netlify/` local cache (1,143 files).
  - Updated `netlify/functions/admin-save.js` `NETLIFY_DEV` fallback to write only to `public/data/products.json`.
  - Kept all original source files in `assets/` untouched and verified `npm run build` passes cleanly (1.38s).
- Why: User asked to remove unnecessary files after seeing 2k+ files.
- Decisions: Kept `node_modules/` (needed by Vite locally) and `dist/` (build output) properly gitignored rather than breaking the build.
- Issues / needs check: None.
- Next: Ready for user to test locally or deploy to Netlify.


## [2026-12-22 17:09] Add Vite Dev Middleware for Local Netlify Functions (Single Server)
- Phase: Developer experience / local testing fix
- What changed:
  - Added `localNetlifyFunctionsPlugin` (`apply: "serve"`) to `vite.config.js` to run `/.netlify/functions/admin-auth`, `admin-save`, `catalogue-data`, and `catalogue-image` directly inside `npm run dev` — eliminating the need for a separate `npx netlify-cli dev` server locally while keeping production Netlify builds completely unchanged.
  - Loads `ADMIN_USER`, `ADMIN_PASS`, and `ADMIN_SESSION_SECRET` from a gitignored `.env` file (or shell env vars) in dev mode only.
  - Added `.env.example` template (no real credentials).
  - Verified `npm run build` succeeds cleanly.
- Why: User got `"Authentication server unavailable"` running `npm run dev` and asked to avoid running a separate server.
- Decisions: Restricted middleware strictly to `apply: "serve"` so no dev code or credentials ever enter `dist/`.
- Issues / needs check: None.
- Next: User creates local `.env` (or sets shell env vars) and runs `npm run dev`.


## [2026-12-22 17:16] Auto-Apply Active Product Form Edits on Save & Publish
- Phase: Admin area bug fix
- What changed:
  - Diagnosed why user's `ABCDEFGH` edit to `SS Head & Foot Panel with Laminated Board` didn't save: `public/data/products.json` was written cleanly at `17:12:46`, but `handlePublish()` only sent `draftCat` and ignored un-staged edits still sitting in the Product form if `Add / Update in Catalogue` wasn't clicked first.
  - Extracted `applyFormProductToCatalogue()` in `src/pages/AdminPage.jsx` so:
    1. Existing product metadata (`width`, `height`, `image_source`, `positions`, and list ordering) is preserved when editing.
    2. Clicking **Save & Publish Changes** automatically applies any active edits in the Product form (`editProdSlug` or filled `pName` + `pSummary`) and any `draftImageUpload` before saving.
  - Verified `npm run build` succeeds cleanly.
- Why: Prevented silent loss of un-staged edits when clicking **Save & Publish Changes** directly.
- Decisions: Made **Save & Publish Changes** auto-apply active form edits and reset the form upon successful publish.
- Issues / needs check: None.
- Next: User can re-enter `ABCDEFGH` (or edit any product) and click **Save & Publish Changes** directly to verify it updates `/catalogue` immediately.


## [2026-12-22 17:21] Add Visible Floating Toast & Unpublished Changes Badge in Admin
- Phase: Admin area UX polish
- What changed:
  - Added a fixed floating `.admin-toast` notification (bottom-right, auto-dismisses after 5s, clickable to dismiss) in `src/styles/admin.css` and `src/pages/AdminPage.jsx` via `notify()`.
  - Added an unmistakable **Unpublished changes** badge (`.admin-unsaved-badge`) next to **Save & Publish Changes** whenever a product, category, or sub-category is staged/edited/deleted, clearing only once **Save & Publish Changes** succeeds.
  - Updated `handleProductSubmit()` to scroll smoothly to top after staging so both the top banner and toast are immediately visible.
  - Verified `npm run build` succeeds cleanly.
- Why: User reported feeling like nothing happened after clicking Save, and assuming clicking Add/Update had already published because the form cleared with the message scrolled off-screen.
- Decisions: Kept the staging model intact while making staged vs. published state impossible to miss.
- Issues / needs check: None.
- Next: User can test editing `SS Head & Foot Panel with Laminated Board` in `/adminproductaddpage` and clicking Save & Publish Changes.


## [2026-12-22 17:40] Require Image When Adding a New Category (Used on Home Page)
- Phase: Admin area & Home page integration
- What changed:
  - Added required **Category Image** upload (`#catFileInput`), optional permanent `PREMIER HEALTHCARE INDUSTRIES` watermark checkbox, live thumbnail preview, and validation in `src/pages/AdminPage.jsx` (`processCategoryImageFile()`, `resetCategoryForm()`, `handleCategorySubmit()`).
  - Updated `handleCategorySubmit()` to save `image` on the category object and stage `cImageUpload` into `stagedImageUploads` so it persists to Netlify Blobs (or local disk in dev) on **Save & Publish Changes**.
  - Updated `src/pages/HomePage.jsx` Product Range tiles to prefer `s.image` before falling back to the first product's image, so new categories display their uploaded image immediately even before products are added.
  - Verified `npm run build` succeeds cleanly.
- Why: User requested requiring an image when adding a new category so the home page Product Range tile has an image to display.
- Decisions: Made image upload required for new categories and optional when editing an existing category that already has an image.
- Issues / needs check: None.
- Next: Ready for user verification.


## [2026-12-22 17:48] Deep-Dive Pre-Demo QA Audit & Mobile Responsive Fixes
- Phase: Pre-demo QA verification
- What changed:
  - Audited `public/data/products.json` and `dist/`: **10 series, 130 products, 11 certificates, 0 duplicate slugs, 0 missing images, 0 missing hardcoded assets**.
  - Audited `src/` for forbidden strings: **0 `data:image`, 0 `.pdf`, 0 `Full specs`, 0 `Open product page`, 0 `Download full catalogue`, 0 `Request brochure on WhatsApp`**.
  - Verified all 4 Netlify Functions syntax (`node --check`) and tested `admin-auth.js` end-to-end (`401,401,401,401,429` lockout, `200` valid login, `200` valid Bearer verify, `401` tampered token).
  - Visually inspected desktop (`1440px`), mobile (`480px`), and admin (`1280px`) screenshots. Found and fixed:
    1. Hardcoded `fontSize: 48` on `/catalogue` `<h1>` → replaced with responsive `.cat-h1` (`48px` desktop, `32px` ≤820px, `28px` ≤480px).
    2. Added `overflow-x: clip` on `html, body`, constrained `.show .img.cover` on mobile (`width: 100%; overflow: hidden; padding: 0`), and collapsed `.gem-grid` to `1fr` at `≤480px`.
  - Rebuilt `dist/` cleanly (`npm run build`, 1.14s), re-verified `cat_mobile_fixed.png` (zero overflow, crisp alignment), and cleaned up all temporary QA screenshots.
- Why: Client demo in 40 minutes — deep-dive verification requested.
- Decisions: Fixed mobile overflow directly in `src/styles/site.css` and `src/pages/CataloguePage.jsx` without changing desktop visual appearance.
- Issues / needs check: None — site is ready for the client demo.
- Next: Present concise pre-demo QA report and quick demo checklist.


## [2026-12-22 18:37] Add Show/Hide Password Toggle on Admin Login Page
- Phase: Admin area UX polish
- What changed:
  - Added `showPass` state and an accessible eye / eye-off toggle button (`.admin-pass-wrap` + `.admin-pass-toggle`) inside the password field on `src/pages/AdminPage.jsx`.
  - Added styling in `src/styles/admin.css` using PHIABLE's `--mid`, `--blue`, and `--teal-bg` tokens.
  - Verified `npm run build` passes cleanly.
- Why: User requested a view-password button on the login password field.
- Decisions: Used inline outline SVGs matching the site's icon style with `aria-label` and `aria-pressed`.
- Issues / needs check: None.
- Next: Ready for user verification.


## [2026-12-22 18:49] Add Missing Floating WhatsApp Button & Restore .hero .wrap Selector
- Phase: Phase 5 (client services checklist completion)
- What changed:
  - Added `src/components/WhatsAppFloat.jsx` and mounted it inside `src/App.jsx` so a floating bottom-right WhatsApp button (`#25d366`, accessible `aria-label`, pre-filled enquiry message) appears on `/` and `/catalogue` (hidden on `/adminproductaddpage`).
  - Added `.wa-float` styles in `src/styles/site.css` (responsive `56px` desktop, `52px` mobile).
  - Caught and restored `.hero .wrap` selector in `src/styles/site.css` (previously split by an earlier `.cat-h1` replacement).
  - Verified `npm run build` passes cleanly (1.37s).
- Why: User checked the 7-item client service table and asked whether everything except hosting was complete; item #4 (**Floating WhatsApp button**) was missing in React.
- Decisions: Hid the floating WhatsApp button on `/adminproductaddpage` to keep the admin UI clean.
- Issues / needs check: Remaining non-hosting items if desired: SEO files (`robots.txt`, `sitemap.xml`, JSON-LD) and `README.md` deploy/DNS guide.
- Next: Deploy to Netlify, connect custom domain & verify SSL/HTTPS.


## [2026-12-22 18:57] Add Groq-Powered Catalogue Chatbot Widget
- Phase: Feature addition (AI assistant)
- What changed:
  - Added `netlify/functions/chat.js` (zero-dependency ESM Netlify Function v2) calling Groq's OpenAI-compatible API (`llama-3.3-70b-versatile` default, configurable via `GROQ_MODEL`) with `GROQ_API_KEY` strictly server-side.
  - Grounded the system prompt strictly on PHIABLE's live catalogue data (Netlify Blobs with fallback to `public/data/products.json`), GeM categories, certifications, and full contact info — forbidding invented prices/specs and directing unknown/pricing questions to WhatsApp (`+91 88517 42371`) or email (`contact@premierhealthcare.co.in`).
  - Added `src/components/ChatWidget.jsx` (mounted in `src/App.jsx`, hidden on `/adminproductaddpage`) and matching styles in `src/styles/site.css` positioned cleanly above the floating WhatsApp button.
  - Wired `chat` into `vite.config.js` dev middleware so it runs directly inside `npm run dev` with no separate server, and added `GROQ_API_KEY` to `.env.example`.
  - Verified `node --check`, missing-key `503` response, and `npm run build` (1.54s).
- Why: User requested a small chatbot widget querying Groq API using the catalogue and contact info as the sole knowledge base.
- Decisions: Reused the live structured catalogue JSON (`products.json` / Blobs) so updates made via `/adminproductaddpage` are automatically reflected in chatbot answers too.
- Issues / needs check: User needs to add `GROQ_API_KEY` to local `.env` and Netlify environment variables.
- Next: Test live responses once `GROQ_API_KEY` is added.


## [2026-12-22 19:00] Remove WhatsApp Link from Top Header
- Phase: UI cleanup
- What changed: Removed the WhatsApp icon/link (and unused `waCatalogUrl` / `buildWhatsAppUrl` import) from `src/components/Header.jsx`. The floating WhatsApp button (`WhatsAppFloat.jsx`) remains active.
- Why: User requested removing the WhatsApp icon from the top header.
- Decisions: Kept `Call` and `Search` in the header utility bar unchanged.
- Issues / needs check: None.
- Next: Ready for deployment.


## [2026-12-22 19:10] Fix Groq Chatbot Model Name & Free-Tier Token Limit
- Phase: AI Assistant bug fix
- What changed:
  - Queried Groq `/openai/v1/models` with the user's key and switched default model in `netlify/functions/chat.js` (and `.env.example`) from unavailable `llama-3.3-70b-versatile` to **`openai/gpt-oss-20b`**.
  - Added lightweight keyword retrieval inside `buildCatalogueKnowledge()` so each request sends the full contact/GeM/certifications info + series overview + top 18 relevant products (~1,500 tokens) instead of dumping all 130 products (~13,255 tokens, which hit Groq's 8,000 TPM limit).
  - Live smoke-tested both `"Hello"` and `"What is PHI-101?"` — both returned `200 OK` with accurate, grounded catalogue responses.
- Why: User hit model-not-found error on `llama-3.3-70b-versatile`, and live testing caught the 8,000 TPM `413` limit.
- Decisions: Used `openai/gpt-oss-20b` for low latency and reliable instruction-following on Groq's on-demand tier.
- Issues / needs check: None.
- Next: User can refresh/restart and test the chatbot live in the browser.


## [2026-12-22 19:23] Update Dealership Section Image
- Phase: Content update
- What changed:
  - Converted uploaded partnership photo to optimized WebP (`public/assets/optimized/brand/dealer-partnership.webp`, `2000×1333`, no watermark).
  - Updated `#dealer` image in `src/pages/HomePage.jsx` to use `/assets/optimized/brand/dealer-partnership.webp`.
  - Verified `npm run build` succeeds cleanly.
- Why: User requested using the uploaded image for the dealership section.
- Decisions: Saved as an optimized WebP without modifying aspect ratio or adding watermarks (editorial/stock image).
- Issues / needs check: None.
- Next: Ready for deployment.


## [2026-12-22 19:25] Update Dealership Section Copy & Add 6 Feature Icons
- Phase: Content update
- What changed:
  - Updated `#dealer` heading and paragraph copy in `src/pages/HomePage.jsx` while keeping `dealer-partnership.webp` untouched.
  - Added the 6 dealer perk chips (`.dealer-perks` / `.dealer-perk` / `.dp-ico` in `src/styles/site.css`): `130+ Hospital Products`, `Competitive Dealer Pricing`, `OEM & Manufacturing Support`, `Wide Product Range`, `Pan-India Business Network`, and `Dedicated Dealer Assistance` (responsive 3×2 desktop, 2×3 tablet, 1-column mobile).
  - Verified `npm run build` passes cleanly.
- Why: User requested updating the dealership copy and adding the 6 icon badges shown in the reference graphic without replacing the existing image.
- Decisions: Matched `--teal-bg` / `--blue` / `--blue-d` tokens so the icon cards harmonize cleanly with the rest of the site.
- Issues / needs check: None.
- Next: Ready for deployment.


## [2026-12-22 19:29] Redesign "Become a PHIABLE Dealer" Section (Arc-Clipped Blended Image & 5 Chips)
- Phase: Scoped component polish (`#dealer` only)
- What changed:
  - Created resized `1000×666` unwatermarked WebP copy `public/assets/optimized/brand/dealer-partnership-1000w.webp` (kept original `dealer-partnership.webp` untouched).
  - Updated `#dealer` in `src/pages/HomePage.jsx` and `.bandcard` rules in `src/styles/site.css`:
    - Made the photo fill the entire left panel edge-to-edge (`object-fit: cover; object-position: 50% 35%;`), clipped to the card's curved arc (`clip-path: ellipse(96% 124% at 0% 50%)` on desktop/tablet; bottom arc `ellipse(118% 100% at 50% 0%)` at `220px` height on mobile `≤680px`).
    - Added subtle token-only blending overlay (`::after` gradient from `rgba(0, 97, 175, .08–.10)` into `--teal-bg`).
    - Removed duplicate `"Wide Product Range"` chip, keeping 5 chips (`130+ Hospital Products`, `Competitive Dealer Pricing`, `OEM and Manufacturing Support`, `Pan-India Business Network`, `Dedicated Dealer Assistance`).
    - Shortened paragraph to concise 2–3 lines without repeating the chips.
    - Applied scroll reveals: `.reveal-zoom` on image, `.reveal-right` on text block, and staggered `.reveal-pop` (`0–240ms`) on chips.
    - Adjusted grid breakpoints (`45/55` desktop, `40/60` tablet, stacked mobile; chips `3`-col desktop, `2`-col `480–1180px`, `1`-col `<480px`) and right/bottom padding so floating Chat & WhatsApp buttons never overlap the CTA or chips.
  - Updated `.planning/design.md` with the reusable `.bandcard` arc-clipped image pattern.
  - Verified `npm run build` (**1.04s**) and visually inspected isolated `#dealer` screenshots at `1920px`, `1280px`, `768px`, and `480px` before cleaning up temp screenshots.
- Why: User requested fixing the floating rectangular photo, blending it into the card using existing tokens, removing the duplicate chip, shortening copy, and matching responsive + scroll-animation requirements.
- Decisions: Preserved `dealer-partnership.webp` untouched and kept zero watermarks on the stock image.
- Issues / needs check: None.
- Next: Ready for deployment.


## [2026-12-22 19:33] Format Chatbot Replies Properly & Prevent Truncation
- Phase: AI Assistant polish
- What changed:
  - Updated `netlify/functions/chat.js`: added strict formatting rule (no Markdown tables, short bullet points with `**bold**` labels) and raised `max_tokens` from `450` to `1024` so replies never cut off mid-sentence.
  - Added safe JSX formatter (`renderMessageContent` / `renderInline`, zero `dangerouslySetInnerHTML`) in `src/components/ChatWidget.jsx` and styles (`.chat-p`, `.chat-list`, `.chat-link`) in `src/styles/site.css` to render `**bold**`, bullet lists, clickable URLs, and cleanly fall back on accidental pipe-table rows.
  - Live smoke-tested `"what are your available bed ranges"` (`200 OK`, clean bulleted output with zero truncation) and verified `npm run build` (**1.12s**).
- Why: Chatbot previously showed raw Markdown tables/asterisks and truncated mid-reply at `450` tokens.
- Decisions: Rendered Markdown safely using React JSX elements rather than `dangerouslySetInnerHTML`.
- Issues / needs check: None.
- Next: Ready for deployment.


## [2026-12-22 21:55] Apply Option B (Minimal Icon List) to Dealer Perks
- Phase: Scoped component polish (`#dealer` only)
- What changed:
  - Updated `.dealer-perks`, `.dealer-perk`, and `.dp-ico` in `src/styles/site.css` to Option B: a clean 2-column minimal icon list on the white card with `34px` circular `--teal-bg` badges, `--blue` stroke icons, and crisp `14.5px` `--blk` text (zero outer borders/boxes).
  - Removed temporary `dealer_option_a.png` and `dealer_option_b.png` preview images.
  - Verified `npm run build` passes cleanly.
- Why: User selected Option B after comparing both rendered previews.
- Decisions: Kept the exact 5 perks and existing responsive breakpoints (`2`-col tablet/desktop, `1`-col `<480px`).
- Issues / needs check: None.
- Next: Ready for deployment.


## [2026-12-22 22:40] Fix Netlify Secrets Scanner False Positive on .planning Docs
- Phase: Deployment fix
- What changed: Added `[build.environment]` with `SECRETS_SCAN_OMIT_PATHS = ".planning/**"` in `netlify.toml`.
- Why: Netlify's secrets scanner matched the generic 5-character `ADMIN_USER` word inside `.planning/architecture.md` and `.planning/memory.md`, causing a false-positive build failure.
- Decisions: Omitted only `.planning/**` (not published to `dist/`) so real secret scanning stays fully active across `src/`, `netlify/`, `public/`, and `dist/`, while preserving the append-only `.planning/memory.md` rule.
- Issues / needs check: None.
- Next: Push `netlify.toml` to `master` to trigger a clean Netlify deploy.


## [2026-12-22 22:48] Omit ADMIN_USER Key from Netlify Secrets Scanner
- Phase: Deployment fix
- What changed: Added `SECRETS_SCAN_OMIT_KEYS = "ADMIN_USER"` under `[build.environment]` in `netlify.toml`.
- Why: Netlify's secrets scanner matched the generic 5-character `ADMIN_USER` substring (`admin`) inside `_headers` (`/adminproductaddpage*`), `netlify.toml`, and `netlify/functions/admin-auth.js`.
- Decisions: Omitted only the `ADMIN_USER` key (a username, not a secret) so `ADMIN_PASS`, `ADMIN_SESSION_SECRET`, and `GROQ_API_KEY` remain 100% scanned across all files and build output.
- Issues / needs check: None.
- Next: Push `netlify.toml` to `master` to complete Netlify deployment.


## [2026-12-23 10:25] Full Mobile Layout Optimization (Compact Grids, Carousels, 2×2 Stats & Collapsible Footer)
- Phase: Mobile-first responsive optimization (desktop unchanged)
- What changed:
  - Added strictly mobile-scoped (`@media(max-width:680px)` and `@media(max-width:360px)`) compact styles in `src/styles/site.css` — **desktop (`>820px`) completely untouched**:
    - **Two-column grids** down to `320px` for `.tiles` (Product Range), `.grid` (`/catalogue`), `.gem-grid` (GeM Categories), `.serve` (Customer Segments; 5th odd card spans cleanly across 2 columns), and `.dealer-perks` (5th odd item spans cleanly across 2 columns).
    - **2×2 statistics grid** for `.facts` with clean hairline internal dividers.
    - **Horizontal swipeable carousel** for `.certs` (`scroll-snap-type: x mandatory`, `flex: 0 0 64%` / `74%` at `≤360px`).
    - **Compact accordions** (`.acc summary`, `.acc .in`), tighter section/hero/card spacing, and preserved image proportions (`object-fit: contain` / `cover`).
  - Added touch swipe support (`onTouchStart` / `onTouchEnd`, `>40px` threshold) to `#flagship` in `src/pages/HomePage.jsx` so Flagship Equipment works as a swipeable carousel on mobile synced with existing dots/arrows.
  - Updated `src/components/Footer.jsx` with a `FooterGroup` component using `matchMedia("(max-width: 680px)")`: renders unchanged 4-column desktop footer on `>680px`, and compact collapsible `Products`, `Company`, and `Certifications` accordions on `≤680px` (fixed mobile chevron/text contrast to `--blk` / `--blue` on white footer background).
  - Verified `npm run build` (**1.14s**) and visually verified side-by-side at **`320px`, `375px`, `390px`, and `430px`** (plus mobile collapsible footer) with zero horizontal overflow, then deleted all temporary screenshots.
- Why: User requested a compact, scannable mobile layout without excessive vertical scrolling and without changing the desktop layout.
- Decisions: Kept every mobile rule strictly inside `@media(max-width:680px)` / `@media(max-width:360px)` and used `matchMedia` in `Footer.jsx` so desktop DOM and styles remain 100% untouched.
- Issues / needs check: None.
- Next: Push to `master` to deploy to Netlify.


## [2026-12-23 10:42] Full Mobile Optimisation + Palette Fix (GeM & Who We Serve Cards)
- Phase: Mobile-first polish & card-palette consistency (Rule Zero preserved)
- What changed:
  - **Palette fix (`src/styles/site.css`):** Replaced solid teal/green fills on `.gem-card` and `.sv` with the site's `#f7f7f7` surface + `1px solid #e3e3e3` border, white circular `--blue` icon holder, near-black text, and subtle `--blue` hover/focus-visible tint (`rgba(0,97,175,0.06)`). Kept one `--blue` solid accent on the 5th `.sv` card ("Nursing homes and charitable institutions"). Set `.gem-sec` and `#about` (`src/pages/HomePage.jsx`) to `#fff` for crisp contrast. Raised `.gem-sub` to `14–15px` `#4a4a4a`.
  - **Sticky mobile action bar (`src/components/MobileActionBar.jsx`, mounted in `src/App.jsx`):** 3-button `56px` bottom bar (`Call`, `WhatsApp`, `Get quote`) with `env(safe-area-inset-bottom)` safe-area padding, shown after scrolling past the hero (always shown on `/catalogue`, hidden on `/adminproductaddpage`). Hides floating round buttons (`.wa-float`, `.chat-widget`) below `768px` and adds matching `body` bottom padding.
  - **Compact mobile header & drawer (`src/components/Header.jsx`):** `56px` header bar, right slide-in `100dvh` drawer (`X`, `Esc`, overlay close, body scroll lock, `aria-expanded`, bottom `e-Catalog` / `Call` / `Get a quote`), and horizontally scrollable sticky `.sub-chips` section bar synced with `IntersectionObserver` scroll-spy and auto-scrolled active chip.
  - **Section-by-section mobile polish (`src/styles/site.css`, `src/pages/HomePage.jsx`):** Single-row scrollable `#catalogue .chips`, `16px` / `>=52px` form inputs (`type`, `inputMode`, `autoComplete`), native single-open `Why Phiable` accordion (`name="why-phiable"`), tappable `tel:`/`mailto:`/Google Maps links, full-screen bottom-sheet product modal with sticky actions and `pinch-zoom` image viewer, `object-fit: contain` certificates in ~`78%` peek carousel, lighter `400ms` mobile reveals (`.reveal-zoom` disabled), `44px` footer social icons, and `scroll-margin-top: 116px` for sticky-header anchor jumps.
  - Removed `loading="lazy"` on the first flagship image (`#flag`) so it loads eagerly.
- Verification (`dist/` served locally in headless Chrome via CDP):
  - `npm run build`: passed in ~1.04s.
  - Zero horizontal overflow (`scrollWidth === clientWidth`) and zero console errors at `320×640`, `360×640`, `375×667`, `390×844`, `412×915`, and `768×1024`.
  - Logical page height at `390px`: **`8,964px`** (note: earlier `before_390.png` was capped at `6,200px` by headless Chrome's screenshot limit, so a direct full-height delta could not be compared from that file alone).
  - Verified `.gem-card` bg `rgb(247, 247, 247)`, `.sv` bgs `rgb(247, 247, 247)` & single `rgb(0, 97, 175)`, `.gem-sub` `14px` `#4a4a4a`, all Quote inputs `16px` / `52px+` tall, `6` `tel:` / `2` `mailto:` / `2` Maps links, `.cert .im img` `object-fit: contain`, `3` collapsible footer groups, `/catalogue` single-row `46px` scrollable chips (`nowrap` / `overflow-x: auto`), and `.mob-bar` visible with `.wa-float` & `.chat-widget` hidden on `<768px`.
  - Visual review confirmed clean `after_gem_390.png`, `after_serve_390.png`, and `after_catalogue_390.png`. Temporary verification files deleted.
- Issues / needs check: Run mobile Lighthouse on the deployed Netlify URL to confirm Performance 85+ / Accessibility 95+ / Best Practices 95+ / SEO 100 and real-device iOS/Android checks.


## [2026-12-23 10:44] Audit — GeM & Who We Serve Card Colours (Before Changes)
- Phase: Card colour audit (completed BEFORE editing CSS)
- Note on current stylesheet state: Lines 1892–2158 in `src/styles/site.css` contain 5 missing closing braces (`FINAL DEPTH: 5`) from the previous turn's `#f7f7f7` override edit. Because of that, the original blue/teal palette rules remained inline alongside the `#f7f7f7` override (`rgb(247, 247, 247)` rendered on cards 1–4, `#0061af` on `.sv:last-child`). Both the **original blue/teal hex** (being targeted by the user's rule) and the **previous-turn override hex** are recorded below.

### GeM / 40+ Product Categories (`.gem-card`)
| # | Card Label | Selector | Original Palette Hex | Prev-Turn Override Hex | Action |
|---|---|---|---|---|---|
| 1 | ICU Bed (V2) | `4n+1` | `#0061af` (`--blue`) | `#f7f7f7` | **Keep blue** (`#0061af`) |
| 2 | Patient Bed (Fowler) | `4n+2` | `#1f8a86` (teal/green) | `#f7f7f7` | **Change to** `#004b88` (`--blue-d`) |
| 3 | Patient Bed (Semi Fowler) | `4n+3` | `#004b88` (`--blue-d`) | `#f7f7f7` | **Keep blue** (`#004b88`) |
| 4 | Paediatric Patient Bed for ICU and HDU | `4n+4` | `#e1f2f1` (`--teal-bg`) | `#f7f7f7` | **Change to** `#0061af` (`--blue`) |
| 5 | Treatment Couch (V2) | `4n+1` | `#0061af` (`--blue`) | `#f7f7f7` | **Keep blue** (`#0061af`) |
| 6 | Emergency Recovery Trolley (V2) | `4n+2` | `#1f8a86` (teal/green) | `#f7f7f7` | **Change to** `#004b88` (`--blue-d`) |
| 7 | Ceiling OT Light (V2) | `4n+3` | `#004b88` (`--blue-d`) | `#f7f7f7` | **Keep blue** (`#004b88`) |
| 8 | Delivery Bed (V2) | `4n+4` | `#e1f2f1` (`--teal-bg`) | `#f7f7f7` | **Change to** `#0061af` (`--blue`) |
| 9 | Operating Table (V2) | `4n+1` | `#0061af` (`--blue`) | `#f7f7f7` | **Keep blue** (`#0061af`) |
| 10 | Blood Donor Couch (V2) | `4n+2` | `#1f8a86` (teal/green) | `#f7f7f7` | **Change to** `#004b88` (`--blue-d`) |

### Who We Serve (`.sv`)
| # | Card Label | Selector | Original Palette Hex | Prev-Turn Override Hex | Action |
|---|---|---|---|---|---|
| 1 | Corporate hospitals | `4n+1` | `#0061af` (`--blue`) | `#f7f7f7` | **Keep blue** (`#0061af`) |
| 2 | Medical colleges | `4n+2` | `#1f8a86` (teal/green) | `#f7f7f7` | **Change to** `#004b88` (`--blue-d`) |
| 3 | Government hospitals | `4n+3` | `#004b88` (`--blue-d`) | `#f7f7f7` | **Keep blue** (`#004b88`) |
| 4 | Research institutes | `4n+4` | `#e1f2f1` (`--teal-bg`) | `#f7f7f7` | **Change to** `#0061af` (`--blue`) |
| 5 | Nursing homes and charitable institutions | `:last-child` (wide) | `#0061af` (`--blue`) | `#0061af` | **Stand-out wide card →** `#004b88` (`--blue-d`) |

- **WCAG AA contrast check (white `#ffffff` text):**
  - `#ffffff` on `#0061af` (`--blue`): **6.27:1** (PASS AA & AAA large)
  - `#ffffff` on `#004b88` (`--blue-d`): **8.79:1** (PASS AA & AAA)
- **Checkerboard verification (no two adjacent cards share the same shade):**
  - **2-column mobile (`repeat(2, 1fr)`):**
    - Row 1: `#0061af` | `#004b88`
    - Row 2: `#004b88` | `#0061af`
    - Row 3: `#0061af` | `#004b88`
    - Row 4: `#004b88` | `#0061af`
    - Row 5: `#0061af` | `#004b88` (GeM) / full-width `#004b88` (Who we serve)
    - WAIT — look at vertical adjacency on 2 columns (`odd = #0061af`, `even = #004b88` would stack vertically!).
    - With **`4n+1: #0061af`, `4n+2: #004b88`, `4n+3: #004b88`, `4n+4: #0061af`**:
      - Row 1 (1, 2): `#0061af` | `#004b88`
      - Row 2 (3, 4): `#004b88` | `#0061af`
      - Row 3 (5, 6): `#0061af` | `#004b88`
      - Row 4 (7, 8): `#004b88` | `#0061af`
      - Row 5 (9, 10): `#0061af` | `#004b88`
    - Every horizontal AND vertical neighbour alternates! Zero adjacent cards share the same shade on 2-column mobile!
  - And on 5-column desktop (`repeat(5, 1fr)`), keeping `4n+1`/`4n+4` as `#0061af` and `4n+2`/`4n+3` as `#004b88` keeps Row 1 (`1,2,3,4,5`) vs Row 2 (`6,7,8,9,10`) distinct — let's check:
    - Wait: for 5 columns:
      - Row 1: 1(`#0061af`) 2(`#004b88`) 3(`#004b88`) 4(`#0061af`) 5(`#0061af`) -> 2&3 same.
      - Since rule 2 says **DO NOT touch any card that is already blue** (so 1,3,5,7,9 MUST stay 1=`#0061af`, 3=`#004b88`, 5=`#0061af`, 7=`#004b88`, 9=`#0061af`), setting 2=`#004b88` and 4=`#0061af` makes the **2-column mobile grid a perfect checkerboard** (`#0061af`/`#004b88` alternating both horizontally and vertically)!
- **Next:** Capture BEFORE screenshots of both groups at `390px`, then apply the exact CSS fix (also repairing the 5 missing closing braces so the stylesheet has `FINAL DEPTH: 0`).


## [2026-12-23 10:47] Applied Brand-Blue Checkerboard Palette + Fixed CSS Brace Depth
- Phase: Card colour fix (`.gem-card` & `.sv`)
- What changed (`src/styles/site.css`):
  - Repaired the 5 missing closing braces in lines 1892–2158 so the entire stylesheet is balanced (`FINAL BRACE DEPTH: 0`).
  - Left `--teal` and `--teal-bg` CSS variables untouched.
  - Replaced the teal/green fills (and removed the previous turn's `#f7f7f7` override) with the strict brand-blue checkerboard using only `--blue` (`#0061af`) and `--blue-d` (`#004b88`) with white (`#fff`) text & icons (`rgba(255,255,255,.16)` icon holder).
  - **GeM (`.gem-card`) — changed vs left alone:**
    - Left blue (`#0061af`): 1 `ICU Bed (V2)`, 5 `Treatment Couch (V2)`, 9 `Operating Table (V2)`
    - Left blue (`#004b88`): 3 `Patient Bed (Semi Fowler)`, 7 `Ceiling OT Light (V2)`
    - Changed from `#1f8a86` → `#004b88`: 2 `Patient Bed (Fowler)`, 6 `Emergency Recovery Trolley (V2)`, 10 `Blood Donor Couch (V2)`
    - Changed from `#e1f2f1` → `#0061af`: 4 `Paediatric Patient Bed for ICU and HDU`, 8 `Delivery Bed (V2)`
  - **Who we serve (`.sv`) — changed vs left alone:**
    - Left blue (`#0061af`): 1 `Corporate hospitals`
    - Left blue (`#004b88`): 3 `Government hospitals`
    - Changed from `#1f8a86` → `#004b88`: 2 `Medical colleges`
    - Changed from `#e1f2f1` → `#0061af`: 4 `Research institutes`
    - Wide card set to `#004b88` (`--blue-d`): 5 `Nursing homes and charitable institutions`
  - Confirmed `.gem-card` mobile `min-height: 72px` (`@media(max-width:680px)`), equal row heights, 2-column grid at `390px`, and `.gem-sub` at `14px` `#4a4a4a` (high contrast on `#fff`).
- Verification:
  - `npm run build` passed in **1.11s**.
  - Verified exact computed RGB values at `390×844` (`overflow: false`, WCAG AA pass: `#fff` on `#0061af` = 6.27:1, `#fff` on `#004b88` = 8.79:1).
  - Captured and visually inspected `before_gem_390.png`, `after_gem_390.png`, `before_serve_390.png`, and `after_serve_390.png`.


## [2026-12-23 10:55] Addendum — Why Phiable Linked Gallery/Accordion + Mobile Chat Widget Restored
- Phase: Addendum A & B (Rule Zero preserved)
- What changed:
  - **Why Phiable (`src/pages/HomePage.jsx`, `src/styles/site.css`):**
    - Replaced 3 thumbnails + `<details>` with a 5-slide swipeable `4:3` `scroll-snap` gallery (`.gal-track` / `.gal-slide`) linked 1-to-1 with 5 accessible `<button aria-expanded aria-controls>` accordion items (`.acc-item` / `.acc-btn` / `.acc-panel` with `grid-template-rows` `250ms` smooth height transition, `ArrowUp`/`ArrowDown`/`Home`/`End` keyboard nav).
    - First item (`Own factory, direct pricing`) open by default using existing `/assets/optimized/brand/factory-manufacturing.webp` (`object-fit: cover`, no padding). Active item has `3px` `--blue` left border and `rgba(0,97,175,0.04)` tint.
    - 5 dots (`.gal-dot`) replace tiny thumbnails with `44×44px` hit areas and `24px` active `--blue` pill.
    - Logged missing stock images (`why-1-factory`, `why-2-oem`, `why-3-turnkey`, `why-4-gem`, `why-5-export`) in `NEEDS_CHECK.md` (Section 5).
  - **Chat widget on mobile (`src/components/ChatWidget.jsx`, `src/components/MobileActionBar.jsx`, `src/styles/site.css`):**
    - Confirmed chat widget is a **first-party React component** (`ChatWidget.jsx` calling `/.netlify/functions/chat`), not a third-party script — it was previously hidden by CSS `display: none` below `768px`.
    - Restored `.chat-widget` on mobile with `.chat-fab` at `bottom: calc(56px + env(safe-area-inset-bottom, 0px) + 16px); right: 16px; width: 52px; height: 52px;`. Kept `.wa-float` hidden on mobile only (WhatsApp remains in `.mob-bar`).
    - Made mobile `.chat-panel` full-screen (`100dvh`, `border-radius: 0`, `Esc` close, body scroll lock).
    - Added form-focus listener (`focusin`/`focusout` on `INPUT`/`TEXTAREA`/`SELECT` outside `.chat-panel`) to hide both `.chat-widget` and `.mob-bar` when the on-screen keyboard opens.
  - Updated `.planning/design.md` (Sections 8 & 9).
- Verification:
  - `npm run build` passed in **1.11s**.
  - Verified at `390×844`: `chatDisp: "block"`, `fabBottom: 72px`, `fabSize: 52px`, `waDisp: "none"`, `barDisp: "grid"`, `barH: 57px`, `whyItems: 5`.
  - Interactive checks passed: `initOpen: [true,false,false,false,false]`, click item 3 → `afterClick2: [false,false,true,false,false]` & `activeDot: 2`, chat opens full-screen (`chatH: 844`) and closes cleanly.
  - Zero horizontal overflow at `360×640`, `390×844`, and `412×915`.
  - Captured and visually inspected `before_why_390.png`, `after_why_390.png`, `before_bottom_390.png`, and `after_bottom_390.png`.


## [2026-12-23 10:59] Bug Fixes — Disappearing Accordion Cards & Mobile Sub-Nav Chip Scroll
- **Bug 1 (Why Phiable accordion cards disappearing on click):**
  - Root cause: `.acc-item` in `src/pages/HomePage.jsx` had both React-controlled `className` (`isOpen ? " open" : ""`) and `reveal-right` (which `useScrollReveal` mutates by adding `.is-visible` directly to the DOM). Clicking an item caused React to overwrite `className` without `.is-visible`, dropping opacity back to `0`.
  - Fix: Moved `reveal-right` off the stateful `.acc-item` elements onto the static parent `<div className="acc reveal-right">`. Audited all JSX files — no other element mixes dynamic `className` with `reveal-*`.
- **Bug 2 (Mobile `.sub-chips` bar not scrolling to clicked section):**
  - Root cause: `useEffect([activeSub])` in `src/components/Header.jsx` called `activeChip.scrollIntoView({ behavior: "smooth" })`, which in browsers aborts the in-flight `target.scrollIntoView({ behavior: "smooth" })` on the window.
  - Fix: Scrolled the horizontal chip container directly via `bar.scrollTo({ left: targetLeft, behavior: "smooth" })` (never interrupting page scroll), and updated `handleSubClick` to use `window.scrollTo({ top: targetTop - headerOffset, behavior: "smooth" })`.
- **Verification:** `npm run build` passed in **1.10s**. Headless Chrome CDP at `390×844` confirmed:
  - All 5 `.acc-item` cards stay `opacity: 1` when each is clicked (`allVisible: true`, matching `activeIdx` & `activeDot`).
  - Clicking `Product range`, `Why Phiable`, `Dealers`, `Quality`, and `Contact` chips scrolls cleanly to `targetTopFromViewportTop: 116px` right below the sticky header + chip bar.


## [2026-12-23 11:03] Replaced "Why Phiable" Images with 5 Cohesive Editorial 4:3 WebPs
- Generated 5 cohesive, photorealistic `4:3` clinical/industrial editorial images matching PHIABLE's white, light-grey, and `#0061af` blue palette (no text, no logos, no watermarks), converted to optimized `1200×900` WebP in `public/assets/optimized/brand/`:
  - `why-1-factory.webp` (130 KB) — Own factory, direct pricing
  - `why-2-oem.webp` (78 KB) — OEM and custom projects
  - `why-3-turnkey.webp` (61 KB) — Turnkey hospital furnishing
  - `why-4-gem.webp` (49 KB) — Listed on GeM
  - `why-5-export.webp` (104 KB) — Export ready
- Updated `WHY_ITEMS` in `src/pages/HomePage.jsx` so all 5 use `fit: "cover"` (`1200×900`), edge-to-edge with `8px` radius and crisp alt text.
- Marked Section 5 in `NEEDS_CHECK.md` as resolved (can still be swapped with real Bawana factory photos later if the client supplies them).


## [2026-12-23 11:08] Updated "Listed on GeM" Image (`why-4-gem.webp`)
- Replaced the generic conference-room `why-4-gem.webp` with a new `4:3` (`1200×900`) editorial photo referencing India's Government e-Marketplace (GeM) medical procurement portal (`gem.gov.in` visual cues): Indian hospital procurement officer viewing verified `ICU Bed`, `OT Table`, `OT Light`, and `Recovery Trolley` listings on a `#0061af` GeM-styled portal laptop alongside a stethoscope, tender folder, subtle Indian desk flag, and a modern ICU ward behind glass.
- Rebuilt `dist/` cleanly with `npm run build`.


## [2026-12-23 11:18] Tightened "Listed on GeM" Crop Around Laptop Screen
- Tightly cropped `why-4-gem.webp` (`4:3`, `1200×900`, `quality=88`, subtle unsharp mask) directly onto the laptop screen from the original `gem_hospital_procurement_v3_1798003915965.jpg` (crop box `126, 216, 771, 699`) so **GeM**, **ICU Bed**, **OT Table**, **OT Light**, and **Recovery Trolley** are large and readable on mobile (`360–412px`).
- Rebuilt `dist/` cleanly with `npm run build`.


## [2026-12-23 11:46] Removed Factory Phone + Deep-Dive Mobile E2E Audit & Admin Polish
- **Removed `+91 78384 22926` (Factory phone) everywhere:**
  - `src/pages/HomePage.jsx` (Contact section)
  - `netlify/functions/chat.js` (chatbot knowledge base)
  - `public/data/products.json` (`factory_phone`, `factory_tel`)
  - Updated `NEEDS_CHECK.md` contact note. Zero matches remain in `src/`, `netlify/`, `public/data/`, or `dist/`.
- **Admin mobile polish (`src/styles/admin.css`, `src/pages/AdminPage.jsx`):**
  - Hid `.admin-hd-title` badge on `<= 640px` to prevent header crowding.
  - Set `.admin-tabs` to a single horizontally scrollable row (`flex-wrap: nowrap; overflow-x: auto`).
  - Set admin inputs/selects/textareas to `font-size: 16px; min-height: 46px` on `<= 640px` (stops iOS auto-zoom).
  - Stacked `.admin-list-row` action buttons below titles and made `.admin-toast` full-width on mobile.
  - Auto-selected newly created category in `pSeries` and `scParent` dropdowns in `AdminPage.jsx`.
- **Mobile (`390×844`) E2E verification (mock Netlify Blobs server):**
  - `npm run build` passed in **1.15s**.
  - Zero horizontal overflow on Login, Add/Edit Product, Add/Manage Categories, Browse Existing Products, Home, and e-Catalogue.
  - Verified full flow: created category `"Mobile Audit Series"` (with real uploaded image) → created sub-category `"Audit Sub-Group"` → added product `"Audit Test Bed"` (`AUD-01`) → clicked **Save & Publish Changes** (`savedSeriesCount: 11`, `uploadedImages: 1`).
  - Verified Home (`#tiles`) shows **11** tiles including `"Mobile Audit Series"` (`has78384: false`, `telCount: 5`).
  - Verified `/catalogue` shows `"Mobile Audit Series"` chip and `"Audit Test Bed"` (`AUD-01`) product (`overflow: false`).
  - Note: `/catalogue` displays products in a flat grid per category chip (sub-categories appear in the Product Details modal & admin filter, not as separate section headings on `/catalogue`).


## [2026-12-23 12:09] Step 0 Audit — Catalogue Admin Mobile-First Rebuild (`/adminproductaddpage`)
- Scope: ONLY `src/pages/AdminPage.jsx` and `src/styles/admin.css`. Public pages, Netlify Functions, auth logic, API endpoints, and `products.json` schema remain untouched.
- Issues found on `390px` mobile (matching user report):
  1. **Header:** "Catalogue Admin" mint badge (`var(--teal-bg)`), "View Catalogue", and "Sign out" buttons crowd the header and wrap onto 2 lines. Replace with sticky `56px` header containing ONLY: PHIABLE logo (left), compact `Publish` button with pending count + hamburger menu button (right).
  2. **Tabs & Publish:** Three wrapping pills + separate "Save & Publish Changes" button feel disjointed. Replace tabs with a sticky full-width 3-segment control (`Products`, `Add / Edit`, `Categories`) synced with URL hash (`#products`, `#edit`, `#categories`), arrow-key support, never wraps. Move Publish to header with pending-changes counter + review banner/sheet.
  3. **Product list rows:** No thumbnails, inline `Edit` + `Delete` take ~50% width so titles wrap/overlap, one-tap `window.confirm` delete. Fix with `56×56px` lazy thumbnails, compact rows, 2-line clamped titles, row tap to edit, `⋮` action menu (Edit / Delete), and confirmation bottom sheet (centred dialog on desktop).
  4. **Product form:** `Motors`/`Cranks`/`Functions` stacked full-width instead of 1 row of 3; `Dimensions` input cuts off long text (use auto-growing textarea + optional L×W×H helper); `Image Path` editable and exposed (move readonly inside collapsed Advanced section); plain browser `Choose File` input (build styled upload area with preview, filename/size, warnings <800px / >5MB, watermark switch); `Add / Update in Catalogue` button clipped/small (add sticky bottom action bar with full-pill `Save product` + `Preview`); `Technical Data` placeholder hardcodes OT light examples (make category-aware + key/value row editor). Use grouped accordion cards (`Basic information`, `Specifications`, `Key highlights`, `Image`, `Technical data`) + `sessionStorage` unsaved draft persistence + `beforeunload` warning.
  5. **Live preview:** Sits at very bottom on mobile with bold heading. On mobile/tablet portrait, open via `Preview` button as a full-height bottom sheet (`Card` and `Details` segmented views reusing public site card/modal styles, 150ms debounce); on desktop (`>=1024px`), sticky right column. Fix heading style to match site light-weight heading style.
  6. **Categories tab:** `.admin-list` had `max-height: 540px; overflow-y: auto` causing nested scrollbar on mobile — remove inner scroll. Long comma-separated sub-categories make cards huge — replace with chip input (Enter/comma/Add, duplicate blocking) and collapsed category cards (expand on tap to see sub-category chips, `⋮` menu for Edit/Delete). Safe delete sheet requires typing the category name when it has products.
  7. **Stray horizontal lines:** Confirmed lines crossing screenshots (e.g. near `FC-11002` and above submit button) are scrolling-screenshot stitch artifacts from the sticky `header` bottom border (`1px solid var(--g2)`). No stray `<hr>` or pseudo-elements exist in `AdminPage.jsx` / `admin.css`. Still ensuring clean overflow/border hygiene in rebuild.
  8. **Feedback & confirmations:** Replace `window.confirm` with accessible bottom-sheet confirmation dialogs (focus trap, Esc close, focus restore). Add non-blocking toasts under header (`aria-live="polite"`), loading spinners on server calls, and pending-change tracking (`added`/`edited`/`deleted` item list).


## [2026-12-23 12:14] Complete Mobile-First Rebuild of Catalogue Admin (`/adminproductaddpage`)
- Scope: ONLY `src/pages/AdminPage.jsx` and `src/styles/admin.css`. Public pages, Netlify Functions, auth logic, API endpoints, and `products.json` schema untouched (`noindex, nofollow` preserved).
- Key changes:
  - **Header & hamburger menu:** Sticky `56px` header with only PHIABLE logo, compact `Publish` button (with pending count), and `44×44px` hamburger menu (`Catalogue Admin` + signed-in ID, `View Catalogue` new tab, divider, `Sign out` with unpublished-changes confirmation). Slide-in drawer on mobile, `248px` dropdown on desktop, focus trap, `Esc`/overlay close, scroll lock, focus restore.
  - **Title, stat chips & segmented control:** Light-weight heading (`26px` mobile / `32px` desktop), pale-blue `#eef4fa` stat chips, pending-changes banner with `Review` sheet, `beforeunload` warning, and sticky 3-segment control (`Products` / `Add / Edit` / `Categories`) synced with `#products` / `#edit` / `#categories` URL hashes.
  - **Products tab:** Sticky search (with clear `×`) + category filter, `56×56px` lazy thumbnails, `--blue` codes, 2-line clamped titles, row tap to edit, `⋮` kebab menu (`Edit` / `Delete`), safe delete confirmation bottom sheet, compact pagination with jump-to-page select, empty state with `Clear filters`.
  - **Add / Edit product tab:** Grouped accordion cards (`Basic information`, `Specifications`, `Key highlights`, `Image`, `Technical data`), 1-row `Motors`/`Cranks`/`Functions` numeric inputs, auto-growing `Dimensions` textarea + L×W×H helper, up to 4 highlight rows with `Add`/`×`, styled image uploader (`Take photo or choose image`, preview, size/width warnings, watermark CSS toggle switch, readonly `Image path` under collapsed `Advanced`), category-aware key/value technical data row editor, sticky bottom `Save product` + `Preview` bar, `sessionStorage` unsaved draft persistence.
  - **Live preview:** Full-height bottom sheet (`Card` / `Details` views, `150ms` debounce, `URL.createObjectURL` cleanup) on mobile/tablet; sticky right column on desktop (`>=1024px`).
  - **Categories tab:** Chip input for sub-categories (Enter/comma/Add, duplicate blocking), slug lock/edit toggle with rename warning, `4:3` tile image uploader with watermark switch, collapsed category cards (no nested scrollbar) expanding to show sub-category chips + quick add, `⋮` menu, safe delete sheet requiring category name input when products exist.
  - **Rule Zero:** Roboto, `--blue` `#0061af`, `--blue-d` `#004b88`, light greys, `8px` radius, pill buttons. **Zero teal or green fills** anywhere in admin.
- Verification:
  - `npm run build` passed in **1.34s**.
  - Zero horizontal overflow at **all 6 viewports**: `320×640`, `360×640`, `390×844`, `412×915`, `768×1024`, `1024×768`.
  - Captured and visually inspected all 6 AFTER screenshots (`after_admin_products.png`, `after_admin_edit.png`, `after_admin_categories.png`, `after_admin_menu.png`, `after_admin_preview.png`, `after_admin_confirm.png`) alongside BEFORE captures.
- Remaining manual check: Run mobile Lighthouse on deployed `/adminproductaddpage` URL to confirm Accessibility 95+ / Best Practices 95+.


## [2026-12-23 12:38] Final Mobile Deep-Dive E2E Test & Pre-Push Cleanup
- Ran full mobile (`390×844`) end-to-end test against `dist/` with isolated mock Netlify Functions (real data untouched):
  - **Console errors:** `0`.
  - **Admin Login:** `overflow: false`, `pwFs: 16px`.
  - **Required Image Enforcement:** Submitting without an image was blocked (`blockedNoImage: true`), preview showed neutral placeholder (`previewHasNoDefault: true`).
  - **Dummy Products Add → Draft Badges → Publish → Delete → Re-publish:** Added `TEST-DELETE-ME-1` & `TEST-DELETE-ME-2` with real canvas PNG uploads, verified `(+2 draft)` / `2 unpublished` stat chips and `2` `New draft` badges, published, deleted both via `⋮` kebab menu + confirmation sheet, re-published, verified `remainingTestRows: 0` and exact original count restored.
  - **Home Page (`/`):** `overflow: false`, `has78384: false`, `allWhyVisible: true`, `.gem-card` & `.sv` strictly `["rgb(0, 97, 175)", "rgb(0, 75, 136)"]`, `chatVisible: true`, `fabSize: 52`, `waHidden: true`.
  - **e-Catalogue (`/catalogue`):** `overflow: false`, `chipCount: 11` (`All` + 10 categories).
- Deleted all temporary verification scripts and scratch folders under `scratch/`. Workspace is clean and ready to push.


## [2026-12-23 12:39] Restyled Mobile Section Nav as Plain-Text Underline Tabs
- Scope: ONLY mobile (`<= 768px`) visual style of `.sub-chips-wrap` / `.sub-chips` / `.sub-chip` in `src/styles/site.css` and `aria-current` / `data-label` in `src/components/Header.jsx`. Desktop styles and scroll/scroll-spy logic untouched.
- Changes:
  - Removed all pill/chip backgrounds, borders, shadows, and rounding in both active and inactive states.
  - Inactive: Roboto `400`, `15px`, `#666` (5.74:1 contrast on `#fff`, WCAG AA pass).
  - Active: `#1a1a1a`, weight `500`, `3px` `--blue` (`#0061af`) bottom border spanning exact text width (`padding: 12px 0`, `gap: 24px`, `min-height: 44px`).
  - Reserved bold (`500`) width with `::after { content: attr(data-label); font-weight: 500; height: 0; visibility: hidden; }` and reserved `3px` transparent bottom border so height and width never jump.
  - Transitions: `color 180ms ease-out, border-bottom-color 180ms ease-out` (no `transition: all`).
  - Bar: `#fff`, `1px solid #e3e3e3` bottom border, `padding: 0 16px`, hidden scrollbar, white→transparent fade edges, existing `bar.scrollTo` auto-centring preserved.
  - Accessibility: changed wrapper to `<nav aria-label="Page sections">`, added `aria-current="true"` on active tab, and added `2px solid var(--blue)` `:focus-visible` outline (`2px` offset).
- Verification: `npm run build` passed in **1.15s** with zero warnings.


## [2026-12-23 12:43] Restyled Footer to Match Site Brand-Blue Ambience
- Updated `footer` styles in `src/styles/site.css` strictly within Rule Zero tokens (`--blue: #0061af`, `--blue-d: #004b88`, Roboto):
  - Rich `var(--blue-d)` (`#004b88`) background with a `4px` `var(--blue)` (`#0061af`) top accent bar.
  - Crisp white headings (`#fff`), soft ice-white body/address text (`rgba(255,255,255,.84)`), high-contrast links (`rgba(255,255,255,.90)` → `#fff` on hover), subtle hairline dividers (`rgba(255,255,255,.16)`).
  - Circular social icons (`.soc .circ`) in white with translucent border, inverting cleanly to white fill + `--blue-d` icon on hover.
  - Added `76px` right clearance on desktop `.fmid`/`.fbot` so floating chat/WhatsApp buttons don't crowd footer links/icons.
  - Updated mobile collapsible footer accordions (`.f-group-btn`, `.f-group-chev`, dividers) to crisp white on `--blue-d`.
- Verification: `npm run build` passed in **1.24s** with zero warnings.


## [2026-12-23 13:37] Updated Social Media Links in Footer
- Added the real external URLs (opening in new tabs with `target="_blank" rel="noopener noreferrer"`) for Facebook, X, YouTube, LinkedIn, and Instagram in `src/components/Footer.jsx` (the only place social icons appear on the site).
- Rebuilt `dist/` cleanly with `npm run build`.


## [2026-12-23 17:40] Added Products Dropdown Menu in Navbar (Desktop Hover + Mobile Drawer Accordion)
- Updated `src/components/Header.jsx` to consume `useCatalogue()` dynamically so the **Products** menu stays in sync with live categories (including categories added via Admin).
- **Desktop (`> 1180px`):** Hovering or focusing **Products** opens a 2-column white dropdown panel (`#eef4fa` hover tint, `--blue` text, `8px` radius, `160ms` fade/slide, `Esc` close, rotating chevron) listing all product series + counts, plus **Flagship equipment** and **View full catalogue →** links.
- **Mobile (`<= 1180px`):** Inside the slide-in drawer, **Products** expands as a tap-friendly accordion (`44px`+ rows, `--blue` left accent border) with **Flagship equipment**, all series, and **View full catalogue →**, closing the drawer on selection.
- Added scoped CSS in `src/styles/site.css` with `prefers-reduced-motion` support.
- Verification: `npm run build` passed in **1.06s** with zero warnings.


## [2026-12-24 14:19] Applied Premier Healthcare Watermark to All Missing Product Images
- Visually audited all **133** product images in `public/assets/optimized/products/` using 4 contact sheets:
  - **54** images already carried the diagonal `PREMIER HEALTHCARE INDUSTRIES` watermark — left untouched (no double-watermarking).
  - **78** unwatermarked product images (including `phi-101-flagship-cutout.webp`, `phi-101d-flagship-cutout.webp`, OT lights, beds, trolleys, chairs, bins, etc.) received the matching diagonal bold grey `PREMIER HEALTHCARE INDUSTRIES` watermark (`rgba(60,60,60,64/255)`, angle capped `18°–42°`, WebP `quality=92`, transparency preserved).
  - **1** flagged test/portrait photo skipped (`abcd-phi-1121.webp`) — noted for user review.
- Visually verified samples (`3-seater-waiting-chairs-phi-306.webp`, `cygnus-series-ot-lights.webp`, `electric-icu-bed-5-function-prime-fc-11001.webp`, `waste-bin-paddle-type-bm-201.webp`).
- Deleted temporary audit contact sheets and rebuilt `dist/` cleanly with `npm run build`.


## [2026-12-24 14:25] Fixed Admin Watermark Preview & Toggle Reliability
- **Root cause found in `src/pages/AdminPage.jsx`:**
  - `previewImgSrc` (and the Category image thumbnail preview) preferred `draftImageUpload.objectUrl` / `cImageUpload.objectUrl` (the raw *unwatermarked* file) over `previewUrl` (the processed canvas WebP with the watermark baked in). As a result, users could never see the watermark in the upload thumbnail or Live Preview, even though the uploaded `base64` contained it.
  - Toggle handler relied only on `fileInputRef.current.files[0]` instead of caching `origFile` on state.
- **Fixes:**
  - Switched both Product and Category previews to prefer `previewUrl` (the real processed WebP output).
  - Stored `origFile` on upload payloads and revoked the temporary `objectUrl` immediately after canvas conversion (prevents memory leaks and guarantees toggling ON/OFF always re-processes cleanly).
  - Aligned the diagonal watermark formula with our batch script (`angle` clamped `18°–42°`, `measureText` auto-fit to `78%` of diagonal so text never clips, `rgba(60, 60, 60, 0.25)`).
- **Verified in headless Chrome (`dist/`):** Uploading a pure white `900×675` PNG yielded **`15,558` watermark pixels** (ON) → **`0` pixels** (OFF) → **`15,558` pixels** (ON again), with `isDataUrl: true`. Temp test script deleted.


## [2026-12-24 14:28] Made Admin Image Watermark Mandatory (Removed Toggle Switches)
- Removed both `pWatermark` (Product) and `cWatermark` (Category) toggle switches and state from `src/pages/AdminPage.jsx`.
- Every uploaded product and category image now unconditionally runs `processImageFile(file, true, ...)`, baking the diagonal `PREMIER HEALTHCARE INDUSTRIES` watermark permanently into the saved WebP pixels (visible in normal view and included whenever the image is downloaded).
- Added a subtle note under each uploader stating the watermark is applied permanently.
- Rebuilt `dist/` cleanly with `npm run build`.


## [2026-12-24 19:01] Standardized Address to Single Bawana Address
- Removed the Rohini sales office address (`C-10, Sector-15, Rohini, Delhi-110089`) and plot prefix (`154/592, Firni Road, `) across:
  - `src/components/Footer.jsx`
  - `src/pages/HomePage.jsx` (updated Google Maps link too)
  - `netlify/functions/chat.js`
  - `public/data/products.json`
- Single address across the entire site: `Pooth Khurd Industrial Area, Bawana, Delhi-110039, India`.


## [2026-12-24 21:20] Added "Our Events" Image Carousel & Lightbox
- Saved all 7 uploaded originals untouched in `assets/events/` using the `Medical_Fair_<year>[_<number>].jpeg` naming pattern.
- Built `tools/build_events.py` (case-insensitive regex ignoring optional leading numeric upload prefixes; strict numeric sort by `(year, seq)`; never upscales smaller originals; no watermarks; generates `800w` / `1600w` WebP copies in `public/assets/optimized/events/` and emits `public/data/events-manifest.json`).
- Cropped ONLY the blurry top/bottom bars from `Medical_Fair_2023_2.jpeg` (`cropBox: [0, 70, 640, 570]` → `640×500` WebP, verified visually).
- Excluded `Medical_fair_2026.jpeg` (G2 stall) pending client confirmation; logged missing captions + confirmation note in `NEEDS_CHECK.md` (Section 6).
- Built `src/components/EventsSection.jsx` (16:10 `object-fit: cover` with per-image `objectPosition`, `srcset`/`sizes`, auto-advance for images only, pause/play, arrows, dots, swipe, keyboard nav, full-screen lightbox, reduced-motion support, video-ready code path without rendering videos).
- Placed `<EventsSection />` after `#quality` (Certificates) and before `#about` (Who we serve) in `src/pages/HomePage.jsx`. NOT added to the mobile sub-nav.


## [2026-12-24 21:24] Restyled "Our Events" as Multi-Card Horizontal Showcase Strip
- Updated `src/components/EventsSection.jsx` and `src/styles/site.css` to match the user's reference layout strictly within Rule Zero tokens:
  - Centered eyebrow (`OUR EVENTS` in `--blue`) + site-style light-weight heading (`Our participation. <span>In international medical fairs.</span>`).
  - Horizontal `scroll-snap` multi-card strip (`3.5` cards on desktop `>=1024px`, `2.2` on tablet `768px`, `1.15` peek on mobile `<768px`) with crisp white circular Prev/Next arrow buttons, dots, and compact Pause/Play toggle underneath.
  - Kept all existing rules: strict filename-sorted order (`Medical_Fair_2023` → `2024_2`, `Medical_fair_2026` excluded), `Medical_Fair_2023_2` cropped WebP, `16:10` `object-fit: cover` with per-image `objectPosition`, no watermarks, no invented captions, lightbox viewer, and video-ready architecture.
- Rebuilt `dist/` cleanly in **1.24s**.

## 2026-12-24 — Event Names & Events Navbar Link
- Updated `public/data/events.json` with event `title` values derived from filenames: `"Medical Fair 2023"` (4 slides), `"Medical Fair 2024"` (2 slides), and `"Medical Fair 2026"` (still in `excluded` pending confirmation).
- Re-ran `tools/build_events.py` to regenerate `public/data/events-manifest.json` (6 active slides with titles).
- Added `{ id: "events", label: "Events", href: "#events" }` to `NAV_ITEMS` and the `IntersectionObserver` scroll-spy in `src/components/Header.jsx` (`SUBNAV_ITEMS` mobile sub-nav intentionally left unchanged).
- Rebuilt `dist/` cleanly with `npm run build` (`80.31 kB` CSS, `290.17 kB` JS).

## 2026-12-24 — Events Carousel Infinite Loop & Centered Captions
- Updated `src/components/EventsSection.jsx` to render a seamless 3-copy infinite scroll-snap track (`[copy 0, copy 1, copy 2]`) starting on the middle copy so `Medical Fair 2023` appears immediately after the last `Medical Fair 2024` card when scrolling, clicking arrows, or auto-advancing; scroll normalization jumps silently by `±setWidth` after scroll settles. Cloned copies use `aria-hidden="true"` and `tabIndex={-1}` so dots, keyboard nav, and lightbox always map to the 6 canonical slides.
- Updated `.ev-card-cap` in `src/styles/site.css` to `text-align: center`, `font-size: 14px` (up 0.5px from `13.5px`), `font-weight: 500`, and `color: var(--blk)`.

## 2026-12-24 — Events Carousel 3s Auto-Advance Fix
- Updated `AUTO_INTERVAL_MS` from `4500` to `3000` (3 seconds) in `src/components/EventsSection.jsx`.
- Removed the full-section `onMouseEnter`/`hovered` pause and the `reducedMotion` guard that blocked auto-advance on systems with reduced-motion enabled (`behavior: "auto"` is still respected for reduced motion, and the Pause/Play button is always visible alongside lightbox pause).

## 2026-12-24 — Events Heading Fix, Padding-Accurate Dot Sync & Medical Fair 2026 Included
- Removed `"Medical_fair_2026.jpeg"` from `excluded` in `public/data/events.json` (and removed `awaitingConfirmation`) per user confirmation, then re-ran `tools/build_events.py` so all 7 slides are active.
- Removed `reveal-up` from `.events-head` in `src/components/EventsSection.jsx` because async manifest loading mounted the section after the page `IntersectionObserver` ran, leaving the heading stuck at `opacity: 0`.
- Accounted for `paddingLeft` (`scroll-padding-left: 48px` in `src/styles/site.css` and `getPadLeft(track)` in `EventsSection.jsx`) during initial jump, `scrollToVirtual`, and `handleTrackScroll` so the active dot and leftmost card align exactly.

## 2026-12-24 — Events Active Dot Tracks 3rd Card From Left
- Added `getActiveOffset()` in `src/components/EventsSection.jsx` (`2` on desktop `>=1024px`, `1` on tablet `>=768px`, `0` on mobile) so the active dot tracks the 3rd image from the left on desktop.
- Updated initial mount, `scrollToVirtual`, `scrollToIndex`, and `handleTrackScroll` to apply the offset consistently so dot clicks place the selected image in that active slot.

## 2026-12-24 — Events Center Active Tracking & Mobile Sub-Nav Link
- Updated `getActiveOffset()` in `src/components/EventsSection.jsx` to `1` on desktop/tablet (`>=768px`, tracking the 2nd / centered card) and `0` on mobile (`<768px`, tracking the single centered card).
- Centered the mobile event card (`flex: 0 0 84%`, `padding: 4px 8% 8px`, `scroll-padding-left: 8%`, `scroll-snap-align: center`) and added `scroll-padding-left: 24px` for tablet in `src/styles/site.css`.
- Added `{ id: "events", label: "Events" }` to `SUBNAV_ITEMS` and updated the `#events` scroll-spy target to `sub: "events"` in `src/components/Header.jsx`.

## 2026-12-24 — Removed Events Carousel Dots & Play/Pause Controls
- Removed `.ev-foot-ctrls` (pagination dots and play/pause button) and unused `paused` state from `src/components/EventsSection.jsx`, keeping only the forward/previous arrow buttons alongside swipe/scroll and seamless 3-second infinite auto-advance.

## 2026-12-24 — Parent Company Top Brand Strip Above Navbar
- Added `.brand-topbar` above sticky `<header>` in `src/components/Header.jsx` and styled it in `src/styles/site.css` using `var(--blue-d)` (`#004b88`) to match the site's theme (Rule Zero).
- Desktop shows **PREMIER HEALTHCARE INDUSTRIES**, clickable phone (`+91 88517 42371`), subtle divider, and the 5 verified social icons (`Facebook`, `X`, `Instagram`, `LinkedIn`, `YouTube`). Mobile (`<=767px`) shows a compact centered **PREMIER HEALTHCARE INDUSTRIES** strip without hiding/crowding the header.
- Kept `<header>` sticky offsets unchanged so `scroll-padding-top`, `scroll-margin-top`, and the mobile sticky sub-nav continue working identically.

## 2026-12-24 — Switched Parent Company Branding to Option B (Integrated Header Lockup)
- Replaced `.brand-topbar` strip with Option B integrated lockup inside sticky `<header>` in `src/components/Header.jsx` and `src/styles/site.css`: `PHIABLE` logo + hairline vertical divider (`#d2dce6`) + stacked `A BRAND OF` / `Premier Healthcare Industries` (`var(--blue-d)`).
- Kept responsive rules clean for compact desktop (`<=1320px`), narrow tablet (`<=1120px`), and mobile (`<=768px` stacked compact lockup; hidden below `360px`).

## 2026-12-24 — Option B Header Lockup Font Size Increase (~15%)
- Increased `.brand-lockup-kicker` (`9.5px` → `11px` desktop, `10px` compact desktop, `9px` mobile) and `.brand-lockup-name` (`13px` → `15px` desktop, `13.5px` compact desktop, `12px` mobile with `max-width: 138px`), plus divider height (`32px` → `36px` desktop, `24px` → `28px` mobile) in `src/styles/site.css`.
- Added properly ordered `@media (max-width: 1360px) and (min-width: 769px)` rules after `.nav` / `.nav a` (`gap: 18px`, `font-size: 15px`) so nav items stay on a single line without crowding.

## 2026-12-24 — Footer White PHIABLE Logo & Larger Parent Brand Heading
- Generated crisp transparent all-white `public/assets/optimized/brand/phiable-logo-white.webp` (`630×198`, `RGBA`) from `phiable-logo.webp` (original had a solid white RGB background).
- Added `.f-brand-logo` above `<h5 className="f-brand-name">Premier Healthcare Industries</h5>` in `src/components/Footer.jsx` while keeping the text in place.
- Styled `.f-brand-logo` (`height: 52px`), bumped `.f-brand-name` (`15.5px` → `20px`, white, `font-weight: 500`), and refined `.f-brand p` readability (`14.5px`) in `src/styles/site.css`.

## 2026-12-24 — Full Mobile Deep-Dive Audit & Fixes (320–768px)
- Ran automated headless Chrome CDP audit against `dist/` across `320×640`, `360×640`, `390×844`, `412×915`, and `768×1024`, plus interactive flows (`Events` carousel/arrows, `Why Phiable` accordion, `ChatWidget`, hamburger drawer, `/catalogue`, `Footer`).
- **Fixed:**
  1. `360px` header clipping (`burgerRight: 361px`) caused by the enlarged mobile `.brand-lockup` — added `@media (max-width: 380px)` rules after `.logo img` in `src/styles/site.css` (`logo: 28px`, `gap: 7px`, `name: 10.5px`, `max-width: 112px`, `hd padding: 0 8px`). Re-verified `burgerRight: 352px` (`headerClipped: false`, `43px` gap to search icon).
  2. Tightened mobile `.sub-chips-wrap::before/::after` fade mask from `24px` → `14px` so `"Overview"` stays crisply readable.
  3. Added `footer .fbot { padding-bottom: calc(84px + env(safe-area-inset-bottom, 0px)) }` on mobile so disclaimer/copyright never hide behind the sticky bottom action bar.
- **Verified passing:** 0 horizontal overflow across all 5 viewports + `/catalogue`, 0 console/page errors, 0 failed requests, 0 broken eager images, 0 inputs below `16px`, removed factory phone absent, Bawana address present, white footer logo loaded (`630×198`), `Events` heading visible with 7 canonical slides (21 looped), `dotsCount: 0`, `hasPauseBtn: false`, centered `14px/500` captions, `Events` in mobile sub-nav, full-screen mobile chat (`390×844`), and floating WhatsApp hidden on mobile.

## 2026-12-24 — Home Page Product Range Limited to Top 10 Categories
- Updated `src/pages/HomePage.jsx` (`#products .tiles`) to render `seriesList.slice(0, 10)` so only the top 10 categories show on the Home page, while the heading continues to show the dynamic total count (`{seriesList.length || 10} series, one standard of quality.`).
- Left `/catalogue` (`CataloguePage.jsx`) unchanged so all categories remain browsable there.
