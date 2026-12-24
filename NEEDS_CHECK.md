# Items Needing Manual Check (`NEEDS_CHECK.md`)

Items listed here require confirmation from the client before finalizing or publishing.

## 1. Product Images Using PDF Fallback (127 of 130 products)
- `assets/for-catelog/` contained **3 original product photos**, which have been mapped to:
  - `PHI-101` — Electric ICU Bed with Embedded Controls (`IMG-20260124-WA0047 (2).jpg`)
  - `PHI-101D` — Electric Dialysis Bed (`IMG-20260423-WA0023 (2).jpg`)
  - `PHI-101WS` — Electric ICU Bed with Integrated Weighing Scale (`IMG20250729164652 (1).jpg`)
- The remaining **127 products** had no standalone image files in `assets/`, so per Image Rule 3 they currently use clean 250 DPI WebP crops from `assets/Phiable Catalogue 2025-26 FINAL print-1.pdf` (stored in `assets/optimized/products/`). Please provide original standalone product photos if available.

## 2. Products Missing Descriptions or Dimensions in the PDF
- **No description or dimensions in PDF (4 products, Page 24):** `PHI-304` (Foldable Wheel Chair), `PHI-305` (Fixed Wheel Chair), `PHI-306` (3-Seater Waiting Chairs), `PHI-306C` (SS 3-Seater Waiting Chair).
- **No dimensions in PDF:** All 20 Bed Accessories (Pages 15–16), `PHI-2001P`, `PHI-2001`, `FC-2008`, `PHI-H4`, `PHI-C18`, `PHI-7`, Iris/Cygnus/Vela/Ivy OT Lights (have Technical Data tables instead), `FC-9006`, `PHI-510`, `FC-3018`, `FC-3016`, `FC-3017`, `FC-3011GS`, `FC-3011`, `FC-3010`, `FC-3012`, `FC-3009`, `FC-3007`, `FC-3008`, `FC-5008`, `BM-201`, `BM-202`, `BM-301`.
- Per data rules, **no specifications or dimensions were invented** for these items.

## 3. Products Without Model Codes in the PDF
- **Bed Accessories (20 items, Pages 15–16):** Printed with names only, no model codes.
- **Surgical OT Lights (4 items, Page 27):** Iris Series OT Lights, Cygnus Series OT Lights, Vela Series OT Lights, Ivy Series OT Lights (printed with series names & technical tables, no individual model codes).

## 4. Certificates & Contact Details
- **Certificates (`assets/certificates/`):** All 11 certificate PDFs were rendered to WebP in `assets/optimized/certs/`. Confirm whether to display 6 featured certificates or all 11 on the home page.
- **Contact Details (PDF Page 36 vs. Old HTML):** Matched (`C-10, Sector-15, Rohini, Delhi-110089`; Factory `154/592, Firni Road, Pooth Khurd Industrial Area, Bawana, Delhi-110039`; Domestic `+91 88517 42371`; Export `+91 89208 99328`; Email `contact@premierhealthcare.co.in`). Factory phone removed per client request.
- **WhatsApp Number:** None was present in the old HTML; currently set to `918851742371` (Domestic Division) in `data/products.json` — please confirm if this is the exact WhatsApp number to use.
- **FAQ Facts:** Any warranty period, standard delivery lead time, or minimum order quantity (MOQ) details not printed in the PDF should be confirmed by the client before adding specific numbers to the FAQ in Phase 4.


## 5. "Why Phiable" Section Images (`#highlights`) — Resolved
Replaced all 5 placeholders with cohesive custom-generated `4:3` (`1200×900`) WebP editorial images stored in `public/assets/optimized/brand/` (`object-fit: cover`, no text, no watermarks):
- `why-1-factory.webp` (130 KB) — Own factory, direct pricing
- `why-2-oem.webp` (78 KB) — OEM and custom projects
- `why-3-turnkey.webp` (61 KB) — Turnkey hospital furnishing
- `why-4-gem.webp` (49 KB) — Listed on GeM
- `why-5-export.webp` (104 KB) — Export ready
*(If the client prefers real photos of the Bawana factory floor later, these can be swapped 1-for-1 using the same filenames.)*


## 6. "Our Events" Photos — Missing Captions & Confirmation Required
- **Excluded pending confirmation:** `assets/events/Medical_fair_2026.jpeg` (G2 stall) is excluded from the live carousel until the client confirms it is a real photograph. Once confirmed, remove it from `"excluded"` in `public/data/events.json` and re-run `python tools/build_events.py`.
- **Missing captions (no names/cities/years invented):** Fill `"title"` and `"location"` in `public/data/events.json` for:
  - `Medical_Fair_2023.jpeg`
  - `Medical_Fair_2023_2.jpeg`
  - `Medical_Fair_2023_3.jpeg`
  - `Medical_Fair_2023_4.jpeg`
  - `Medical_fair_2024.jpeg`
  - `Medical_fair_2024_2.jpeg`
  - `Medical_fair_2026.jpeg` (once confirmed)
