# Design Specification — PHIABLE (RULE ZERO Fixed Base)

## 1. RULE ZERO — Fixed Visual Identity
The visual theme, typography, colour palette, header, sub-nav, hero, showcase cards, and overall layout of `Phiable-Website-Hamilton-Style.html` are **locked**. No redesign, new fonts, new colour palettes, dark mode, or unrequested gradients are permitted.

## 2. Fixed Design Tokens (`:root`)
- `--blue: #0061af` (Primary brand blue, links, active borders, solid buttons)
- `--blue-d: #004b88` (Hover state for solid buttons)
- `--teal: #67bfbb` (Accent, checkmark borders/icons)
- `--teal-bg: #e1f2f1` (Teal band background, success notice background)
- `--g1: #f7f7f7` (Light grey surface for subnav, hero, tiles, forms, modal image pane)
- `--g2: #e6e6e6` (Dividers, card borders, chip borders)
- `--txt: #676767` (Body copy)
- `--mid: #8d8d8d` (Muted secondary headings `span`, labels, counts)
- `--blk: #000000` (Primary headings, product titles, active subnav text)
- `--rad: 8px` (Standard border radius; `12px` on modal box, `999px` on pill buttons/chips/search)

## 3. Fixed Typography
- **Font Family:** `Roboto, Arial, sans-serif` (loaded via `@fontsource/roboto` weights `300`, `400`, `500` with `font-display: swap`).
- **Headings (`h1`, `h2`, `.t`):** `font-weight: 300`, `color: var(--blk)`, `letter-spacing: -0.3px`, `line-height: 1.22`. Secondary `<span>` inside headings uses `color: var(--mid)`.
  - Hero `h1`: `56px` desktop (`36px` mobile `<=820px`).
  - Section `h2`: `48px` desktop (`34px` mobile `<=820px`).
  - Card `.t`: `30px` (or `28px` in form/modal).
- **Body:** `16px`, `line-height: 1.6`, `color: var(--txt)`.
- **Product Card:** `.code` (`12px`, `font-weight: 500`, `var(--blue)`), `h4` (`16px`, `font-weight: 400`, `var(--blk)`).

## 4. Layout & Existing Sections
- **Container:** `.wrap` (`max-width: 1248px`, `padding: 0 48px` desktop, `0 22px` mobile).
- **Header:** Sticky `80px` height, white background, `1px solid var(--g2)` bottom border, logo (`46px` height), 6 nav links, right utility bar (`e-Catalog`, `Call`, expandable search), mobile burger (`<=1180px`).
- **Sub-nav:** Sticky at `top: 80px`, `var(--g1)` background, horizontal scroll links with active underline tracking scroll position.
- **Hero & Showcases:** `.hero` with subtle radial teal/blue circle gradient, `.show` full-width showcase bands with floating white `.card` (`box-shadow: 0 4px 24px rgba(0,0,0,.1)`).
- **Product Range:** 5-column `.tiles` grid (3-col `<=1180px`, 2-col `<=820px`).
- **Catalogue:** Filter `.chips`, count + search `.field`, 4-column `.grid` (3-col `<=1180px`, 2-col `<=820px`), "Show more" pagination.
- **Highlights, Dealer Band, Certified Quality (4 `.facts` + 6-col `.certs`), Who We Serve (5-col `.serve`), Contact (2-col `.ct-grid`), Footer (4-col `.ftop`).**

## 5. Permitted Component Improvements (Within Existing Tokens)
- **Product Cards:** Clear model code badge, 2-line max clamped title (`text-overflow: ellipsis`), concise 1-line summary, clean `object-fit: contain` image area, subtle hover lift, real `<a href>` link to static product page + quick-view modal trigger.
- **Catalogue Sub-Groups:** Secondary sub-group headings/chips inside series (matching PDF groupings).
- **Product Detail Modal & Static Product Pages:** Dynamic per-product sections (only rendered if data exists): image gallery with thumbnails, code, name, series, description bullets, features/positions, optional features, dimensions, 2-column technical data table, "Request a quote" (WhatsApp + form prefill), and direct WhatsApp button.
- **Scroll Animations (Vanilla JS + `IntersectionObserver`):**
  - `.reveal-left`, `.reveal-right`, `.reveal-up`, `.reveal-pop` (scale `0.9 -> 1`), `.reveal-zoom` (scale `1.1 -> 1`) transitioning to `.is-visible` once (no slide-out).
  - Only `transform` and `opacity` animated (`500–700ms ease-out`), stagger `60–80ms` capped, gated behind `html.js` and `@media (prefers-reduced-motion: reduce)`.
- **Accessibility:** Descriptive `alt` text, `:focus-visible` outlines in `--blue`, real `<button>` elements, modal `Esc` close + focus trap, `44px+` tap targets on mobile.
- **Responsive Breakpoints:** `1280px` desktop, `1180px` tablet/small laptop, `820px` tablet portrait, `360px` small mobile.



## 6. Suggested Section Order (Modular, Subject to Client Confirmation)
`Hero` → `Trust Badges (Quick Facts)` → `Flagship` → `Series & Catalogue (merged)` → `Why Phiable (open)` → `Services & Support` → `Who We Serve` → `Certificates` → `Dealer` → `Contact & Quote`.
Keep sections modular in `tools/render_index.py` so they can be reordered cleanly if requested by the client.


