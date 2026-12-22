# Project Rules — PHIABLE Website Rebuild (MUST FOLLOW)

If any later instruction, skill, or guideline conflicts with this file, follow `rules.md` and inform the user.

## A. RULE ZERO — Visual Style & Theme
1. **MUST NOT** change the base styling, base typography, or base theme of `Phiable-Website-Hamilton-Style.html`.
2. **MUST** keep Roboto (`300`, `400`, `500`), `--blue:#0061af`, `--blue-d:#004b88`, `--teal:#67bfbb`, `--teal-bg:#e1f2f1`, greys (`--g1:#f7f7f7`, `--g2:#e6e6e6`, `--txt:#676767`, `--mid:#8d8d8d`, `--blk:#000`), `--rad:8px`, header, sub-nav, hero, pill buttons, and overall layout.
3. **MUST NOT** introduce new fonts, new colour palettes, new heading styles, dark mode, unrequested gradients, or a "fresh redesign".
4. **MUST** use UI/UX skills only to improve components within the existing style.

## B. Tech Stack (Updated per user instruction 2026-12-22)
5. **MUST** use **React + Vite** with plain CSS (reusing the exact original stylesheets and tokens) and **Netlify Functions + Netlify Blobs** for server-side admin authentication and persistent catalogue storage.
6. **MUST NOT** introduce Tailwind, CSS-in-JS redesigns, or third-party UI kits that alter the existing Hamilton-style design tokens, typography, or layout.
7. **MUST** keep `public/data/products.json` as the initial seed catalogue data; live updates published via `/adminproductaddpage` are stored in **Netlify Blobs** and served to the React app via `/.netlify/functions/catalogue-data` (and `/.netlify/functions/catalogue-image`).

## C. Images & Assets
8. **MUST** use original images from `assets/` as the source of truth; **MUST NOT** redraw, regenerate, AI-generate, upscale, recolour, or crop away parts of them.
9. **MUST** remove every `data:image` base64 string from HTML, CSS, and JS (zero `data:image` strings remaining at completion).
10. **MUST NOT** extract product images from the PDF when a matching file exists in `assets/`. Only fall back to PDF crop if no image exists in `assets/`, and **MUST** list that product in `NEEDS_CHECK.md`.
11. **MUST NOT** guess uncertain image matches; list them in `NEEDS_CHECK.md`.
12. **MUST** keep `assets/` originals untouched; web-optimised copies go in `assets/optimized/` with descriptive SEO filenames, `width`/`height` attributes, `alt` text, and `loading="lazy"` below the fold.
13. **MUST NOT** remove, cover, blur, or crop existing watermarks on images in Phase 6; **MUST NOT** watermark logos, icons, or certificates unless approved.

## D. Product Data & Content
14. **MUST** extract per-product details (code, name, series, description, features/positions, optional features, dimensions, technical data, motor/crank/function counts) only from `assets/Phiable Catalogue 2025-26 FINAL print-1.pdf`.
15. **MUST** verify OCR output visually against PDF page images; **MUST NOT** guess unclear codes/numbers (log in `NEEDS_CHECK.md`).
16. **MUST NOT** invent specifications, dimensions, prices, ratings, reviews, awards, or claims. If a product has no dimensions in the PDF, show none.
17. **MUST** keep company NAP (Name, Address, Phone) consistent; if PDF page 36 and old HTML differ, list the difference in `NEEDS_CHECK.md` without deciding alone.

## E. SEO & Accessibility
18. **MUST** generate static crawlable HTML pages for every series and every product via `/tools/` script, plus pre-render initial catalogue cards in `index.html`.
19. **MUST** include unique `<title>` (50–60 chars), meta description (140–160 chars), canonical, Open Graph, Twitter Card, breadcrumbs (`BreadcrumbList`), and valid JSON-LD (`Organization`, `WebSite`, `CollectionPage`, `Product`, `FAQPage`) without fake prices/reviews.
20. **MUST** include `sitemap.xml`, `robots.txt`, `404.html`, `_headers`, `_redirects`, and `SEO_KEYWORDS.md`.
21. **MUST** meet accessibility basics: one `<h1>` per page, `alt` text on all images, visible focus states, real `<button>` elements, modal `Esc` close and focus trap, `prefers-reduced-motion: reduce` support.

## F. Scroll Animations
22. **MUST** use one vanilla JS `IntersectionObserver` + CSS classes (`.reveal-left`, `.reveal-right`, `.reveal-up`, `.reveal-pop`, `.reveal-zoom` + `.is-visible`), animating only `transform` and `opacity` once (no slide-out), with `html.js` guard so content stays visible if JS fails.

## G. Workflow & Phase Discipline
23. **MUST** read `.planning/rules.md`, `.planning/memory.md`, and `.planning/phases.md` at the start of every session/context window.
24. **MUST** append a new entry to `.planning/memory.md` after every iteration/change (never rewrite or delete old entries).
25. **MUST** work phase by phase, stop after each phase, summarize what was done and how to check it, and **wait for user approval** before starting the next phase.
26. **MUST NOT** start Phase 8 (`/admin/`) until Phases 1–7 are complete and approved; `/admin/` auth **MUST** be server-side (Netlify Functions + env vars), never client-side JS only.

