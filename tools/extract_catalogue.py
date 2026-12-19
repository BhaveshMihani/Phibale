"""
Phase 2: Extract verified catalogue data from the 36-page PHIABLE PDF,
map images from assets/ (with clean PDF crops only as fallback for missing originals),
and generate data/products.json + WebP images in assets/optimized/.
"""

import json
import os
import re
import pymupdf
from PIL import Image

PDF_PATH = "assets/Phiable Catalogue 2025-26 FINAL print-1.pdf"
OUT_JSON = "data/products.json"
OPT_PRODUCTS = "assets/optimized/products"
OPT_BRAND = "assets/optimized/brand"
OPT_CERTS = "assets/optimized/certs"

os.makedirs("data", exist_ok=True)
os.makedirs(OPT_PRODUCTS, exist_ok=True)
os.makedirs(OPT_BRAND, exist_ok=True)
os.makedirs(OPT_CERTS, exist_ok=True)


def slugify(text):
    s = text.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")


def clean_crop_image(img, strip_border=True):
    """Remove thin outer card border lines (if any) and trim excess white padding cleanly."""
    import numpy as np
    arr = np.array(img)
    h, w = arr.shape[:2]
    if strip_border and h > 40 and w > 40:
        # Remove up to 4px outer edge if it contains a dark frame stroke
        gray = arr.mean(axis=2)
        top = 0
        while top < 6 and gray[top].mean() < 235:
            top += 1
        bot = h
        while bot > h - 6 and gray[bot - 1].mean() < 235:
            bot -= 1
        left = 0
        while left < 6 and gray[:, left].mean() < 235:
            left += 1
        right = w
        while right > w - 6 and gray[:, right - 1].mean() < 235:
            right -= 1
        if top > 0 or bot < h or left > 0 or right < w:
            arr = arr[top:bot, left:right]

    # Trim near-white outer margins, then add a uniform 12px white border
    gray = arr.mean(axis=2)
    mask = gray < 248
    if mask.any():
        ys, xs = np.where(mask)
        y0, y1 = max(0, int(ys.min()) - 4), min(arr.shape[0], int(ys.max()) + 5)
        x0, x1 = max(0, int(xs.min()) - 4), min(arr.shape[1], int(xs.max()) + 5)
        arr = arr[y0:y1, x0:x1]

    out = Image.fromarray(arr)
    padded = Image.new("RGB", (out.width + 24, out.height + 24), (255, 255, 255))
    padded.paste(out, (12, 12))
    return padded


def snap_to_pdf_image_bbox(page, approx_bbox):
    """Snap an approximate bbox to the exact embedded PDF image bbox if one matches."""
    prect = pymupdf.Rect(approx_bbox)
    best_iou = 0.0
    best_rect = None
    for info in page.get_image_info(xrefs=True):
        if info["width"] < 120 or info["height"] < 120:
            continue
        ir = pymupdf.Rect(info["bbox"]) & page.rect
        inter = prect & ir
        if not inter.is_empty:
            iou = inter.get_area() / (prect | ir).get_area()
            if iou > best_iou:
                best_iou = iou
                best_rect = ir
    if best_iou >= 0.72 and best_rect is not None:
        return best_rect
    return prect & page.rect


def extract_raw_pdf_image(doc, page, approx_bbox, out_path):
    """Extract the raw embedded raster image (+ alpha smask + flip transform) with zero badge/text overlap."""
    import io
    from PIL import ImageOps
    prect = pymupdf.Rect(approx_bbox)
    best_iou = 0.0
    best_info = None
    for info in page.get_image_info(xrefs=True):
        if info["width"] < 120 or info["height"] < 120 or info["xref"] == 0:
            continue
        ir = pymupdf.Rect(info["bbox"]) & page.rect
        inter = prect & ir
        if not inter.is_empty:
            iou = inter.get_area() / (prect | ir).get_area()
            if iou > best_iou:
                best_iou = iou
                best_info = info

    if not best_info or best_iou < 0.72:
        return None

    t = best_info["transform"]
    # If rotated (non-axis-aligned), fall back to high-DPI page crop
    if abs(t[1]) > 0.5 or abs(t[2]) > 0.5:
        return None

    xref = best_info["xref"]
    base = doc.extract_image(xref)
    img = Image.open(io.BytesIO(base["image"]))
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGB")

    # Apply PDF soft mask (alpha channel) if present
    smask_xref = base.get("smask", 0)
    if smask_xref:
        sm = doc.extract_image(smask_xref)
        mask = Image.open(io.BytesIO(sm["image"])).convert("L")
        if mask.size != img.size:
            mask = mask.resize(img.size, Image.Resampling.LANCZOS)
        white_bg = Image.new("RGB", img.size, (255, 255, 255))
        white_bg.paste(img.convert("RGB"), mask=mask)
        img = white_bg
    elif img.mode == "RGBA":
        white_bg = Image.new("RGB", img.size, (255, 255, 255))
        white_bg.paste(img, mask=img.split()[3])
        img = white_bg

    # Apply PDF placement flips
    if t[0] < 0:
        img = ImageOps.mirror(img)
    if t[3] < 0:
        img = ImageOps.flip(img)

    # If the embedded image extends beyond the page edge (e.g., PHI-306C), crop to visible page fraction
    raw_bb = pymupdf.Rect(best_info["bbox"])
    vis_bb = raw_bb & page.rect
    if vis_bb.width < raw_bb.width - 2 or vis_bb.height < raw_bb.height - 2:
        x0 = max(0, int((vis_bb.x0 - raw_bb.x0) / raw_bb.width * img.width))
        y0 = max(0, int((vis_bb.y0 - raw_bb.y0) / raw_bb.height * img.height))
        x1 = min(img.width, int((vis_bb.x1 - raw_bb.x0) / raw_bb.width * img.width))
        y1 = min(img.height, int((vis_bb.y1 - raw_bb.y0) / raw_bb.height * img.height))
        if x1 > x0 + 20 and y1 > y0 + 20:
            img = img.crop((x0, y0, x1, y1))

    img = clean_crop_image(img, strip_border=False)
    img.save(out_path, "WEBP", quality=90)
    return img.size[0], img.size[1]


def save_pdf_crop(doc, page_no, bbox, out_path, dpi=300, snap=True, clean=True, mask_rects=None):
    page = doc[page_no - 1]
    rect = snap_to_pdf_image_bbox(page, bbox) if snap else (pymupdf.Rect(bbox) & page.rect)
    # Inset by 0.8pt to avoid hairline card borders touching the image edge
    if snap:
        rect = pymupdf.Rect(rect.x0 + 0.8, rect.y0 + 0.8, rect.x1 - 0.8, rect.y1 - 0.8) & page.rect
    pix = page.get_pixmap(dpi=dpi, clip=rect)
    img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
    if mask_rects:
        from PIL import ImageDraw
        draw = ImageDraw.Draw(img)
        scale = dpi / 72.0
        for mr in mask_rects:
            mx0 = int((mr[0] - rect.x0) * scale)
            my0 = int((mr[1] - rect.y0) * scale)
            mx1 = int((mr[2] - rect.x0) * scale)
            my1 = int((mr[3] - rect.y0) * scale)
            draw.rectangle([mx0, my0, mx1, my1], fill=(255, 255, 255))
    if clean:
        img = clean_crop_image(img, strip_border=True)
    img.save(out_path, "WEBP", quality=90)
    return img.size[0], img.size[1]


def get_img_dims(path):
    with Image.open(path) as im:
        return im.size[0], im.size[1]


# Verified company & site metadata (matches Page 36 of PDF and original HTML)
META = {
    "brand": "PHIABLE",
    "company": "Premier Healthcare Industries",
    "tagline": "Higher Standards of Care. Every Day!",
    "sales_office": "C-10, Sector-15, Rohini, Delhi-110089",
    "factory_address": "154/592, Firni Road, Pooth Khurd Industrial Area, Bawana, Delhi-110039",
    "domestic_phone": "+91 88517 42371",
    "domestic_tel": "+918851742371",
    "export_phone": "+91 89208 99328",
    "export_tel": "+918920899328",
    "factory_phone": "+91 78384 22926",
    "factory_tel": "+917838422926",
    "email": "contact@premierhealthcare.co.in",
    "website": "www.premierhealthcare.co.in",
    "whatsapp_number": "918851742371",
    "site_url": "https://www.example.com",
    "catalogue_pdf": "assets/Phiable_Catalogue_2026-27.pdf",
}

CERTIFICATES = [
    {"id": "iso-9001", "title": "ISO 9001:2015 (QMS)", "image": "assets/optimized/certs/bn24817-premier-qms.webp"},
    {"id": "iso-13485", "title": "ISO 13485:2016 (MDQMS)", "image": "assets/optimized/certs/bn24817-premier-mdqms.webp"},
    {"id": "ce", "title": "CE Certification", "image": "assets/optimized/certs/0713-ce-final-premier-healthcare-industries.webp"},
    {"id": "md5", "title": "CDSCO MD-5 Licence", "image": "assets/optimized/certs/md-5-licence.webp"},
    {"id": "iso-14001-45001", "title": "WHO-GMP Compliance", "image": "assets/optimized/certs/0716-who-gmp-final-premier-healthcare-industries.webp"},
    {"id": "fda", "title": "FDA Compliance", "image": "assets/optimized/certs/0714-fda-final-premier-healthcare-industries.webp"},
    {"id": "bifma", "title": "BIFMA Level-3", "image": "assets/optimized/certs/0717-bifma-level-3--final-premier-healthcare-industries.webp"},
    {"id": "gg", "title": "Green Guard Certification", "image": "assets/optimized/certs/0715-gg-final-premier-healthcare-industries.webp"},
    {"id": "trademark", "title": "PHIABLE Trademark Registration", "image": "assets/optimized/certs/phiable-trademark-registration-certificate.webp"},
    {"id": "startup-india", "title": "Startup India DPIIT Certificate", "image": "assets/optimized/certs/startup-india-dpiit-certificate.webp"},
    {"id": "iec", "title": "Importer-Exporter Code (IEC)", "image": "assets/optimized/certs/up-to-date-iec.webp"},
]

SERIES_META = [
    {
        "id": "beds",
        "slug": "hospital-beds",
        "name": "Bed Series",
        "tagline": "ICU, Fowler, Semi-Fowler, Plain Ward, Pediatric & Dialysis beds",
        "intro": "PHIABLE manufactures a complete range of electric and mechanical hospital beds at our ISO 13485 certified facility in Bawana, Delhi. From 5-function ICU beds with integrated weighing scales and embedded side-rail controls to Fowler, Semi-Fowler, Plain Ward, Pediatric, Attendant, and Dialysis beds, each model is built on pre-treated, epoxy powder-coated CRCA frames for clinical durability.",
        "subgroups": ["Electric ICU Beds", "Mechanical ICU Beds", "Electric Fowler & Semi-Fowler Beds", "Fowler Beds", "Semi-Fowler Beds", "Plain Ward Beds", "Pediatric & Attendant Beds", "Dialysis Bed"],
    },
    {
        "id": "accessories",
        "slug": "hospital-bed-accessories",
        "name": "Bed Accessories",
        "tagline": "Head/foot panels, side railings, mattresses, castors & IV rods",
        "intro": "Genuine PHIABLE hospital bed accessories designed for compatibility across ICU, Fowler, Semi-Fowler, and Plain Ward beds. Includes ABS and SS head and foot panels, tuck-away and collapsible side railings, 1/2/4-section mattresses, X-ray translucent backrests, telescopic IV rods, and twin or central-locking castors.",
        "subgroups": ["Head & Foot Panels", "Side Railings", "Mattresses & Platforms", "Castors & IV Rods"],
    },
    {
        "id": "transfer",
        "slug": "transfer-stretchers-and-trolleys",
        "name": "Transfer Series",
        "tagline": "Emergency transfer, hydraulic recovery, stretcher trolleys & ambulance stretchers",
        "intro": "Engineered for rapid, safe patient movement across emergency departments, ICUs, operation theatres, and ambulances. The PHIABLE Transfer Series covers dual-hydraulic emergency transfer trolleys with radiolucent tops, recovery trolleys, MS/SS stretcher trolleys, folding stretchers, and automatic-loading ambulance stretchers.",
        "subgroups": ["Emergency & Hydraulic Transfer Trolleys", "Stretcher Trolleys & Ambulance Stretchers"],
    },
    {
        "id": "examination",
        "slug": "examination-couches-and-tables",
        "name": "Examination Series",
        "tagline": "Electric and manual examination couches and tables",
        "intro": "Clinical examination couches and tables built for outpatient departments, clinics, and gynaecology rooms. Available in electric variable-height models with handset control, cabinet-integrated couches with gas-spring backrests, and sturdy CRCA/SS examination tables.",
        "subgroups": ["Electric Examination Couches", "Manual Examination Couches & Tables"],
    },
    {
        "id": "gynae",
        "slug": "gynae-and-obstetric-beds",
        "name": "Gynae & Obstetric Series",
        "tagline": "Electric and hydraulic labour delivery beds and obstetric tables",
        "intro": "Purpose-built labour delivery room (LDR) beds and telescopic obstetric tables supporting comfortable positioning and clinical access during delivery. Features include electric or hydraulic height adjustment, Trendelenburg tilt, sliding leg sections, lithotomy crutches, and stainless steel waste basins.",
        "subgroups": ["Labour Delivery Room Beds", "Obstetric & Delivery Tables"],
    },
    {
        "id": "chairs",
        "slug": "hospital-chairs-and-wheelchairs",
        "name": "Chair Series",
        "tagline": "Dialysis chairs, blood donor chairs, KMC chairs, wheelchairs & waiting chairs",
        "intro": "Ergonomic patient seating and mobility solutions for dialysis units, blood banks, NICU/maternity wards, and hospital waiting areas. Includes electric and hydraulic multi-treatment chairs, blood donor chairs, Kangaroo Mother Care (KMC) chairs, wheelchairs, and 3-seater waiting chairs.",
        "subgroups": ["Treatment & Care Chairs", "Wheelchairs & Waiting Chairs"],
    },
    {
        "id": "ot",
        "slug": "ot-tables-and-lights",
        "name": "OT & ICU Series",
        "tagline": "Hydraulic & electric OT tables, LED OT lights, crash carts, trolleys & scrub sinks",
        "intro": "Complete operation theatre and critical-care equipment manufactured to rigorous clinical standards. Includes C-arm compatible electric and hydraulic OT tables, LED surgical and examination lights, laparoscopic monitor trolleys, crash carts, medicine trolleys, Mayo's instrument stands, and automatic scrub sinks.",
        "subgroups": ["OT Tables", "Examination OT Lights", "Surgical OT Lights", "OT & ICU Trolleys & Scrub Sink"],
    },
    {
        "id": "ward",
        "slug": "ward-equipment",
        "name": "Ward Equipment Series",
        "tagline": "Bedside lockers, trolleys, cardiac tables, screens, stools & footsteps",
        "intro": "Essential ward furniture for hospitals and nursing homes, manufactured in pre-treated epoxy powder-coated CRCA and stainless steel. Covers ABS and metal bedside lockers, dressing and instrument trolleys, linen trolleys, overbed cardiac tables, bedside screens, IV stands, stools, and footsteps.",
        "subgroups": ["Bedside Lockers & Cabinets", "Ward & Linen Trolleys", "Cardiac Tables", "Screens, Stands, Stools & Footsteps"],
    },
    {
        "id": "infant",
        "slug": "infant-care-equipment",
        "name": "Infant Care Series",
        "tagline": "Baby cradles and transparent acrylic baby bassinets",
        "intro": "Safe, easy-to-clean infant care furniture for maternity wards and nurseries, including wire-mesh baby cradles and mobile transparent acrylic baby bassinets with manual Trendelenburg tilt.",
        "subgroups": ["Infant Care"],
    },
    {
        "id": "bmw",
        "slug": "biomedical-waste-management",
        "name": "Biomedical Waste Management",
        "tagline": "Color-coded paddle dustbins, SS push cans & segregation trolleys",
        "intro": "Hygienic biomedical waste collection and segregation solutions available in Red, Blue, Black, Yellow, and Green color coding. Includes PP/CP injection-moulded paddle dustbins (10L–60L), stainless steel bins, and multi-compartment foot-operated segregation trolleys.",
        "subgroups": ["Biomedical Waste Bins & Trolleys"],
    },
]