## 7. Reusable Pattern: Arc-Clipped Card Image (`.bandcard`)
- **Desktop (`>1180px`):** `grid-template-columns: 45% 55%` (tablet `<=1180px`: `40% 60%`).
- **Image Panel (`.bandcard .ph`):** Fills the left cell edge-to-edge (`padding: 0; overflow: hidden;`), clipped with `clip-path: ellipse(96% 124% at 0% 50%)` so the arc becomes the photo's own edge. `img` uses `width: 100%; height: 100%; object-fit: cover; object-position: 50% 35%;`.
- **Colour Blending Overlay (`.bandcard .ph::after`):** Subtle gradient from light `--blue` tint (`rgba(0, 97, 175, .08–.10)`) into `--teal-bg` at the arc edge so cool photos melt cleanly into mint/white cards without affecting faces.
- **Mobile (`<=680px`):** Stacks vertically (`grid-template-columns: 1fr`), top image `height: 220px` with bottom arc `clip-path: ellipse(118% 100% at 50% 0%)` and vertical fade into `--teal-bg`.


## 8. "Why Phiable" Linked Gallery + Accordion (`#highlights`)
- **Layout:** Desktop stays two-column (`.hl`); mobile stacks heading → image carousel → accordion (`40px` section padding, `12px` between accordion items).
- **Gallery (`.gal-track` / `.gal-slide`):** `4:3` aspect ratio, `8px` radius, `scroll-snap-type: x mandatory`, 5 slides (one per accordion item). Lifestyle/factory photos use `object-fit: cover` (no padding); product-style fallbacks use `object-fit: contain`.
- **Dots (`.gal-dots` / `.gal-dot`):** Replace tiny thumbnails with 5 dots (`44×44px` hit area, active pill `24px` wide in `--blue`).
- **Accordion (`.acc-item` / `.acc-btn`):** First item open by default; single-open; smooth `grid-template-rows` `250ms` transition; real `<button>` with `aria-expanded` / `aria-controls` and `ArrowUp` / `ArrowDown` / `Home` / `End` keyboard navigation; `min-height: 56px`, Roboto `500`, `16px` `#1a1a1a` label, rotating `--blue` chevron, body `15px` `line-height: 1.6` `#555`, active `3px` `--blue` left border and `rgba(0,97,175,0.04)` tint. No teal/green fills.
- **Sync:** Clicking an accordion item or dot scrolls `.gal-track` to the matching slide; swiping `.gal-track` opens the matching accordion item.

## 9. Mobile Floating Buttons & Chat Widget Rules (`<= 768px`)
- **Sticky Bottom Action Bar (`.mob-bar`):** Visible after scrolling past `#top` hero (`Call`, `WhatsApp`, `Get quote`, `56px` + `env(safe-area-inset-bottom)`).
- **Round WhatsApp Button (`.wa-float`):** Hidden on mobile (`<= 768px`) because WhatsApp is in `.mob-bar`. Visible on desktop.
- **Chat Widget (`ChatWidget.jsx` — first-party React component):** Visible on **all** screen sizes. On mobile, the `52×52px` round `.chat-fab` sits at `bottom: calc(56px + env(safe-area-inset-bottom, 0px) + 16px); right: 16px;`.
- **On-screen Keyboard:** When any form field (`input`, `textarea`, `select`) outside `.chat-panel` is focused, both `.mob-bar` and `.chat-widget` hide automatically.
- **Mobile Chat Panel:** Opens full-screen (`100dvh`, `border-radius: 0`, clear close button, `Esc` support, body scroll lock).


## 10. Admin Area Reusable Components (`src/styles/admin.css` & `src/pages/AdminPage.jsx`)
No teal or green fills are used inside the admin area; status tints use pale brand blue `#eef4fa` with `--blue-d` (`#004b88`).
- **Admin Header & Hamburger Menu (`.adm-hd`, `.adm-burger`, `.adm-menu-overlay`, `.adm-menu-panel`):** Sticky `56px` header with only PHIABLE logo (left), compact `Publish` button with pending count + `44×44px` hamburger button (right). Opens as an `85%` (`max-width: 320px`) right slide-in drawer on mobile and a `248px` right-aligned dropdown on desktop (`>=1024px`). Focus trap, `Esc`/overlay close, scroll lock, focus restore. Contains: `Catalogue Admin` (with signed-in user ID), `View Catalogue` (`target="_blank"`), divider, and `Sign out`.
- **Sticky Segmented Control (`.adm-seg-wrap`, `.adm-seg`, `.adm-seg-btn`):** Full-width 3 equal pill segments (`Products`, `Add / Edit`, `Categories`) synced with URL hash (`#products`, `#edit`, `#categories`), `role="tablist"`, `ArrowLeft`/`ArrowRight` keyboard navigation.
- **Bottom Sheet / Dialog (`.adm-sheet-backdrop`, `.adm-sheet`, `.adm-sheet-handle`):** Slides up as a rounded bottom sheet on mobile (`<768px`) and renders as a centred modal dialog on desktop (`>=768px`). Used for Live Preview, Review Changes, Publish, Sign out, Clear form, Delete product, and Delete category (requires typing name when category has products).
- **Chip Input (`.adm-chip-add-row`, `.adm-chips-edit`, `.adm-chip-tag`):** Enter, comma, or `Add` button appends duplicate-free sub-category chips; `×` removes chips. Stored as `string[]` identically to the existing schema.
- **Sticky Action Bar (`.adm-sticky-bar`):** Fixed bottom bar on mobile/tablet (`<1024px`) containing full-pill `48px` `Save product` (primary) and `Preview` (secondary) above `env(safe-area-inset-bottom)`. Converts inline on desktop (`>=1024px`) while the live preview becomes a sticky right column.