# Helper to define product entries concisely while keeping 100% PDF accuracy
def p(code, name, series, subgroup, page, bbox, desc, *,
      summary="", positions=None, optional=None, accessories=None,
      dimensions=None, tech_data=None, motors=None, cranks=None, functions=None,
      orig_img=None):
    slug_base = f"{name} {code}".strip() if code else name
    return {
        "code": code,
        "name": name,
        "slug": slugify(slug_base),
        "series": series,
        "subgroup": subgroup,
        "pdf_page": page,
        "pdf_bbox": bbox,
        "orig_img": orig_img,
        "summary": summary or (desc[0] if desc else f"{name} ({code})" if code else name),
        "description": desc,
        "positions": positions or {},
        "optional_features": optional or [],
        "standard_accessories": accessories or [],
        "dimensions": dimensions,
        "technical_data": tech_data or [],
        "motors": motors,
        "cranks": cranks,
        "functions": functions,
    }


PRODUCTS = [
    # ==================== BED SERIES (Pages 5-15, 17) ====================
    p("PHI-101", "Electric ICU Bed with Embedded Controls", "beds", "Electric ICU Beds", 5, (50, 128, 253, 289),
      [
          "Advance linear actuator system [4 Pcs Linear Actuator, 01 Pc Control box, 01 Pc Handset, 01 Pc. Attendant Control Panel (ACP)]",
          "4-Section ABS side rails with Embedded Controls and inclination degree indicator",
          "Heavy ABS Head and Foot Panel with locking",
          "Four Section CRCA top",
          "Framework made of CRCA Tubes",
          "Bed Mounted on 125mm Central Locking ABS Castors, Durable and quiet",
          "S.S. Telescopic IV Rod with 4 Location",
          "Holder for Urine Bag",
          "Sitting position adjustable",
          "Finish: Pre-treated & Epoxy Powder Coated",
          "4 Section Mattress",
          "Manual CPR Lever Available on Both Sides of Bed To Bring The Backrest To A Flat Position Instantly In Case Of Any Emergency",
      ],
      summary="4 linear actuators, embedded side-rail controls, ACP & central-locking castors",
      positions={
          "Positions Obtained by Hand Remote": ["Hi-Low (Height adjustment)", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg", "Electric CPR"],
          "Positions Obtained by Membrane (Railing)": ["Hi-Low", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg", "Electric CPR for zero positioning of bed", "Fowler position"],
          "Positions / Functions on Attendant Control Panel (ACP)": ["Hi-Low with locking function for handset", "Backrest elevation with locking function for handset", "Knee rest elevation with locking function for handset", "Trendelenburg / Reverse Trendelenburg with locking function for handset", "One button Electric CPR Position and manual CPR function for emergency", "One Touch Chair Position"],
      },
      optional=["Battery backup", "Bed Extension", "X-ray Translucent Backrest", "Under bed Light", "Fiber base cover", "Linen holder", "Backrest Retraction (Smart raise)"],
      dimensions="Overall Approx. Size: 2120L x 900W x 550-800H mm",
      motors=4, functions=6,
      orig_img="assets/optimized/products/electric-icu-bed-with-embedded-controls-phi-101.webp"),

    p("PHI-101WS", "Electric ICU Bed with Integrated Weighing Scale", "beds", "Electric ICU Beds", 5, (364, 483, 564, 638),
      [
          "Advance linear actuator system [4 Pcs Linear Actuator, 01 Pc Control box, 01 Pc Handset, 01 Pc. Attendant Control Panel (ACP)]",
          "4-Section ABS side rails with Embedded Controls and inclination degree indicator",
          "Patient weight monitoring enabled by 4pc cantilever-type load cells embedded in the frame of the bed",
          "Live patient weight display (in kg and lbs) on the Nurse Control Panel LED screen",
          "Heavy ABS Head and Foot Panel with locking",
          "Four Section CRCA top",
          "Framework made of CRCA Tubes",
          "Bed Mounted on 125mm Central Locking ABS Castors, Durable and quiet",
          "S.S. Telescopic IV Rod with 4 Location",
          "Holder for Urine Bag",
          "Sitting position adjustable",
          "Finish: Pre-treated & Epoxy Powder Coated",
          "4 Section Mattress",
          "Manual CPR Lever Available on Both Sides of Bed To Bring The Backrest To A Flat Position Instantly In Case Of Any Emergency",
      ],
      summary="4 load-cell integrated weighing scale with live LED display, 4 actuators & ACP",
      positions={
          "Positions Obtained by Hand Remote": ["Hi-Low (Height adjustment)", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg", "Electric CPR"],
          "Positions Obtained by Membrane (Railing)": ["Hi-Low", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg", "Electric CPR for zero positioning of bed", "Fowler position"],
          "Positions / Functions on Attendant Control Panel (ACP)": ["Hi-Low with locking function for handset", "Backrest elevation with locking function for handset", "Knee rest elevation with locking function for handset", "Trendelenburg / Reverse Trendelenburg with locking function for handset", "One button Electric CPR Position for emergency", "One Touch Chair Position"],
      },
      optional=["Battery backup", "Bed Extension", "X-Ray Translucent Backrest", "Under bed Light", "Fiber base cover", "Linen holder", "Backrest Retraction (Smart raise)"],
      dimensions="Overall Approx. Size: 2120L x 900W x 550-800H mm",
      motors=4, functions=6,
      orig_img="assets/optimized/products/electric-icu-bed-with-integrated-weighing-scale-phi-101ws.webp"),

    p("PHI-101D", "Electric Dialysis Bed", "beds", "Dialysis Bed", 17, (156, 126, 478, 473),
      [
          "Back Rest, Egress (Cardiac Chair Position), Trendelenburg, Reverse Trendelenburg and High-Low positions maneuverable by 4 separate linear actuators, controlled through patient handset/remote",
          "Mattress platform divided into 4 sections, made of CRCA perforated steel sheet",
          "Detachable high-quality ABS moulded head and foot bows",
          "Two-section ABS polymer foldable safety side rails with angle indicators and locking mechanism",
          "Stainless Steel Telescopic IV Stand with provision at all four corners",
          "125 mm noiseless twin castors with diagonal locking system (2 castors with brakes)",
          "Durable epoxy powder coated finish",
          "4 Section Mattress",
          "Manual CPR Lever Available on Both Sides of Bed To Bring The Backrest To A Flat Position Instantly In Case Of Any Emergency",
      ],
      summary="4 motors, 6 functions with cardiac chair position and dual-side manual CPR",
      positions={
          "Positions Obtained by Hand Remote": ["Hi-Low (Height adjustment)", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg", "Electric CPR for zero positioning of bed"],
      },
      optional=["Battery backup", "Bed Extension", "X-ray Translucent Backrest", "Under bed Light", "Linen holder", "Backrest Retraction (Smart raise)", "Central Locking Castors"],
      dimensions="Overall Approx. Size: 210L x 95W x 50-80H cm",
      motors=4, functions=6,
      orig_img="assets/optimized/products/electric-dialysis-bed-phi-101d.webp"),

    p("FC-11002", "Electric ICU Bed 5-Function Super Deluxe", "beds", "Electric ICU Beds", 6, (53, 156, 256, 304),
      [
          "Back rest, Knee rest, Trendelenburg / Reverse Trendelenburg, High-Low and one touch zero level (CPR) position maneuverable by 4 separate linear actuators controlled by 1 Handset",
          "Mattress area divided into 4 sections made up of CRCA Sheet",
          "Detachable high-quality ABS moulded head and foot bows",
          "Collapsible Aluminium / Nylon side railing with vertical S.S rods",
          "Provided with heavy duty saline stand with provision for fixing it at all four locations at the corners of the bed",
          "Noiseless twin casters of 125 mm dia. with diagonal locking (2 wheels with brakes)",
          "The complete metal components are pre-treated and epoxy powder coated",
      ],
      summary="5-function electric ICU bed with 4 actuators and collapsible Aluminium/Nylon rails",
      positions={"Positions Obtained by Hand Remote": ["Hi-Low", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg"]},
      optional=["Battery backup", "Nurse Control Panel", "Manual CPR", "Central Locking Casters", "Fiber Base Cover", "Four-section Polypropylene top", "X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 95W x 50-80H cm",
      motors=4, functions=5),

    p("FC-11001", "Electric ICU Bed 5-Function Prime", "beds", "Electric ICU Beds", 6, (373, 501, 554, 639),
      [
          "Back rest, Knee rest, Trendelenburg / Reverse Trendelenburg, High-Low and one touch zero level (CPR) position maneuverable by 4 separate linear actuators controlled by 1 Handset",
          "Mattress area divided into 4 sections made up of CRCA Sheet",
          "Detachable high-quality ABS moulded head and foot bows",
          "Four-sectional ABS polymer safety side rails with angle indicators",
          "Provided with heavy duty saline stand with provision for fixing it at all four locations at the corners of the bed",
          "Noiseless twin casters of 125 mm dia. with diagonal locking (2 wheels with brakes)",
          "The complete metal components are pre-treated and epoxy powder coated",
      ],
      summary="5-function electric ICU bed with 4 actuators and 4-section ABS safety side rails",
      positions={"Positions Obtained by Hand Remote": ["Hi-Low", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg"]},
      optional=["Battery backup", "Nurse Control Panel", "Embedded controls in Side Railings", "Manual CPR", "Central Locking Casters", "Fiber Base Cover", "Four section Polypropylene top", "X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 95W x 50-80H cm",
      motors=4, functions=5),

    p("FC-11003P", "Electric ICU Bed 3-Function Prime", "beds", "Electric ICU Beds", 7, (53, 150, 250, 298),
      [
          "The motorized bed comes with 3 actuators with 1 control box & 1 handset",
          "Mattress area divided into 4 sections made up of CRCA Sheet",
          "Detachable high-quality ABS moulded head and foot bows",
          "Four-sectional ABS polymer safety side rails with angle indicators",
          "Provided with heavy duty saline stand with provision for fixing it at all four locations at the corners of the bed",
          "Noiseless twin casters of 125 mm dia. with diagonal locking (2 wheels with brakes)",
          "Epoxy powder coating",
      ],
      summary="3-function motorized ICU bed with 3 actuators and 4-section ABS side rails",
      positions={"Positions Obtained by Hand Remote": ["Hi-Low", "Backrest elevation", "Knee rest elevation"]},
      optional=["Battery backup", "Nurse Control Panel", "Manual CPR", "Central Locking Casters", "Fiber Base Cover", "Four-section Polypropylene top", "X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 95W x 50-80H cm",
      motors=3, functions=3),

    p("FC-11003", "Electric ICU Bed 3-Function Super Deluxe", "beds", "Electric ICU Beds", 7, (379, 503, 558, 639),
      [
          "The motorized bed comes with 3 actuators with 1 control box & 1 handset",
          "Hydraulically pressed four section bed boards in 18 SWG CRCA sheet",
          "Head & Leg Bows set made of Polypropylene (set of 2)",
          "Aluminium collapsible side railings with locking system (set of 2)",
          "Provision for IV Pole, fitted with drainage bag holder",
          "Noiseless twin casters of 125 mm dia. with diagonal locking (2 wheels with brakes)",
          "Epoxy powder coating",
      ],
      summary="3-function motorized ICU bed with 3 actuators and Aluminium collapsible railings",
      positions={"Positions Obtained by Hand Remote": ["Hi-Low", "Backrest elevation", "Knee rest elevation"]},
      optional=["Battery backup", "Nurse Control Panel", "Manual CPR", "Central Locking Casters", "Fiber Base Cover", "Four-section Polypropylene top", "X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 95W x 50-80H cm",
      motors=3, functions=3),

    p("FC-4001", "Mechanical ICU Bed 5-Function Prime", "beds", "Mechanical ICU Beds", 8, (53, 153, 244, 297),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Four sectional Uniformly Perforated CRCA Sheet Top",
          "Superior-quality ABS plastic head panel and foot panel",
          "Four-piece ABS Moulded individual side railing",
          "Four locations on bed frame for telescopic IV pole",
          "Mounted on 125mm dia. fully-covered noiseless casters (two with brakes)",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="5-function mechanical ICU bed with 4 cranks and 4-piece ABS moulded side rails",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Hi-Low", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg"]},
      optional=["4 Section Mattress", "Stainless Steel / Mild Steel Railing", "Stainless Steel Head & Foot Bows", "Four-Section Polypropylene top and X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 90W x 50-80H cm",
      cranks=4, functions=5),

    p("FC-4002", "Mechanical ICU Bed 5-Function Super Deluxe", "beds", "Mechanical ICU Beds", 8, (363, 483, 560, 633),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Four sectional Uniformly Perforated CRCA Sheet Top",
          "Superior-quality ABS plastic head panel and foot panel",
          "Collapsible Aluminium / Nylon side railing with vertical S.S rods",
          "Four locations on bed frame for telescopic IV pole",
          "Mounted on 125mm dia. fully-covered noiseless casters (two with brakes)",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="5-function mechanical ICU bed with 4 cranks and collapsible Aluminium/Nylon rails",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Hi-Low", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg"]},
      optional=["4 Section Mattress", "S.S. Telescopic I.V. Rod with 4 location", "Stainless Steel / Mild Steel Railing", "Stainless Steel Head & Foot Bows", "Four-Section Polypropylene top and X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 90W x 50-80H cm",
      cranks=4, functions=5),

    p("FC-4004P", "Mechanical ICU Bed 3-Function Prime", "beds", "Mechanical ICU Beds", 9, (60, 169, 243, 295),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Four sectional Uniformly Perforated CRCA Sheet Top",
          "Superior-quality ABS plastic head panel and foot panel",
          "Four-piece ABS Moulded individual side railing",
          "Four locations on bed frame for telescopic IV pole",
          "Mounted on 125mm dia. fully-covered noiseless casters (two with brakes)",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="3-function mechanical ICU bed with 3 cranks and 4-piece ABS moulded side rails",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Hi-Low", "Backrest elevation", "Knee rest elevation"]},
      optional=["4 Section Mattress", "Stainless Steel / Mild Steel Railing", "Stainless Steel Head & Foot Bows", "Four-Section Polypropylene top and X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 90W x 50-80H cm",
      cranks=3, functions=3),

    p("FC-4004", "Mechanical ICU Bed 3-Function Super Deluxe", "beds", "Mechanical ICU Beds", 9, (351, 493, 559, 639),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Four sectional Uniformly Perforated CRCA Sheet Top",
          "Superior-quality ABS plastic head panel and foot panel",
          "Collapsible Aluminium / Nylon side railing with vertical S.S rods",
          "Four locations on bed frame for telescopic IV pole",
          "Mounted on 125mm dia. noiseless casters (two with brakes)",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="3-function mechanical ICU bed with 3 cranks and collapsible Aluminium/Nylon rails",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Hi-Low", "Backrest elevation", "Knee rest elevation"]},
      optional=["4 Section Mattress", "S.S. Telescopic I.V. Rod with 4 location", "Stainless Steel Head & Foot Bows", "Four-Section Polypropylene top and X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 90W x 50-80H cm",
      cranks=3, functions=3),

    p("FC-11004P", "Fowler Electric Bed Prime", "beds", "Electric Fowler & Semi-Fowler Beds", 10, (62, 125, 242, 271),
      [
          "Made up of CRCA tube and CRCA Sheet",
          "Castors of 125 mm dia, two with brakes",
          "Aluminum Collapsible safety railing",
          "Detachable ABS Head & Foot board",
          "Saline stand provision on four locations",
      ],
      summary="Motorized Fowler bed with Aluminium collapsible railing and ABS panels",
      positions={"Positions Obtained by Hand Remote": ["Backrest elevation", "Knee rest elevation"]},
      optional=["4 Section Mattress", "S.S. Telescopic I.V. Rod with 4 location", "Battery Backup", "Manual CPR", "Central Locking Casters", "Fiber Base Cover", "Four-section Polypropylene top", "X-Ray Translucent Backrest"],
      dimensions="Frame size (Approx.): 2200L x 1020W x 590H mm",
      motors=2, functions=2),

    p("FC-11004", "Fowler Electric Bed Super Deluxe", "beds", "Electric Fowler & Semi-Fowler Beds", 10, (370, 368, 545, 513),
      [
          "Made up of CRCA tube and CRCA Sheet",
          "Castors of 125 mm dia, two with brakes",
          "Superior-quality ABS plastic head panel and foot panel",
          "Four-piece ABS Moulded individual side railing",
          "Saline stand provision on four locations",
      ],
      summary="Motorized Fowler bed with 4-piece ABS moulded side rails",
      positions={"Positions Obtained by Hand Remote": ["Backrest elevation", "Knee rest elevation"]},
      optional=["4 Section Mattress", "S.S. Telescopic I.V. Rod with 4 location", "Battery Backup", "Manual CPR", "Central Locking Casters", "Fiber Base Cover", "Four-section Polypropylene top", "X-Ray Translucent Backrest"],
      dimensions="Frame size (Approx.): 2200L x 1020W x 590H mm",
      motors=2, functions=2),

    p("FC-11005", "Semi-Fowler Electric Bed", "beds", "Electric Fowler & Semi-Fowler Beds", 10, (51, 603, 244, 731),
      [
          "Made up of CRCA tube and CRCA Sheet",
          "Castors of 125 mm dia, two with brakes",
          "Aluminium Collapsible Safety Railings",
          "Detachable ABS Head & Foot board",
          "Saline stand provision on four locations",
      ],
      summary="Motorized Semi-Fowler bed with backrest elevation by hand remote",
      positions={"Positions Obtained by Hand Remote": ["Backrest elevation"]},
      optional=["2 Section Mattress", "Battery Backup", "X-Ray Translucent Backrest"],
      dimensions="Frame size (Approx.): 2200L x 1020W x 590H mm",
      motors=1, functions=1),

    p("FC-1001", "Fowler Bed Prime", "beds", "Fowler Beds", 11, (52, 135, 242, 272),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Four sectional Uniformly Perforated CRCA Sheet Top",
          "Superior-quality ABS plastic head panel and foot panel",
          "Four-piece ABS moulded individual side railing",
          "Four locations on bed frame for telescopic IV pole",
          "Mounted on 125mm dia. fully-covered noiseless casters (two with brakes)",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="2-crank Fowler bed with 4-piece ABS moulded side rails and 125mm castors",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Backrest elevation", "Knee rest elevation"]},
      optional=["4 Section Mattress", "Telescopic IV rod", "Four-Section Polypropylene top and X-ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 90W x 60H cm",
      cranks=2, functions=2),

    p("FC-1002", "Fowler Bed Super Deluxe", "beds", "Fowler Beds", 11, (357, 367, 564, 513),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Four sectional Uniformly Perforated CRCA Sheet Top",
          "Superior-quality ABS plastic head panel and foot panel",
          "Collapsible Aluminium / Nylon side railing with vertical S.S rods",
          "Four locations on bed frame for telescopic IV pole",
          "Mounted on 125mm dia. fully-covered noiseless casters (two with brakes)",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="2-crank Fowler bed with collapsible Aluminium/Nylon side railing",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Backrest elevation", "Knee rest elevation"]},
      optional=["4 Section Mattress", "Stainless Steel Head & Foot Bows", "Four-Section Polypropylene top and X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 210L x 90W x 60H cm",
      cranks=2, functions=2),

    p("FC-1003P", "Fowler Bed with ABS Panel", "beds", "Fowler Beds", 11, (60, 570, 229, 718),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Four sectional Uniformly Perforated CRCA Sheet Top",
          "Superior-quality ABS plastic head panel and foot panel",
          "Four locations on bed frame for telescopic IV pole",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="2-crank Fowler bed with ABS head & foot panels",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Backrest elevation", "Knee rest elevation"]},
      optional=["Drop-type M.S./S.S. side railing", "4 Section Mattress", "Telescopic I.V. rod", "S.S. Head & Foot Panels", "Four-Section Polypropylene top and X-ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 200L x 90W x 60H cm",
      cranks=2, functions=2),

    p("FC-1004", "Fowler Bed Standard", "beds", "Fowler Beds", 12, (72, 141, 218, 276),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Four sectional Uniformly Perforated CRCA Sheet Top",
          "Unequal size M.S. Head and foot bows",
          "Four locations on bed frame for telescopic IV pole",
          "Mounted on 100mm dia. noiseless casters (two with brakes)",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="2-crank standard Fowler bed with MS bows and 100mm castors",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Backrest elevation", "Knee rest elevation"]},
      optional=["4 Section Mattress", "Drop-type M.S./S.S. side railing", "Telescopic I.V. rod"],
      dimensions="Overall Approx. Size: 200L x 90W x 60H cm",
      cranks=2, functions=2),

    p("FC-1005", "Semi Fowler Bed Prime", "beds", "Semi-Fowler Beds", 12, (367, 299, 570, 455),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Two-sectional Uniformly Perforated CRCA Sheet Top",
          "Superior-quality ABS plastic head panel and foot panel",
          "Collapsible Aluminium / Nylon side railing with vertical S.S rods",
          "Four locations on bed frame for telescopic IV pole",
          "Mounted on 125mm dia. fully-covered noiseless casters (two with brakes)",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="1-crank Semi-Fowler bed with ABS panels, collapsible rails & 125mm castors",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Backrest elevation"]},
      optional=["2 Section Mattress", "Telescopic I.V. rod", "X-Ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 190L x 90W x 60H cm",
      cranks=1, functions=1),

    p("FC-1006", "Semi Fowler Bed Super Deluxe", "beds", "Semi-Fowler Beds", 12, (64, 510, 225, 617),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Two-sectional Uniformly Perforated CRCA Sheet Top",
          "Superior-quality ABS plastic head panel and foot panel",
          "Four locations on bed frame for telescopic IV pole",
          "Mounted on protective PVC stumps",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="1-crank Semi-Fowler bed with ABS panels on protective PVC stumps",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Backrest elevation"]},
      optional=["Drop-type M.S./S.S. side railing", "2 Section Mattress", "Telescopic I.V. rod"],
      dimensions="Overall Approx. Size: 190L x 90W x 60H cm",
      cranks=1, functions=1),

    p("FC-1007", "Semi Fowler Bed Deluxe", "beds", "Semi-Fowler Beds", 12, (389, 645, 550, 797),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Two-sectional Uniformly Perforated CRCA Sheet Top",
          "S.S. head and foot bows fitted with wooden laminated panels",
          "Two locations on bed frame for telescopic IV pole",
          "Mounted on protective PVC stumps",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="1-crank Semi-Fowler bed with SS bows and wooden laminated panels",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Backrest elevation"]},
      optional=["Drop-type M.S./S.S. side railing", "2 Section Mattress", "Telescopic IV rod"],
      dimensions="Overall Approx. Size: 190L x 90W x 60H cm",
      cranks=1, functions=1),

    p("FC-1008", "Semi Fowler Bed Standard", "beds", "Semi-Fowler Beds", 13, (82, 149, 229, 277),
      [
          "Mechanically operated by smooth crank system",
          "Epoxy coated rectangular CRCA frame",
          "Two-sectional Uniformly Perforated CRCA Sheet Top",
          "Unequal size M.S. head and foot bows",
          "Two locations on bed frame for telescopic IV pole",
          "Mounted on protective PVC stumps",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="1-crank standard Semi-Fowler bed with MS bows on PVC stumps",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Backrest elevation"]},
      optional=["Drop-type M.S./S.S. side railing", "2 Section Mattress", "Telescopic I.V. rod"],
      dimensions="Overall Approx. Size: 190L x 90W x 60H cm",
      cranks=1, functions=1),

    p("FC-1009", "Plain Ward Bed Prime", "beds", "Plain Ward Beds", 13, (365, 327, 550, 454),
      [
          "Epoxy coated mild steel / CRCA frame",
          "Uniformly perforated CRCA top",
          "H-type legs for greater stability of the bed",
          "Superior-quality ABS plastic head panel and foot panel",
          "Two locations on bed frame for telescopic IV pole",
          "Mounted on protective PVC stumps",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="Plain ward bed with ABS head & foot panels and H-type legs",
      optional=["Plain Mattress", "S.S. Telescopic I.V. Rod", "S.S. Collapsible Railing"],
      dimensions="Overall Approx. Size: 190L x 90W x 60H cm"),

    p("FC-1010", "Plain Ward Bed Deluxe", "beds", "Plain Ward Beds", 13, (56, 497, 236, 615),
      [
          "Epoxy coated mild steel / CRCA frame",
          "Uniformly perforated CRCA top",
          "H-type legs for greater stability of the bed",
          "S.S Bows on head and foot side fitted with wooden laminated panels",
          "Two locations on bed frame for telescopic IV pole",
          "Mounted on protective PVC stumps",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="Plain ward bed with SS bows and wooden laminated panels",
      optional=["Plain Mattress", "S.S. Telescopic I.V. Rod", "S.S. Collapsible Railing"],
      dimensions="Overall Approx. Size: 190L x 90W x 60H cm"),

    p("FC-1011", "Plain Ward Bed Standard", "beds", "Plain Ward Beds", 13, (373, 649, 563, 787),
      [
          "Epoxy coated mild steel / CRCA frame",
          "Uniformly perforated CRCA top",
          "U-type legs for greater stability of the bed",
          "Unequal size M.S. bows on head and foot side with vertical supports",
          "Two locations on bed frame for telescopic IV pole",
          "Mounted on protective PVC stumps",
          "Pre-treated and Epoxy Powder Coated",
      ],
      summary="Standard plain ward bed with MS bows and U-type legs",
      optional=["Plain Mattress", "S.S. Telescopic I.V. Rod", "S.S. Collapsible Railing"],
      dimensions="Overall Approx. Size: 180L x 90W x 60H cm"),

    p("FC-1015P", "Electric ICU Pediatric Bed", "beds", "Pediatric & Attendant Beds", 14, (78, 136, 229, 279),
      [
          "Back rest, Knee rest, Trendelenburg / Reverse Trendelenburg, High-Low and one touch zero level (CPR) position maneuverable by 4 separate linear actuators controlled by 1 Handset",
          "Mattress area divided into 4 sections made up of CRCA Sheet",
          "Detachable high-quality ABS moulded head and foot bows",
          "Collapsible safety side railings",
          "Provided with heavy duty saline stand with provision for fixing it at all four locations at the corners of the bed",
          "Noiseless twin casters of 125 mm dia. with diagonal locking (2 wheels with brakes)",
          "The complete metal components are pre-treated and epoxy powder coated",
      ],
      summary="Motorized pediatric ICU bed with 4 actuators and collapsible safety side rails",
      positions={"Positions Obtained by Hand Remote": ["Hi-Low", "Backrest elevation", "Knee rest elevation", "Trendelenburg / Reverse Trendelenburg"]},
      optional=["Battery backup", "Nurse Control Panel", "Manual CPR", "Central Locking Casters", "Fiber Base Cover", "Four section Polypropylene top", "X-ray Translucent Backrest"],
      dimensions="Overall Approx. Size: 140L x 90W x 55-80H cm",
      motors=4, functions=5),

    p("FC-1015", "Pediatric Fowler Bed", "beds", "Pediatric & Attendant Beds", 14, (370, 400, 565, 552),
      [
          "Superior-quality ABS Plastic head panel and foot panel",
          "Collapsible Aluminum / Nylon side railing with vertical S.S rods",
          "Four section top made up of oval perforated CRCA M.S. sheet",
          "Mounted on 125mm dia. fully-covered noiseless castors (two with brakes)",
          "Four location for IV Rod",
          "Finish: Pre-treated & Epoxy Powder Coated",
      ],
      summary="2-crank pediatric Fowler bed with ABS panels and collapsible side rails",
      positions={"Positions Obtained by Smooth Crank System with foldable handle": ["Backrest elevation", "Knee rest elevation"]},
      optional=["4 Section Mattress", "S.S. Telescopic IV Rod", "Four pieces individual side rails, ABS moulded", "S.S. Head & Foot Panels"],
      dimensions="Overall Approx. Size: 2000L x 900W x 600H mm",
      cranks=2, functions=2),

    p("FC-1012", "Pediatric Bed", "beds", "Pediatric & Attendant Beds", 14, (59, 645, 239, 781),
      [
          "Tubular Head and Foot Bows of unequal height with vertical tube support",
          "Framework made up of M.S. tubes",
          "Top made up of oval perforated CRCA M.S. sheet",
          "Legs fitted with PVC stumps",
          "Four location for IV Rod",
          "Full length drop side rails on both sides",
          "Finish: Pre-treated & Epoxy Powder Coated",
      ],
      summary="Pediatric ward bed with full-length drop side rails on both sides",
      optional=["Plain Mattress", "S.S. Telescopic IV Rod"],
      dimensions="Overall Approx. Size: 1460L x 830W x 600H mm | Bed frame approx. size: 1370L x 760W mm"),

    p("FC-1013", "Attendant Bed", "beds", "Pediatric & Attendant Beds", 15, (86.9, 171.9, 256.1, 242.0),
      [
          "Framework made of rectangular CRCA mild steel tubes",
          "Mounted on protective PVC stumps",
          "H-type legs for greater stability of the bed",
          "Fixed upholstered wooden board top attached to the main frame of bed",
          "Pre-treated and Epoxy Powder Coated",
          "5 Cm Foam Padded top covered with rexine",
      ],
      summary="CRCA tubular attendant bed with 5 cm foam padded rexine top",
      dimensions="Overall Approx. Size: 180L x 60W x 45H cm"),

    p("FC-1014", "Attendant Bed Cum Chair", "beds", "Pediatric & Attendant Beds", 15, (373.5, 151.1, 517.5, 260.9),
      [
          "Framework made of CRCA tubular pipes",
          "Pull-out design to easily transform recliner into bed",
          "Two armrest pivoted with backrest on each side",
          "Legs fitted with protective PVC stumps",
          "Artificial leather fabric upholstery",
          "Pre-treated and epoxy powder coated",
      ],
      summary="Pull-out attendant recliner that converts easily into a bed",
      dimensions="Overall Approx. Size: 190L x 62W x 58H cm"),

    # ==================== BED ACCESSORIES (Pages 15-16) ====================
    p("", "Heavy ABS Head & Foot Panel with Board", "accessories", "Head & Foot Panels", 15, (102.1, 412.3, 250.8, 502.4),
      ["Heavy ABS head and foot panel with laminated board insert for hospital beds"],
      summary="Heavy-duty ABS head & foot panel with board"),
    p("", "ABS Head & Foot Panel", "accessories", "Head & Foot Panels", 15, (390.4, 422.7, 490.7, 502.3),
      ["Moulded ABS head and foot panel for hospital beds"],
      summary="Moulded ABS head & foot panel"),
    p("", "ABS Tuck-Away Railing Made of PP 1 Pcs (Medium)", "accessories", "Side Railings", 15, (66.8, 544.1, 200.4, 626.2),
      ["ABS tuck-away side railing made of PP, 1 piece (Medium)"],
      summary="PP/ABS tuck-away side railing (Medium)"),
    p("", "ABS Tuck-Away Railing Made of PP 1 Pcs (Large)", "accessories", "Side Railings", 15, (260.9, 540.9, 351.2, 629.0),
      ["ABS tuck-away side railing made of PP, 1 piece (Large)"],
      summary="PP/ABS tuck-away side railing (Large)"),
    p("", "SS Head & Foot Panel with Laminated Board", "accessories", "Head & Foot Panels", 15, (424.8, 550.2, 537.7, 631.7),
      ["Stainless steel head and foot panel with laminated board"],
      summary="Stainless steel head & foot panel with laminated board"),
    p("", "SS Side Panel Railings Collapsible Made", "accessories", "Side Railings", 15, (82.2, 675.8, 185.0, 751.4),
      ["Stainless steel collapsible side panel railings"],
      summary="SS collapsible side panel railings"),
    p("", "MS Head & Foot Panel", "accessories", "Head & Foot Panels", 15, (256.1, 676.6, 367.9, 766.1),
      ["Mild steel tubular head and foot panel"],
      summary="Mild steel head & foot panel"),
    p("", "ABS Tuck-Away Railing Made of PP 1 Pcs (Small)", "accessories", "Side Railings", 15, (436.3, 673.8, 527.4, 762.1),
      ["ABS tuck-away side railing made of PP, 1 piece (Small)"],
      summary="PP/ABS tuck-away side railing (Small)"),
    p("", "Aluminium Side Railings Collapsible", "accessories", "Side Railings", 16, (58, 144, 202, 184),
      ["Collapsible aluminium side railings for hospital beds"],
      summary="Collapsible aluminium side railings"),
    p("", "Side Railing Swing Away (SS/MS)", "accessories", "Side Railings", 16, (234, 134, 378, 194),
      ["Swing-away side railing available in Stainless Steel or Mild Steel"],
      summary="Swing-away side railing in SS or MS"),
    p("", "Side Railings Collapsible", "accessories", "Side Railings", 16, (413, 146, 548, 184),
      ["Collapsible side railings for hospital beds"],
      summary="Collapsible side railings"),
    p("", "Single Mattress for Plain Bed", "accessories", "Mattresses & Platforms", 16, (58, 310, 205, 385),
      ["Single-section hospital mattress for plain ward beds"],
      summary="Single-section mattress for plain ward beds"),
    p("", "2 Section Mattress for Semi", "accessories", "Mattresses & Platforms", 16, (236, 299, 376, 396),
      ["Two-section mattress for Semi-Fowler hospital beds"],
      summary="2-section mattress for Semi-Fowler beds"),
    p("", "4 Section Mattress for ICU Beds", "accessories", "Mattresses & Platforms", 16, (400, 301, 560, 393),
      ["Four-section mattress for ICU and Fowler hospital beds"],
      summary="4-section mattress for ICU & Fowler beds"),
    p("", "X-Ray Backrest", "accessories", "Mattresses & Platforms", 16, (65, 479, 197, 555),
      ["X-ray translucent backrest for ICU and Fowler beds"],
      summary="X-ray translucent backrest"),
    p("", "Removable ABS Platform", "accessories", "Mattresses & Platforms", 16, (233, 480, 379, 554),
      ["Removable four-section ABS mattress platform"],
      summary="Removable ABS mattress platform"),
    p("", "I.V. Rod for Hospital Bed", "accessories", "Castors & IV Rods", 16, (445, 462, 517, 566),
      ["Telescopic stainless steel I.V. rod for hospital beds"],
      summary="Telescopic I.V. rod for hospital beds"),
    p("", "Twin Wheel", "accessories", "Castors & IV Rods", 16, (84, 638, 179, 750),
      ["Noiseless twin-wheel hospital bed castor"],
      summary="Twin-wheel hospital bed castor"),
    p("", "Central Locking Wheel", "accessories", "Castors & IV Rods", 16, (255, 642, 357, 745),
      ["Central-locking hospital bed castor wheel"],
      summary="Central-locking hospital bed wheel"),
    p("", "Covered PU Wheel", "accessories", "Castors & IV Rods", 16, (436, 642, 526, 744),
      ["Covered polyurethane (PU) hospital bed castor wheel"],
      summary="Covered PU hospital bed wheel"),

    # ==================== TRANSFER SERIES (Pages 18-19) ====================
    p("PHI-2001P", "Advanced Emergency Transfer Trolley", "transfer", "Emergency & Hydraulic Transfer Trolleys", 18, (96, 129, 277, 282),
      [
          "Height Adjustable facility with Dual Hydraulic pumps with foot pedals on both side of trolley",
          "Dual-side hydraulic foot pedals for Trendelenburg, and Reverse Trendelenburg positioning",
          "Radiolucent Top: Features a removable or sliding 2-section X-ray translucent top with an X-ray cassette holding tray underneath",
          "Gas spring-assisted backrest adjustments",
          "200mm anti-microbial, anti-static castors with central braking system",
          "Smart Anti-Sway Steering for smooth maneuverability",
          "Collapsible side safety rails",
          "76 mm (3\") memory foam mattress with anti-bacterial, waterproof, washable cover",
          "Telescopic IV pole with four-corner mounting provision",
      ],
      summary="Dual hydraulic emergency transfer trolley with 200mm central-braking castors"),

    p("PHI-2001", "Premium Hydraulic Transfer Trolley", "transfer", "Emergency & Hydraulic Transfer Trolleys", 18, (369, 144, 534, 269),
      [
          "Dual-side hydraulic foot pedals for height adjustment, Trendelenburg, and Reverse Trendelenburg positioning",
          "Radiolucent Top: Features a removable or sliding 4-section X-ray translucent top with an X-ray cassette holding tray underneath",
          "Gas spring-assisted backrest and knee-rest adjustments",
          "200mm anti-microbial, anti-static castors with central braking system",
          "Smart Anti-Sway Steering for smooth maneuverability",
          "Collapsible side safety rails",
          "76 mm (3\") memory foam mattress with anti-bacterial, waterproof, washable cover",
          "Telescopic IV pole with four-corner mounting provision",
      ],
      summary="4-section radiolucent hydraulic transfer trolley with anti-sway steering"),

    p("PHI-201", "Luxurious Emergency Stretcher Trolley", "transfer", "Emergency & Hydraulic Transfer Trolleys", 18, (88, 502, 269, 622),
      [
          "Height adjustable by crank mechanism with foldable handle at foot end",
          "Two-section moulded PP Top (X-ray translucent)",
          "Backrest adjustable by crank mechanism, operated by handle at foot end",
          "Trendelenburg / Reverse Trendelenburg positions by crank mechanism",
          "Four heavy duty swivel casters of 125mm dia. two with brakes",
          "Pre-treated and epoxy powder coated",
          "Provided with 2-Section ABS railings, IV rod, Oxygen cylinder cage and storage",
      ],
      summary="Crank-operated emergency stretcher trolley with 2-section PP radiolucent top",
      optional=["2-section mattress"],
      dimensions="Overall Approx. Size: 210L x 65W x 65-95H cm (Height Adjustable)"),

    p("FC-2001", "Emergency Recovery Trolley", "transfer", "Emergency & Hydraulic Transfer Trolleys", 18, (371, 501, 537, 626),
      [
          "Height adjustable by foot-operated hydraulic pump from 65-95cm",
          "Two-section removable X-ray translucent top",
          "Backrest raise adjustable on ratchet",
          "Trendelenburg / Reverse Trendelenburg positions assisted by gas spring",
          "Four heavy duty swivel casters of 125mm dia. two with brakes",
          "Pre-treated and epoxy powder coated",
          "Provided with Safety side railings, IV rod, Oxygen cylinder cage and storage tray for holding x-ray cassettes",
      ],
      summary="Foot-hydraulic recovery trolley with X-ray cassette tray & gas-spring tilt",
      dimensions="Overall Approx. Size: 210L x 65W x 65-95H cm (Height Adjustable)"),

    p("FC-2003", "Stretcher Trolley Deluxe", "transfer", "Stretcher Trolleys & Ambulance Stretchers", 19, (98, 157, 264, 282),
      [
          "CRCA / mild steel tubing framework of trolley",
          "Mounted on 150mm dia. Swivel casters with two brakes",
          "Removable M.S. Stretcher top with S.S. handle",
          "Swing-away type safety side railing",
          "Pre-treated and epoxy powder coated",
          "Also available in all S.S. framework / S.S. Top",
          "Utility Tray in the frame of trolley",
          "Provided with S.S. IV rod and Cylinder cage",
      ],
      summary="Deluxe stretcher trolley with swing-away safety rails, IV rod & cylinder cage",
      dimensions="Overall Approx. Size: 213L x 56W x 81H cm"),

    p("FC-2004", "Stretcher Trolley Standard (MS/SS)", "transfer", "Stretcher Trolleys & Ambulance Stretchers", 19, (343, 152, 549, 291),
      [
          "CRCA / mild steel tubing framework of trolley",
          "Mounted on 150mm dia. Swivel castors with two brakes",
          "Removable Stretcher top with S.S. handle",
          "Pre-treated and epoxy powder coated",
          "Also available in all S.S. framework / S.S. Top",
      ],
      summary="Standard MS/SS stretcher trolley on 150mm swivel castors",
      optional=["IV rod", "Cylinder cage", "Mattress"],
      dimensions="Overall Approx. Size: 213L x 56W x 81H cm"),

    p("FC-2007", "Folding Stretcher (1, 2, 3 & 4 Fold)", "transfer", "Stretcher Trolleys & Ambulance Stretchers", 19, (49, 542, 274, 631),
      [
          "Aluminium folding length wise as well as width wise Fold, provided with bag",
          "Load bearing capacity 159Kgs",
          "Gross wt. 6Kg, Net wt. 5Kg",
      ],
      summary="Lightweight aluminium folding stretcher (159 kg capacity) with carry bag",
      dimensions="Unfolded size: 221L x 53W x 15H cm | Folded size: 110L x 18W x 11H cm"),

    p("FC-2008", "Ambulance Stretcher", "transfer", "Stretcher Trolleys & Ambulance Stretchers", 19, (359, 528, 549, 644),
      [
          "Light weight, strong structure. Utilizes high precision mechanical transmission",
          "Can be automatically folded through the left and right hand control handle",
          "Made of high quality aluminium alloy tubes",
          "Load weight >= 120Kg. Product Weight - 40Kg",
          "Diameter of the castors: 125mm",
          "Used in various hospitals and medical emergency care centers",
      ],
      summary="Aluminium alloy auto-folding ambulance stretcher (120+ kg load capacity)"),

    # ==================== EXAMINATION SERIES (Pages 20-21) ====================
    p("PHI-2000", "Electric Examination Couch", "examination", "Electric Examination Couches", 20, (74, 158, 266, 303),
      [
          "Electrically controlled variable height couch has been designed to meet the ever growing needs of the busy practice",
          "Height 450-850 mm (adjustable)",
          "Backrest electrically adjustable",
      ],
      summary="Electric variable-height examination couch (450–850 mm) with handset control",
      positions={"Features": ["Variable height, backrest", "Electric hand-set control", "Good quality castors", "Comfortable Upholster foam surface"]},
      dimensions="Length: 1830 mm, Width: 600 mm, Height: 450-850 mm"),

    p("PHI-2000P", "Electric Gynae Examination Couch", "examination", "Electric Examination Couches", 20, (386, 128, 552, 315),
      [
          "Electrically controlled variable height couch has been designed to meet the ever growing needs of the busy practice",
          "Height 450-850 mm (adjustable)",
          "Backrest electrically adjustable",
          "Pair Of Lithotomy Rods",
      ],
      summary="Electric gynae examination couch with variable height & lithotomy rods",
      positions={"Features": ["Variable height, backrest", "Electric hand-set control", "Good quality castors", "Comfortable Upholster foam surface"]},
      dimensions="Length: 1830 mm, Width: 600 mm, Height: 450-850 mm"),

    p("FC-2005", "Examination Couch", "examination", "Manual Examination Couches & Tables", 20, (52, 494, 283, 668),
      [
          "Completely made of heavy CRCA / mild steel sheet",
          "Adjustable backrest by gas spring system",
          "Two-section foam padded, upholstered top",
          "Three drawers and three cabinets",
          "Tray for B.P apparatus",
          "Pre-treated and epoxy powder coated",
          "Provided with single footstep stool",
      ],
      summary="Examination couch with 3 drawers, 3 cabinets, BP tray & footstep stool",
      dimensions="Overall Approx. Size: 187L x 51W x 81H cm"),

    p("FC-2006", "Gynae Examination Couch", "examination", "Manual Examination Couches & Tables", 20, (332, 524, 564, 673),
      [
          "Completely made of heavy CRCA / mild steel sheet",
          "Single-section upholstered top with U cut",
          "Pair of lithotomy rods with adjustable straps",
          "Three drawers and three cabinets",
          "Tray for B.P apparatus",
          "Pre-treated and epoxy powder coated",
          "Provided with single footstep stool",
      ],
      summary="Gynae examination couch with U-cut top, lithotomy rods, 3 drawers & 3 cabinets",
      dimensions="Overall Approx. Size: 187L x 51W x 81H cm"),

    p("FC-5001", "Examination Table – Two Section", "examination", "Manual Examination Couches & Tables", 21, (73, 114, 287, 279),
      [
          "Framework of rectangular CRCA / mild steel tubes",
          "Backrest adjustable on ratchet mechanism",
          "Mounted on protective PVC stumps",
          "Two-section cushioned top with 75mm Foam Mattress with rexine cover",
          "Pre-treated and epoxy powder coated",
          "Also available in M.S. / S.S. top option",
      ],
      summary="Two-section examination table with ratchet backrest and 75mm cushioned top",
      dimensions="Overall Approx. Size: 180L x 60W x 60H cm"),

    p("FC-5002", "Gynae Examination Table", "examination", "Manual Examination Couches & Tables", 21, (354, 355, 551, 511),
      [
          "Framework made of Rectangular CRC tubes",
          "Backrest adjustable on ratchet mechanism",
          "Legs fitted with PVC Stumps",
          "Provided with a pair of lithotomic poles with adjustable straps",
          "5cm foam cushioned top covered with rexine with perineal cut",
          "Pre-treated and epoxy powder coated",
      ],
      summary="Gynae examination table with perineal cut, lithotomy poles & ratchet backrest",
      dimensions="Overall Approx. Size: 180L x 60W x 60H cm"),

    p("FC-5003", "Examination Table Plain", "examination", "Manual Examination Couches & Tables", 21, (61, 626, 275, 760),
      [
          "Framework of rectangular CRCA / mild steel tubes",
          "Mounted on protective PVC stumps",
          "Powder coated CRCA sheet top",
          "Pre-treated and epoxy powder coated",
          "Also available in SS Top",
      ],
      summary="Plain CRCA examination table on protective PVC stumps",
      optional=["Cushioned with 75mm Foam Mattress with rexine cover"],
      dimensions="Overall Approx. Size: 180L x 60W x 60H cm"),

    # ==================== GYNAE & OBSTETRIC SERIES (Page 22) ====================
    p("PHI-901", "Labour Delivery Room Bed – Electric", "gynae", "Labour Delivery Room Beds", 22, (74, 132, 222, 235),
      [
          "Tubular Framework mounted on 125mm dia diagonally locking castors (with two brakes)",
          "Three section top made up of Bakelite Sheet covered with 3 section mattress",
          "Provided with ABS panel and ABS railing",
          "Trendelenburg / Reverse Trendelenburg positions, height adjustment, Back section adjustment through electric actuator system",
          "Leg end section can slide under the main section",
          "Provided with a pair of Upholstery Lithotomy positions",
          "S.S. Telescopic IV Rod, Detachable S.S. Tray",
      ],
      summary="Electric LDR bed with sliding leg section, ABS panels & lithotomy supports",
      optional=["Battery backup", "Central locking wheels"],
      dimensions="Overall size: 1880L x 660W x 600-800H mm"),

    p("PHI-902", "Labour Delivery Room Bed – Hydraulic", "gynae", "Labour Delivery Room Beds", 22, (344, 124, 516, 241),
      [
          "Tubular framework mounted on 125 mm dia diagonally locking casters (two with brakes)",
          "Three section top made up of S.S.",
          "Trendelenburg / Reverse Trendelenburg positions adjustment through gas spring",
          "Provided with ABS panel and ABS railing",
          "Height adjustment through hydraulic pump",
          "Back section adjustment on ratchet mechanism",
          "Leg end section can slide under the main section",
          "Provided with a pair of Upholstery Lithotomy positions",
          "S.S. Telescopic IV Rod, Detachable S.S. Tray",
      ],
      summary="Hydraulic LDR bed with SS 3-section top, sliding leg section & gas-spring tilt",
      dimensions="Overall Size: 1880L x 660W x 600-800H mm"),

    p("FC-9003", "Telescopic Labour Table", "gynae", "Obstetric & Delivery Tables", 22, (61, 398, 239, 529),
      [
          "Tubular CRCA / M.S. powder coated framework mounted on PVC stumps",
          "Three section heavy S.S. top",
          "Backrest section adjustable on ratchet",
          "Leg-end section can slide under the middle section of the table",
          "Trendelenburg position obtained by gas spring mechanism from back end",
          "S.S. safety railing provided on 3 sides",
          "Provided with pair of height adjustable foam padded knee crutches",
          "Supplied with waste collecting S.S. basin",
          "Also available in full SS",
      ],
      summary="Telescopic 3-section SS labour table with gas-spring Trendelenburg tilt",
      dimensions="Overall Approx. Size: 180L x 68W x 75H cm"),

    p("FC-9008", "Obstetric Labour Table (Hydraulic)", "gynae", "Obstetric & Delivery Tables", 22, (346, 407, 519, 533),
      [
          "Movement Controlled by Single Action hydraulic pump to achieve smooth and efficient operation without any jerks",
          "Table is mounted on 125mm castor wheels with brake",
          "Table top in three sections. Backrest adjustable S.S. top on ratchet",
          "Middle section with U cut & leg section can slide completely under main frame",
          "The whole top can be tilted to trendelenburg position with the help of Lever Handle",
          "Pre treated and epoxy powder coated",
      ],
      summary="Single-action hydraulic obstetric labour table with U-cut middle section",
      accessories=["Lithotomy rod", "Hand grip", "Railing on head and sides", "Stainless Steel bowl", "Mattress in three part"],
      dimensions="Overall Size: 1870L x 680W x 760 to 900 mm"),

    p("FC-9009", "Delivery Table (3-Section)", "gynae", "Obstetric & Delivery Tables", 22, (86, 688, 225, 803),
      [
          "Made in 3 sections independently adjustable on ratchet mechanism",
          "Adjustable back rest and leg section with mechanism to varying positions capable of tilting for obstetric and gynecological use",
          "Framework made up of powder coated rectangular CRCA tube with upholstered top",
          "Supplied completely with S.S. bowl and two standard padded leg holders",
          "Knockdown construction",
      ],
      summary="3-section knockdown delivery table with independent ratchet adjustments",
      dimensions="Size of assembled table: approx. 1800L x 550W x 800H mm"),

    # ==================== CHAIR SERIES (Pages 23-24) ====================
    p("PHI-301", "Blood Donor / Transfusion Chair", "chairs", "Treatment & Care Chairs", 23, (91, 145, 242, 281),
      [
          "Blood sampling chair with fixed height",
          "Comfortable upholstery with good density",
          "Steel quality / epoxy paint",
          "Adjusting back rest on ratchet mechanism",
          "Adjusting leg rest via a self-locking ratchet mechanism",
          "Every position adjustable by serrated blocks system",
          "Load capacity: 125kg",
          "Also available in full SS/MS framework",
      ],
      summary="Fixed-height blood donor & transfusion chair with ratchet back and leg rest",
      dimensions="Height: 670 mm, Width: 600 mm"),

    p("PHI-302", "Electric Dialysis / Multi-Treatment Chair", "chairs", "Treatment & Care Chairs", 23, (388, 302, 543, 456),
      [
          "The back, leg and height sections can be adjusted by electric remote mechanism",
          "The armrests automatically move with the chair during back adjustment",
          "The armrests are quickly adjustable in height, tilt and direction and easily locked in place",
          "Maximum load - 250 kg | Product weight - 80 kg",
          "Upholstery thickness - 100mm comfort upholstery, IV rod",
      ],
      summary="Electric dialysis & multi-treatment chair (250 kg load) with remote control",
      optional=["Trendelenburg / Reverse Trendelenburg", "Central locking castors", "Battery backup", "Nurse call system", "Adjustable SS tray"],
      dimensions="Overall Size: Width 600 mm, Height 500-850 mm with castors, Length 1880 mm (back 800 mm, seat 470 mm, leg 550 mm)"),

    p("PHI-302P", "Hydraulic Dialysis / Multi-Treatment Chair", "chairs", "Treatment & Care Chairs", 23, (84.0, 495.8, 237.2, 635.8),
      [
          "Backrest, knee-rest and height can be adjusted for enhanced patient comfort and positioning",
          "Backrest and Knee-rest elevation is operated by gas spring mechanism",
          "Armrests are adjustable and can be easily positioned as required",
          "Height: 500-850 mm, adjustable by hydraulic foot pump",
          "Maximum load - 250 kg | Product weight - 80 kg",
          "Upholstery thickness - 100mm comfort upholstery, IV rod",
      ],
      summary="Hydraulic foot-pump dialysis chair (250 kg load) with gas-spring backrest",
      optional=["Central locking castors", "Adjustable Cardiac Table"],
      dimensions="Overall Size: 1880L x 600W mm | Height: 500-850 mm (back 800 mm, seat 470 mm, leg 550 mm)"),

    p("PHI-303C", "Kangaroo Mother Care (KMC) Chair", "chairs", "Treatment & Care Chairs", 23, (355.1, 639.2, 561.0, 798.3),
      [
          "KMC Chair's structure is made from stainless steel round tube",
          "Three inch first grade foam cushion on back, seat and foot end covered with soft skin friendly foam leather",
          "Wide laminated armrests removable and interchangeable, anti-skid pads at all four legs",
          "Padded foot rest and removable cushioned head rest",
          "Weight capacity of chair 175 kg | Weight capacity of armrest 15 kg",
          "Can be converted in bed position",
          "Back and leg section adjustable on ratchet mechanism",
      ],
      summary="Stainless steel KMC chair (175 kg load) convertible to bed position",
      dimensions="Overall Size: 24\" x 72\", Height 18\""),

    p("PHI-304", "Foldable Wheel Chair", "chairs", "Wheelchairs & Waiting Chairs", 24, (85, 165, 204, 356),
      [],
      summary="Foldable hospital wheelchair (PHI-304)"),
    p("PHI-305", "Fixed Wheel Chair", "chairs", "Wheelchairs & Waiting Chairs", 24, (349, 180, 542, 377),
      [],
      summary="Fixed hospital wheelchair (PHI-305)"),
    p("PHI-306", "3-Seater Waiting Chairs", "chairs", "Wheelchairs & Waiting Chairs", 24, (57, 447, 324, 582),
      [],
      summary="3-seater hospital waiting chair with cushioned seats (PHI-306)"),
    p("PHI-306C", "SS 3-Seater Waiting Chair", "chairs", "Wheelchairs & Waiting Chairs", 24, (230, 623, 547, 798),
      [],
      summary="Stainless steel 3-seater hospital waiting chair (PHI-306C)"),

    # ==================== OT & ICU SERIES (Pages 25-29) ====================
    p("PHI-401", "Hydraulic Surgical OT Table", "ot", "OT Tables", 25, (95, 167, 228, 311),
      [
          "Hydraulic surgical operating table have Centric Pillars, Stainless Fitting, Detachable head and leg, four sectional",
          "Base and cover made of high grade SS",
          "Mechanism provides smooth, step less articulation of the table top for precise patient positioning",
          "Press paddle given for height adjustment",
          "Suitable for surgeries like general, urology, gynaecology",
          "Floor Locking System: Manual",
      ],
      summary="Centric-pillar hydraulic surgical OT table with SS base and 4-section top",
      accessories=["Anesthetic Screen", "Shoulder Support with pad", "Arms board with pad", "Lateral support with pad", "Knee crutches", "Water proof rubber mattress"],
      optional=["Split Leg"],
      dimensions="Tabletop: 1910L x 522W mm | Height: 750–1000 mm | Trendelenburg (Rev.): 25° | Lateral Tilt: ±20° | Back: ±60° | Head: ±60° | Leg: 0°–90°"),

    p("PHI-402", "C-Arm Compatible Hydraulic Operating Table", "ot", "OT Tables", 25, (375, 381, 553, 526),
      [
          "C-Arm Compatible hydraulic operating table is fully manually operated table having Eccentric Pillars, Stainless Fitting, Detachable head, leg and pelvic section, Four sectional radio-translucent top",
          "Base and cover made of SS, mechanism provides smooth, step less articulation of the table top for precise patient positioning",
          "Press paddle given for height adjustment",
          "Suitable for all kind of surgeries like general, vascular, cardiac, neurology, urology, gynaecology and laparoscopy",
          "Floor Locking System: Manual",
      ],
      summary="Eccentric-pillar C-Arm compatible hydraulic OT table with radio-translucent top",
      accessories=["Anaesthetic Screen", "Shoulder Support with pad", "Arms board with pad", "Lateral support with pad", "Knee crutches", "Water proof rubber mattress"],
      optional=["Split Leg"],
      dimensions="Tabletop: 1910L x 522W mm | Height: 750–1000 mm | Trendelenburg (Rev.): 25° | Lateral Tilt: ±20° | Back: ±60° | Head: ±60° | Leg: 0°–90°"),

    p("PHI-403", "Top Slide C-Arm Compatible Full Electric OT Table", "ot", "OT Tables", 25, (68, 614, 228, 748),
      [
          "Top slide C-Arm compatible full electric OT table base and column are made of high quality medical SS",
          "It has non-reflecting surface, is antibacterial and easy to clean",
          "Positions obtained by remote control - Top sliding 5 inch back/forward, height adjustment, lateral tilts, Trendelenburg, flex-reflex, chair position and longitudinal sliding top",
          "Suitable for all kind of surgeries like general, vascular, cardiac, neurology, urology, gynaecology, plastic and laparoscopy",
          "Floor Locking System: Manual",
      ],
      summary="Full electric C-Arm compatible OT table with longitudinal top slide",
      accessories=["Anaesthetic Screen", "Shoulder Support with pad", "Arms board with pad", "Lateral support with pad", "Knee crutches", "Water proof rubber mattress"],
      dimensions="Tabletop: 1910L x 522W mm | Height: 750–1000 mm | Top Slide: 8\" Reverse & 8\" Forward | Trendelenburg (Rev.): 25° | Lateral Tilt: ±20° | Back: ±60° | Head: ±60° | Leg: 0°–90°"),

    p("PHI-404", "Electric Gynae OT Table", "ot", "OT Tables", 26, (63, 172, 239, 289),
      [
          "Suitable for all kinds of gynecological operations",
          "The cover for base and column is made of high grade SS, is anti-rust and easy to clean",
          "Positions obtained by remote control - Lateral tilts, Trendelenburg, flex-reflex, chair position and longitudinal position",
          "Suitable for all kind of surgeries like general, vascular, cardiac, neurology, urology, gynaecology, proctology, laparoscopy and others",
      ],
      summary="Electric gynae OT table with SS column cover and remote positioning",
      accessories=["Birth handle 2pcs", "Gynae Tray", "Anaesthetic Screen", "Shoulder Support with pad", "Arms board with pad", "Lateral support with pad", "Knee crutches", "Water proof rubber mattress"],
      optional=["Battery backup"],
      dimensions="Tabletop: 1900L x 520W mm | Height: 750–1000 mm | Trendelenburg (Rev.): 25° | Leg Section: 0°–90°"),

    p("PHI-H4", "Examination OT Light (PHI-H4)", "ot", "Examination OT Lights", 26, (78, 439, 182, 594),
      ["12 LED mobile examination light with autofocus and 60,000 Lux output"],
      summary="12 LED, 60,000 Lux autofocus examination OT light",
      tech_data=[
          ["Number of LED", "12"],
          ["Diameter of Dome", "200 mm"],
          ["LUX of light head", "60,000"],
          ["Color Temperature", "4300K – 5000K"],
          ["Input Power", "12 Watt"],
          ["Spot Dia", "100–250 mm"],
          ["LED Life", "More Than 50,000 Hrs"],
          ["Focusing Type", "Autofocus"],
          ["Depth of Field", "100–220 mm"],
          ["Shadow Reduction", "100% Lamp"],
          ["Lamp Housing Type", "Corrosion Resistive"],
          ["Dome Body", "Aluminium"],
          ["Degree & dia. of lens", "3 degree and 35 mm"],
      ]),

    p("PHI-C18", "Examination OT Light (PHI-C18)", "ot", "Examination OT Lights", 26, (265, 442, 365, 585),
      ["18 LED examination light with autofocus and 80,000 Lux output"],
      summary="18 LED, 80,000 Lux autofocus examination OT light",
      tech_data=[
          ["Number of LED", "18"],
          ["Diameter of Dome", "200 mm"],
          ["LUX of light head", "80,000"],
          ["Color Temperature", "4300K – 5000K"],
          ["Input Power", "12 Watt"],
          ["Spot Dia", "100–250 mm"],
          ["LED Life", "More Than 50,000 Hrs"],
          ["Focusing Type", "Autofocus"],
          ["Depth of Field", "100–220 mm"],
          ["Shadow Reduction", "100%"],
          ["Lamp Housing Type", "Corrosion Resistive"],
          ["Dome Body", "Aluminium"],
          ["Degree & dia. of lens", "3 degree and 35 mm"],
      ]),

    p("PHI-7", "Examination OT Light (PHI-7)", "ot", "Examination OT Lights", 26, (462, 443, 521, 590),
      ["7 LED mobile examination light with 25,000 Lux output and 10–100 digital intensity control"],
      summary="7 LED, 25,000 Lux examination light with digital intensity control",
      tech_data=[
          ["Number of LED", "7"],
          ["Intensity", "25,000 Lux"],
          ["Spot Dia", "100–150 mm"],
          ["Diameter of Light", "200 mm"],
          ["Color Temperature", "4350K"],
          ["Input Power", "12 Watt"],
          ["Depth Illumination", "10–15 cm"],
          ["Color Rendering Index", "95 Ra"],
          ["Focusing Type", "Fix"],
          ["LED Life", "More Than 50,000 Hrs"],
          ["Intensity Control", "10–100 Digital"],
          ["Power Supply", "220V / 50Hz AC"],
          ["Power", "9 Watt"],
      ]),

    p("", "Iris Series OT Lights", "ot", "Surgical OT Lights", 27, (47, 138, 240, 272),
      ["Ceiling-mounted surgical LED OT light with 160,000 Lux intensity and 5 memory function remote control"],
      summary="18 LED, 160,000 Lux surgical OT light (700 mm dome)",
      tech_data=[
          ["Number of LED", "18"],
          ["Intensity", "160,000 Lux"],
          ["Diameter of Light", "700 mm"],
          ["Spot Diameter", "100–150 mm"],
          ["Depth Lumination", "10–15 cm"],
          ["Colour Temp.", "3800–5200K"],
          ["Colour Rendering Index", "91 Ra"],
          ["Focussing", "Fixed"],
          ["LED Average Life", "> 50,000 Hrs."],
          ["Intensity Control", "10–100 Digital"],
          ["Power Supply", "220V / 50Hz AC"],
          ["Power", "36 Watt"],
          ["Special Function Control", "5 Memory Function with Remote Control"],
      ]),

    p("", "Cygnus Series OT Lights", "ot", "Surgical OT Lights", 27, (359, 301, 553, 445),
      ["Ceiling-mounted surgical LED OT light with 48 LEDs, 160,000 Lux intensity, and adjustable focusing"],
      summary="48 LED, 160,000 Lux surgical OT light (95 Ra, adjustable focus)",
      tech_data=[
          ["Number of LED", "48"],
          ["Intensity", "160,000 Lux"],
          ["Diameter of Light", "500 mm"],
          ["Spot Diameter", "100–150 mm"],
          ["Depth Lumination", "10–15 cm"],
          ["Colour Temp.", "3800–5200K"],
          ["Colour Rendering Index", "95 Ra"],
          ["Focussing", "Adjustable"],
          ["LED Average Life", "> 50,000 Hrs."],
          ["Intensity Control", "10–100 Digital"],
          ["Power Supply", "220V / 50Hz"],
          ["Power", "48 Watt"],
          ["Special Function Control", "5 Memory Function with Remote Control"],
      ]),

    p("", "Vela Series OT Lights", "ot", "Surgical OT Lights", 27, (47, 496, 242, 601),
      ["High-intensity 90 LED surgical OT light delivering 200,000 Lux with 5 memory function remote control"],
      summary="90 LED, 200,000 Lux surgical OT light (595 mm dome)",
      tech_data=[
          ["Number of LED", "90"],
          ["Intensity", "200,000 Lux"],
          ["Diameter of Light", "595 mm"],
          ["Spot Diameter", "100–150 mm"],
          ["Depth Lumination", "10–15 cm"],
          ["Colour Temp.", "3800–5200K"],
          ["Colour Rendering Index", "91 Ra"],
          ["Focussing", "Manual"],
          ["LED Average Life", "> 50,000 Hrs."],
          ["Intensity Control", "10–100 Digital"],
          ["Power Supply", "220V / 50Hz AC"],
          ["Power", "150 Watt"],
          ["Special Function Control", "5 Memory Function with Remote Control"],
      ]),

    p("", "Ivy Series OT Lights", "ot", "Surgical OT Lights", 27, (355, 652, 558, 774),
      ["60 LED surgical OT light delivering 160,000 Lux with manual focusing and remote control"],
      summary="60 LED, 160,000 Lux surgical OT light (630 mm dome)",
      tech_data=[
          ["Number of LED", "60"],
          ["Intensity", "160,000 Lux"],
          ["Diameter of Light", "630 mm"],
          ["Spot Diameter", "100–150 mm"],
          ["Depth Lumination", "10–15 cm"],
          ["Colour Temp.", "3800–5200K"],
          ["Colour Rendering Index", "91 Ra"],
          ["Focussing", "Manual"],
          ["LED Average Life", "> 50,000 Hrs."],
          ["Intensity Control", "10–100 Digital"],
          ["Power Supply", "220V / 50Hz AC"],
          ["Power", "65 Watt"],
          ["Special Function Control", "5 Memory Function with Remote Control"],
      ]),

    p("FC-9006", "Laparoscopic / Monitor Trolley", "ot", "OT & ICU Trolleys & Scrub Sink", 28, (425, 124, 506, 268),
      [
          "Four CRCA / mild steel shelves with stainless steel railing",
          "One drawer at bottom with lock and key",
          "Provided with Oxygen Cylinder Cage, IV rod",
          "Switch & socket panel for medical equipment",
          "Trolley mounted on 100mm dia. Swivel casters, two with brakes",
          "Pre-treated and Epoxy Powder Coated",
          "Also available in All S.S. framework",
      ],
      summary="4-shelf laparoscopic & monitor trolley with lockable drawer and power panel"),

    p("FC-9007", "Crash Cart", "ot", "OT & ICU Trolleys & Scrub Sink", 28, (103, 295, 186, 440),
      [
          "Framework made up of S.S. tubes",
          "Two light weight polystyrene boxes each with three drawers",
          "Upper drawer with medicine container of different sizes",
          "Provision to hold oxygen cylinder made up of M.S.",
          "Six number color hand out small bins at eye level",
          "Total three S.S. shelves with railings to carry medical equipment",
          "Provided with S.S. IV Rod, corner buffers",
          "The cart mounted on 125mm dia castors 2 with brakes",
          "Also available in MS/SS framework",
      ],
      summary="SS emergency crash cart with 6 drawers, 6 eye-level bins & 3 shelves",
      dimensions="Overall Approx. Size: 960L x 500W x 1545H mm"),

    p("PHI-508", "Emergency Medicine Trolley", "ot", "OT & ICU Trolleys & Scrub Sink", 28, (429, 473, 521, 599),
      [
          "Mild steel framework with five drawers for medicine",
          "Upper drawer with medicine container of different sizes",
          "Provision to hold oxygen cylinder made up of M.S.",
          "S.S. shelves with railings to carry medical equipment",
          "Provided with S.S. IV Rod, corner buffers",
          "The cart mounted on 125mm diameter castors 2 with brakes",
          "Also available in Complete S.S.",
      ],
      summary="5-drawer emergency medicine trolley with oxygen cylinder holder & IV rod",
      dimensions="Overall Approx. Size: 750L x 500W x 810H mm"),

    p("PHI-509", "ABS Medicine Trolley", "ot", "OT & ICU Trolleys & Scrub Sink", 28, (92, 644, 197, 782),
      [
          "ABS framework with five drawers for medicine",
          "Provision to hold oxygen cylinder made up of M.S.",
          "S.S. shelves with railings to carry medical equipment",
          "Provided with S.S. IV Rod, corner buffers",
          "Mounted on 125mm dia. castors 2 with brakes",
      ],
      summary="ABS 5-drawer medicine trolley with SS shelves and 125mm castors",
      dimensions="Overall Approx. Size: 750 x 520 x 960 mm"),

    p("FC-9004", "O.T. Mayo's Instrument Trolley with S.S. Tray", "ot", "OT & ICU Trolleys & Scrub Sink", 29, (307, 136, 529, 309),
      [
          "Rectangular CRC tubes mounted on 50 mm dia. Castors",
          "Height adjustable by Knob",
          "S.S. tray of approx. size 600mm x 400mm",
          "Pre-treated and Epoxy Powder Coated",
          "Also available in S.S. framework",
      ],
      summary="Knob-adjustable Mayo's instrument trolley with 600x400 mm SS tray",
      dimensions="S.S. tray approx. size: 600mm x 400mm"),

    p("FC-9005", "O.T. Mechanical Mayo's Instrument Trolley", "ot", "OT & ICU Trolleys & Scrub Sink", 29, (94, 376, 242, 539),
      [
          "Full SS tubular framework mounted on 50 mm dia. casters",
          "Height adjustable by gear handles from both sides",
          "S.S. tray of approx. size 900mm x 500mm",
          "Pre-treated and Epoxy Powder Coated",
          "Also available in M.S. framework",
      ],
      summary="Gear-adjustable full SS Mayo's trolley with 900x500 mm SS tray",
      dimensions="S.S. tray approx. size: 900mm x 500mm"),

    p("PHI-510", "Automatic Scrub Sink", "ot", "OT & ICU Trolleys & Scrub Sink", 29, (351, 612, 514, 781),
      [
          "Scrub Sink is constructed in S.S 304 - 18 SWG with Matt finishing of surface with easy to clean surface",
          "Surgical scrub sinks feature adjustable water temperature, all stainless steel construction & automatic timer control sensor. Comes with foot operated valve",
          "Adjustable thermostatic controlled pressure regulating mixing valve, one per station (APTCR)",
          "Check stop strainers for ease of maintenance",
          "Automatic water timer controller sensor (As per the customer requirement)",
          "High mount swivel gooseneck spout foot pedal soap dispenser pump (Available only on customer demand)",
          "Easy Installation",
          "Available in manual, semi automatic, fully automatic and automatic with hot and cool water arrangement",
      ],
      summary="SS 304 surgical scrub sink with sensor timer, thermostatic mixing valve & foot valve"),

    # ==================== WARD EQUIPMENT SERIES (Pages 30-34) ====================
    p("FC-3001", "Bedside Locker – Standard", "ward", "Bedside Lockers & Cabinets", 30, (112, 133, 188, 240),
      [
          "Machine pressed sheet box with door of heavy gauge",
          "Assembled to CRC tubular legs of 2.5cms dia.",
          "Stainless steel polished top",
          "Mounted on protective PVC Stumps",
          "Pre-treated and epoxy powder coated",
      ],
      summary="Standard CRCA bedside locker with SS polished top",
      dimensions="Overall Approx. Size: 40L x 40W x 80H cm"),

    p("FC-3002", "Bedside Locker – Deluxe", "ward", "Bedside Lockers & Cabinets", 30, (392, 130, 464, 245),
      [
          "Complete locker box made of machine pressed CRCA sheet",
          "Closed from three sides and a suitable drawer for extra storage",
          "Stainless steel polished top",
          "Mounted on PVC Stumps / on 5 cms dia. casters for easy movement",
          "Pre-treated and epoxy powder coated",
      ],
      summary="Deluxe CRCA bedside locker with drawer and SS polished top",
      dimensions="Overall Approx. Size: 40L x 40W x 80H cm"),

    p("FC-3002P", "Bedside Locker – Deluxe ABS", "ward", "Bedside Lockers & Cabinets", 30, (117, 357, 201, 473),
      [
          "Complete locker box made of strong ABS plastic",
          "Smooth premium-finish ABS Top",
          "Provided with one storage cabinet and single drawer under the top and space for keeping utilities",
          "Mounted on 5 cms dia. castors for easy movement",
          "Smooth edges and ergonomic handles",
      ],
      summary="Moulded ABS bedside locker with cabinet, drawer & 5cm castors",
      dimensions="Overall Approx. Size: 45L x 45W x 75H cm"),

    p("FC-3003", "Bedside Cabinet – ABS", "ward", "Bedside Lockers & Cabinets", 30, (403, 365, 477, 470),
      [
          "Complete locker box made of strong ABS plastic",
          "Smooth premium-finish ABS Top",
          "Provided with one storage cabinet and single drawer under the top and space for keeping utilities",
          "Mounted on 5 cms dia. castors for easy movement",
          "Smooth edges and ergonomic handles",
      ],
      summary="ABS bedside cabinet with single drawer, cabinet & ergonomic handles",
      dimensions="Overall Approx. Size: 45L x 45W x 75H cm"),

    p("FC-3004", "Dressing Trolley", "ward", "Ward & Linen Trolleys", 30, (100, 597, 237, 704),
      [
          "Stainless Steel tubular pipe framework",
          "Two stainless steel shelves with railing on all four sides",
          "Provision for one S.S. basin and one S.S. bucket",
          "Trolley mounted on 100mm noiseless casters, two with brakes",
          "Also available in M.S. framework",
      ],
      summary="SS dressing trolley with 2 shelves, basin & bucket provision",
      dimensions="Size options available: 60L x 45W x 80H cm, 75L x 45W x 80H cm"),

    p("FC-3005", "Instrument Trolley", "ward", "Ward & Linen Trolleys", 30, (368, 598, 486, 702),
      [
          "Stainless Steel tubular pipe framework",
          "Two Stainless Steel shelves with three side railings on both shelves",
          "Mounted on 100mm swiveling castors",
          "Also available in epoxy coated mild steel framework",
      ],
      summary="SS instrument trolley with two 3-side railed shelves on 100mm castors",
      dimensions="Size options available: 60L x 45W x 80H cm, 75L x 45W x 80H cm"),

    p("FC-3006", "Medicine Trolley (4 Drawers)", "ward", "Ward & Linen Trolleys", 31, (117, 134, 214, 238),
      [
          "Mild Steel / CRCA rectangular tubular pipe framework",
          "Two stainless steel shelves with three side railing on top shelf",
          "Two M.S. drawers under each shelf",
          "Mounted on 100mm swiveling castors",
          "Pre-treated and epoxy powder coated",
      ],
      summary="4-drawer medicine trolley with two SS shelves on 100mm castors",
      dimensions="Overall Approx. Size: 75L x 45W x 80H cm"),

    p("FC-3013P", "ECG Trolley", "ward", "Ward & Linen Trolleys", 31, (402, 131, 465, 243),
      [
          "Framework of CRCA / mild steel tubes",
          "Mounted on 75mm noiseless swiveling casters, two with brakes",
          "Top stainless steel shelf & 2 MS Shelves",
          "Provided with SS I.V. rod",
          "Push SS Handle at one end",
          "Pre-treated and epoxy powder coated",
      ],
      summary="3-shelf ECG trolley with SS top shelf, push handle & IV rod",
      dimensions="Overall Approx. Size: 61L x 46W x 89H cm"),

    p("FC-3013", "Utility Trolley Two Shelves", "ward", "Ward & Linen Trolleys", 31, (116, 360, 178, 470),
      [
          "Framework of CRCA / mild steel tubes",
          "Mounted on 75mm noiseless swiveling casters, two with brakes",
          "Two stainless steel shelves with railing on three sides",
          "One M.S. drawer below the top shelf",
          "Provision for I.V. rod",
          "Pre-treated and epoxy powder coated",
      ],
      summary="Two-shelf SS utility trolley with drawer & IV rod provision",
      dimensions="Overall Approx. Size: 60L x 45W x 80H cm"),

    p("FC-3018", "Linen Change Trolley", "ward", "Ward & Linen Trolleys", 31, (359, 362, 508, 469),
      [
          "CRCA / Mild Steel tubular framework",
          "Mounted on four 100mm noiseless casters, two with brakes",
          "Three powder coated M.S. shelves",
          "Provided with superior-quality Canvas bag",
          "Pre-treated and Epoxy Powder Coated",
          "Also available in full SS framework",
      ],
      summary="3-shelf linen change trolley with canvas bag on 100mm castors"),

    p("FC-3016", "Soiled Linen Trolley (Canvas Bag)", "ward", "Ward & Linen Trolleys", 31, (111, 580, 188, 701),
      [
          "CRCA / Mild Steel tubular framework",
          "Mounted on four 100mm noiseless casters, two with brakes",
          "Provided with superior-quality Canvas bag",
          "Pre-treated and Epoxy Powder Coated",
          "Also available in full SS framework",
      ],
      summary="Mobile soiled linen trolley with removable canvas bag"),

    p("FC-3017", "Soiled Linen Trolley (Plastic Bucket)", "ward", "Ward & Linen Trolleys", 31, (373, 580, 486, 698),
      [
          "CRCA / Mild Steel tubular framework",
          "Mounted on four 100mm noiseless casters, two with brakes",
          "Provided with superior-quality Plastic bucket with lid",
          "Pre-treated and Epoxy Powder Coated",
          "Also available in full SS framework",
      ],
      summary="Mobile soiled linen trolley with lidded plastic bucket"),

    p("FC-3011GS", "Cardiac Table (Gas Spring Adjustable)", "ward", "Cardiac Tables", 32, (130, 119, 200, 227),
      [
          "Framework of rectangular CRC / mild steel tubes",
          "Mounted on 50mm swiveling noiseless casters",
          "Fixed with ABS Plastic Top",
          "Height adjustable by gas spring mechanism",
          "Pre-treated and epoxy powder coated",
          "Also available in wooden laminated top",
      ],
      summary="Gas-spring height-adjustable overbed cardiac table with ABS top"),

    p("FC-3011", "Cardiac Table (Gear Handle Adjustable)", "ward", "Cardiac Tables", 32, (383, 136, 509, 231),
      [
          "Framework of rectangular CRC / mild steel tubes",
          "Mounted on 50mm swiveling noiseless casters",
          "Fixed with ABS Plastic Top",
          "Height adjustable by gear mechanism",
          "Pre-treated and epoxy powder coated",
          "Also available in wooden laminated top",
      ],
      summary="Gear-handle height-adjustable overbed cardiac table with ABS top"),

    p("FC-3010", "Cardiac Table (By Knob Adjustable)", "ward", "Cardiac Tables", 32, (100, 380, 199, 477),
      [
          "Framework of rectangular CRC / mild steel tubes",
          "Mounted on 50mm noiseless swiveling casters",
          "Fixed with ABS Plastic top",
          "Height adjustable by Bakelite knob",
          "Pre-treated and epoxy powder coated",
          "Also available with Wooden Laminated top",
      ],
      summary="Bakelite-knob adjustable overbed cardiac table with ABS top"),

    p("FC-3012", "Cardiac Table (Fixed)", "ward", "Cardiac Tables", 32, (388, 371, 482, 478),
      [
          "Framework of rectangular CRC / mild steel tubes",
          "Mounted on 50mm swiveling noiseless casters",
          "Fixed with ABS Plastic top",
          "Pre-treated and epoxy powder coated",
          "Also available in SS framework",
          "Also available with Wooden laminated top",
      ],
      summary="Fixed-height overbed cardiac table with ABS plastic top"),

    p("FC-3009", "Wash Basin Stand (Single/Double)", "ward", "Screens, Stands, Stools & Footsteps", 32, (108, 610, 230, 701),
      [
          "Stainless steel tubular pipe construction",
          "Mounted on heavy polypropylene base with 5cm castors",
          "One / Two S.S. basin of 35 cm dia. each",
          "Also available in epoxy coated mild steel framework",
      ],
      summary="SS wash basin stand (single or double 35 cm basin) on 5cm castors"),

    p("FC-3007", "I.V. Stand – M.S./S.S.", "ward", "Screens, Stands, Stools & Footsteps", 32, (370, 612, 508, 703),
      [
          "M.S. / Stainless Steel tubular pipe",
          "Double hook S.S. adjustable IV rod with a Bakelite knob",
          "Five-legged heavy polypropylene base / S.S. base mounted on 5cm castors",
          "Also available in epoxy coated mild steel framework",
      ],
      summary="Adjustable double-hook IV stand with 5-legged castor base"),

    p("FC-3008", "Cylinder Trolley", "ward", "Screens, Stands, Stools & Footsteps", 33, (129, 127, 182, 230),
      [
          "CRCA / Mild Steel tubular framework",
          "Mounted on two 100mm castors",
          "M.S. Sheet base plate",
          "Pre-treated and Epoxy Powder Coated",
          "Also available in full SS framework",
      ],
      summary="Oxygen cylinder trolley on two 100mm castors"),

    p("FC-5004", "Bedside Screen (4 Panels)", "ward", "Screens, Stands, Stools & Footsteps", 33, (393, 130, 475, 228),
      [
          "Framework made of Epoxy Coated CRC Mild Steel tubular pipes",
          "Four panels each span 60cm wide",
          "Mounted on 50mm casters for smooth movement",
          "Supplied with hooks and spring wire for hanging curtains",
      ],
      summary="4-panel mobile ward bedside screen (244W x 168H cm)",
      optional=["Set of 4 curtains"],
      dimensions="Overall Approx. Size: 168H x 244W cm"),

    p("FC-5005", "Bedside Screen (3 Panels)", "ward", "Screens, Stands, Stools & Footsteps", 33, (100, 346, 217, 463),
      [
          "Framework made of Epoxy Coated CRC / Mild Steel tubular pipes",
          "Three panels: Middle panel 120cm wide and side panels 60cm each",
          "Mounted on 50mm swivel casters",
          "Supplied with hooks and spring wire for hanging curtains",
      ],
      summary="3-panel mobile ward bedside screen (244W x 168H cm)",
      optional=["Set of 3 curtains"],
      dimensions="Overall Approx. Size: 168H x 244W cm"),

    p("FC-5008", "Revolving Stool", "ward", "Screens, Stands, Stools & Footsteps", 33, (388, 350, 497, 459),
      [
          "Three / Four Epoxy coated CRCA tubular legs fitted with PVC Stumps",
          "Mild Steel Foot Ring support",
          "Stainless Steel top of dia. 30cm",
          "Adjustable height through screw system from 18\" to 27\"",
          "Also available in full SS framework",
      ],
      summary="Screw-adjustable revolving medical stool (18\"–27\") with 30 cm SS top",
      optional=["Cushioned top"]),

    p("FC-5006", "Footstep Double", "ward", "Screens, Stands, Stools & Footsteps", 33, (105, 575, 212, 683),
      [
          "Tubular CRCA / mild steel framework",
          "Two equal size footsteps top made of CRC Sheet, duly double press bent",
          "Steps fixed with rubber mat surrounded by Aluminum angle frame",
          "Mounted on PVC shoes",
          "Also available in complete Stainless steel framework and S.S. Top",
      ],
      summary="Double-step hospital footstool with non-slip rubber mats",
      dimensions="Overall Approx. Size: 50L x 30W x 45H cm"),

    p("FC-5007", "Footstep Single", "ward", "Screens, Stands, Stools & Footsteps", 33, (368, 586, 479, 682),
      [
          "Tubular CRCA / mild steel framework",
          "CRC Sheet top, duly double press bent",
          "Step fixed with rubber mat surrounded by Aluminum angle frame",
          "Mounted on PVC shoes",
          "Also available in complete Stainless steel framework and S.S. Top",
      ],
      summary="Single-step hospital footstool with non-slip rubber mat",
      dimensions="Overall Approx. Size: 50L x 30W x 22H cm"),

    p("FC-5009", "Visitor Stool", "ward", "Screens, Stands, Stools & Footsteps", 34, (96, 152, 264, 320),
      [
          "CRC / M.S. tubular frame mounted on protective PVC stumps",
          "CRC sheet duly double press bent",
          "Pre-treated and epoxy powder coated",
          "Also available in full SS framework and Stainless Steel top",
      ],
      summary="CRCA tubular visitor stool with double-press-bent top",
      dimensions="Overall Approx. Size: 30L x 30W x 50H cm"),

    # ==================== INFANT CARE SERIES (Page 34) ====================
    p("FC-3014", "Baby Cradle", "infant", "Infant Care", 34, (98, 445, 282, 627),
      [
          "Stand framework made up of 25 mm x 1.22 mm M.S. tubular pipe",
          "Legs fitted with PVC stumps",
          "Cradle made of 5mm thick wire mesh",
          "Finish: Pre-treated and Epoxy Powder Coated",
          "Also available in full Stainless Steel",
      ],
      summary="5mm wire-mesh baby cradle on epoxy powder-coated MS stand",
      dimensions="Overall Approx. Size: 90L x 36W x 96H cm"),

    p("FC-3015", "Baby Bassinet", "infant", "Infant Care", 34, (382, 445, 550, 613),
      [
          "Transparent acrylic crib with mattress",
          "Framework made of CRCA / mild steel tubes",
          "Mounted on 75mm noiseless casters, two with brakes",
          "Manual Trendelenburg / Rev. Trendelenburg",
          "Pre-treated and epoxy powder coated",
          "Also available in all S.S. framework",
      ],
      summary="Mobile transparent acrylic baby bassinet with manual Trendelenburg tilt",
      dimensions="Overall Approx. Size: 92L x 38W x 98H cm"),

    # ==================== BIOMEDICAL WASTE MANAGEMENT (Page 35) ====================
    p("BM-110", "Plastic Paddle Dustbin 10L", "bmw", "Biomedical Waste Bins & Trolleys", 35, (59, 179, 202, 238),
      [
          "Size: 10 Liters",
          "Material: PP / CP Injection Molded",
          "Available in color coding options of Red, Blue, Black, Yellow & Green",
      ],
      summary="10L PP/CP pedal biomedical waste dustbin in 5 color-coded options",
      dimensions="Dimension: L 26.8 x W 24.2 x H 28.5 cm"),

    p("BM-120", "Plastic Paddle Dustbin 20L", "bmw", "Biomedical Waste Bins & Trolleys", 35, (232, 179, 381, 240),
      [
          "Size: 20 Liters",
          "Material: PP / CP Injection Moulded",
          "Available in color coding options of Red, Blue, Black, Yellow & Green",
      ],
      summary="20L PP/CP pedal biomedical waste dustbin in 5 color-coded options",
      dimensions="Dimension: L 30.5 x W 30.5 x H 35.6 cm"),

    p("BM-132", "Plastic Paddle Dustbin 32L", "bmw", "Biomedical Waste Bins & Trolleys", 35, (405, 181, 553, 239),
      [
          "Size: 32 Liters",
          "Material: PP / CP Injection Moulded",
          "Available in color coding options of Red, Blue, Black, Yellow & Green",
      ],
      summary="32L PP/CP pedal biomedical waste dustbin in 5 color-coded options",
      dimensions="Dimension: L 45.5 x W 29.5 x H 49.5 cm"),

    p("BM-160", "Plastic Paddle Dustbin 60L", "bmw", "Biomedical Waste Bins & Trolleys", 35, (56, 437, 205, 497),
      [
          "Size: 60 Liters",
          "Material: PP / CP Injection Moulded",
          "Available in color coding options of Red, Blue, Black, Yellow & Green",
      ],
      summary="60L PP/CP pedal biomedical waste dustbin in 5 color-coded options",
      dimensions="Dimension: L 28.6 x W 30.1 x H 72.4 cm"),

    p("BM-201", "Waste Bin (Paddle Type)", "bmw", "Biomedical Waste Bins & Trolleys", 35, (264, 424, 348, 495),
      [
          "Dustbin Pedestal S.S. with Plastic Bucket",
          "Available in different capacity size: 5ltr, 7.5ltr, 12ltr, 20ltr and 35ltr",
      ],
      summary="Stainless steel pedal waste bin with inner plastic bucket (5L–35L)"),

    p("BM-202", "Waste Bin (Push Can)", "bmw", "Biomedical Waste Bins & Trolleys", 35, (453, 424, 516, 493),
      [
          "Dustbin Push Type S.S.",
          "Available in different sizes: 20x40 cm, 26x47 cm, 31x57 cm",
      ],
      summary="Stainless steel push-can waste bin in 3 size options"),

    p("BM-301", "Biomedical Waste Segregation Trolley", "bmw", "Biomedical Waste Bins & Trolleys", 35, (56, 631, 299, 787),
      [
          "Size/Capacity: 5ltr – 60ltr",
          "Waste segregation Trolley with One, Two, Three and Four Compartment",
          "Trolley available in M.S. and S.S.",
          "Foot operated system for touch less opening of lid",
          "Bins can be interchanged as and when required",
          "Color available: Red, Blue, Yellow, Black and Green",
      ],
      summary="Foot-operated 1 to 4 compartment biomedical waste segregation trolley"),
]


def main():
    doc = pymupdf.open(PDF_PATH)

    # Extract brand images from PDF cleanly
    brand = {}
    w, h = save_pdf_crop(doc, 36, (44, 554, 202, 608), f"{OPT_BRAND}/phiable-logo.webp", dpi=300, snap=False, clean=True)
    brand["logo"] = {"src": f"{OPT_BRAND}/phiable-logo.webp", "width": w, "height": h, "alt": "PHIABLE – Premier Healthcare Industries logo"}

    w, h = save_pdf_crop(doc, 1, (8, 8, 605, 530), f"{OPT_BRAND}/hero-cover-icu-room.webp", dpi=200, snap=False, clean=False)
    brand["cover"] = {"src": f"{OPT_BRAND}/hero-cover-icu-room.webp", "width": w, "height": h, "alt": "PHIABLE electric ICU bed in a modern hospital room"}

    w, h = save_pdf_crop(doc, 36, (44, 639, 104, 703), f"{OPT_BRAND}/qr-website.webp", dpi=200, snap=False, clean=False)
    # Factory collage crop from page 36 top
    w, h = save_pdf_crop(doc, 36, (0, 0, 613, 350), f"{OPT_BRAND}/factory-manufacturing.webp", dpi=200, snap=False, clean=False)
    brand["factory"] = {"src": f"{OPT_BRAND}/factory-manufacturing.webp", "width": w, "height": h, "alt": "Premier Healthcare Industries manufacturing facility in Bawana, Delhi"}

    w, h = save_pdf_crop(doc, 5, (59, 300, 139, 359), f"{OPT_BRAND}/nurse-control-panel-acp.webp", dpi=300, snap=True, clean=True)
    brand["acp"] = {"src": f"{OPT_BRAND}/nurse-control-panel-acp.webp", "width": w, "height": h, "alt": "PHIABLE Nurse Control Panel (ACP)"}

    w, h = save_pdf_crop(doc, 5, (156, 300, 242, 358), f"{OPT_BRAND}/central-locking-castors.webp", dpi=300, snap=True, clean=True)
    brand["castor"] = {"src": f"{OPT_BRAND}/central-locking-castors.webp", "width": w, "height": h, "alt": "PHIABLE 125mm Central Locking Castors"}

    # Process all products
    series_map = {s["id"]: {**s, "products": []} for s in SERIES_META}
    pdf_fallbacks = []

    # Corner-badge mask rects for the 7 PDF images that had a blue badge baked in or overlapping
    BADGE_MASKS = {
        "FC-2004": [(340, 150, 415, 174)],
        "FC-2008": [(355, 525, 420, 541)],
        "FC-5001": [(68, 110, 155, 136)],
        "FC-5002": [(350, 352, 425, 378)],
        "FC-9004": [(305, 132, 385, 158)],
        "FC-9005": [(90, 372, 160, 390)],
        "PHI-510": [(346, 608, 418, 634)],
    }

    for prod in PRODUCTS:
        out_img = f"{OPT_PRODUCTS}/{prod['slug']}.webp"
        if prod["orig_img"]:
            w, h = get_img_dims(prod["orig_img"])
            img_source = "assets/for-catelog"
        elif prod["code"] == "BM-301":
            # Two overlapping trolley images inside card box; mask out blue badge and strip outer border
            w, h = save_pdf_crop(
                doc, prod["pdf_page"], (52, 632, 298, 785), out_img,
                dpi=300, snap=False, clean=True, mask_rects=[(48, 630, 108, 650)]
            )
            img_source = "pdf_fallback"
            pdf_fallbacks.append((prod["code"] or "-", prod["name"], prod["series"]))
        elif prod["code"] in BADGE_MASKS:
            w, h = save_pdf_crop(
                doc, prod["pdf_page"], prod["pdf_bbox"], out_img,
                dpi=300, snap=True, clean=True, mask_rects=BADGE_MASKS[prod["code"]]
            )
            img_source = "pdf_fallback"
            pdf_fallbacks.append((prod["code"] or "-", prod["name"], prod["series"]))
        else:
            page = doc[prod["pdf_page"] - 1]
            dims = extract_raw_pdf_image(doc, page, prod["pdf_bbox"], out_img)
            if dims is not None:
                w, h = dims
            else:
                w, h = save_pdf_crop(doc, prod["pdf_page"], prod["pdf_bbox"], out_img, dpi=300, snap=True, clean=True)
            img_source = "pdf_fallback"
            pdf_fallbacks.append((prod["code"] or "-", prod["name"], prod["series"]))

        clean_prod = {
            "code": prod["code"],
            "name": prod["name"],
            "slug": prod["slug"],
            "series": prod["series"],
            "subgroup": prod["subgroup"],
            "summary": prod["summary"],
            "description": prod["description"],
            "positions": prod["positions"],
            "optional_features": prod["optional_features"],
            "standard_accessories": prod["standard_accessories"],
            "dimensions": prod["dimensions"],
            "technical_data": prod["technical_data"],
            "motors": prod["motors"],
            "cranks": prod["cranks"],
            "functions": prod["functions"],
            "image": out_img,
            "width": w,
            "height": h,
            "image_source": img_source,
        }
        series_map[prod["series"]]["products"].append(clean_prod)

    data = {
        "meta": META,
        "brand": brand,
        "certificates": CERTIFICATES,
        "series": list(series_map.values()),
    }

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    print(f"Wrote {OUT_JSON} with {len(PRODUCTS)} products across {len(SERIES_META)} series.")
    print("\nCounts per series:")
    for s in data["series"]:
        print(f"  {s['id']:14s} ({s['name']}): {len(s['products'])}")
    print(f"\nOriginal assets/for-catelog images used: {len(PRODUCTS) - len(pdf_fallbacks)}")
    print(f"PDF fallback crops used: {len(pdf_fallbacks)}")


if __name__ == "__main__":
    main()
