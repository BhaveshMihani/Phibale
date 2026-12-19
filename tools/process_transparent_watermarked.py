"""
Process all 130 PHIABLE product images into clean transparent RGBA WebPs
with the original 'PREMIER HEALTHCARE INDUSTRIES' diagonal watermark preserved/applied.
Does NOT modify stock images (hero cover, factory, logo, certificates).
"""

import io
import json
import os
import numpy as np
import pymupdf
from PIL import Image, ImageDraw, ImageFont, ImageOps
from rembg import remove, new_session
from scipy import ndimage

PDF_PATH = "assets/Phiable Catalogue 2025-26 FINAL print-1.pdf"
DATA_PATH = "data/products.json"

# Products whose PDF raster image ALREADY contains the baked-in diagonal watermark
ALREADY_WATERMARKED_SLUGS = {
    "electric-icu-bed-5-function-super-deluxe-fc-11002",
    "electric-icu-bed-5-function-prime-fc-11001",
    "electric-icu-bed-3-function-prime-fc-11003p",
    "electric-icu-bed-3-function-super-deluxe-fc-11003",
    "mechanical-icu-bed-5-function-prime-fc-4001",
    "mechanical-icu-bed-5-function-super-deluxe-fc-4002",
    "mechanical-icu-bed-3-function-prime-fc-4004p",
    "mechanical-icu-bed-3-function-super-deluxe-fc-4004",
    "fowler-electric-bed-prime-fc-11004p",
    "fowler-electric-bed-super-deluxe-fc-11004",
    "semi-fowler-electric-bed-fc-11005",
    "fowler-bed-prime-fc-1001",
    "fowler-bed-super-deluxe-fc-1002",
    "fowler-bed-with-abs-panel-fc-1003p",
    "fowler-bed-standard-fc-1004",
    "semi-fowler-bed-prime-fc-1005",
    "semi-fowler-bed-super-deluxe-fc-1006",
    "semi-fowler-bed-deluxe-fc-1007",
    "semi-fowler-bed-standard-fc-1008",
    "plain-ward-bed-prime-fc-1009",
    "plain-ward-bed-deluxe-fc-1010",
    "plain-ward-bed-standard-fc-1011",
    "electric-icu-pediatric-bed-fc-1015p",
    "pediatric-fowler-bed-fc-1015",
    "attendant-bed-fc-1013",
    "attendant-bed-cum-chair-fc-1014",
    "advanced-emergency-transfer-trolley-phi-2001p",
    "premium-hydraulic-transfer-trolley-phi-2001",
    "luxurious-emergency-stretcher-trolley-phi-201",
    "emergency-recovery-trolley-fc-2001",
    "stretcher-trolley-deluxe-fc-2003",
    "stretcher-trolley-standard-ms-ss-fc-2004",
    "folding-stretcher-1-2-3-4-fold-fc-2007",
    "ambulance-stretcher-fc-2008",
    "electric-gynae-examination-couch-phi-2000p",
    "examination-table-two-section-fc-5001",
    "gynae-examination-table-fc-5002",
    "examination-table-plain-fc-5003",
    "labour-delivery-room-bed-electric-phi-901",
    "labour-delivery-room-bed-hydraulic-phi-902",
    "telescopic-labour-table-fc-9003",
    "obstetric-labour-table-hydraulic-fc-9008",
    "blood-donor-transfusion-chair-phi-301",
    "electric-dialysis-multi-treatment-chair-phi-302",
    "hydraulic-dialysis-multi-treatment-chair-phi-302p",
    "kangaroo-mother-care-kmc-chair-phi-303c",
    "foldable-wheel-chair-phi-304",
    "fixed-wheel-chair-phi-305",
    "3-seater-waiting-chairs-phi-306",
    "ss-3-seater-waiting-chair-phi-306c",
    "electric-gynae-ot-table-phi-404",
    "examination-ot-light-phi-h4",
    "examination-ot-light-phi-c18",
    "examination-ot-light-phi-7",
    "iris-series-ot-lights",
    "cygnus-series-ot-lights",
    "vela-series-ot-lights",
    "ivy-series-ot-lights",
    "emergency-medicine-trolley-phi-508",
    "o-t-mayo-s-instrument-trolley-with-s-s-tray-fc-9004",
    "o-t-mechanical-mayo-s-instrument-trolley-fc-9005",
    "automatic-scrub-sink-phi-510",
    "bedside-locker-standard-fc-3001",
    "bedside-locker-deluxe-fc-3002",
    "bedside-locker-deluxe-abs-fc-3002p",
    "dressing-trolley-fc-3004",
    "instrument-trolley-fc-3005",
    "ecg-trolley-fc-3013p",
    "utility-trolley-two-shelves-fc-3013",
    "soiled-linen-trolley-plastic-bucket-fc-3017",
    "cardiac-table-gas-spring-adjustable-fc-3011gs",
    "cardiac-table-gear-handle-adjustable-fc-3011",
    "cardiac-table-by-knob-adjustable-fc-3010",
    "wash-basin-stand-single-double-fc-3009",
    "i-v-stand-m-s-s-s-fc-3007",
    "cylinder-trolley-fc-3008",
    "bedside-screen-3-panels-fc-5005",
    "revolving-stool-fc-5008",
    "baby-cradle-fc-3014",
    "baby-bassinet-fc-3015",
    "plastic-paddle-dustbin-10l-bm-110",
    "plastic-paddle-dustbin-20l-bm-120",
    "plastic-paddle-dustbin-32l-bm-132",
    "plastic-paddle-dustbin-60l-bm-160",
    "waste-bin-paddle-type-bm-201",
    "waste-bin-push-can-bm-202",
    "biomedical-waste-segregation-trolley-bm-301",
}


def remove_white_bg_rgba(img, outer_thresh=244, hole_thresh=250):
    """Remove border-connected studio white background and pure-white enclosed cutouts cleanly."""
    rgba = img.convert("RGBA")
    arr = np.array(rgba)
    rgb = arr[:, :, :3].astype(np.float32)
    mx = rgb.max(axis=2)
    mn = rgb.min(axis=2)

    # 1. Border-connected near-white background
    is_near_white = (mn >= outer_thresh) & ((mx - mn) <= 14)
    labeled, _ = ndimage.label(is_near_white)
    border_labels = set(np.unique(np.concatenate([
        labeled[0, :], labeled[-1, :], labeled[:, 0], labeled[:, -1]
    ]))) - {0}
    bg_mask = np.isin(labeled, list(border_labels))

    # 2. Enclosed pure-white holes (e.g. handle cutouts, between chair legs) >= 120 px
    is_pure_white = (mn >= hole_thresh) & ((mx - mn) <= 8) & (~bg_mask)
    h_labeled, h_num = ndimage.label(is_pure_white)
    if h_num > 0:
        counts = np.bincount(h_labeled.ravel())
        large_holes = np.where(counts >= 120)[0]
        large_holes = large_holes[large_holes != 0]
        if len(large_holes):
            bg_mask |= np.isin(h_labeled, large_holes)

    alpha = arr[:, :, 3].copy()
    alpha[bg_mask] = 0

    # Soft 1px edge feathering on white-adjacent boundary pixels
    dilated = ndimage.binary_dilation(bg_mask, iterations=1) & ~bg_mask
    lum = rgb.mean(axis=2)
    fringe = dilated & (lum > 224) & ((mx - mn) < 18)
    alpha[fringe] = np.minimum(alpha[fringe], np.clip((255 - lum[fringe]) * 6, 45, 255).astype(np.uint8))

    arr[:, :, 3] = alpha
    return Image.fromarray(arr)


def add_phiable_watermark(rgba_img):
    """Apply subtle diagonal 'PREMIER HEALTHCARE INDUSTRIES' watermark matching reference HTML."""
    w, h = rgba_img.size
    diag = int((w * w + h * h) ** 0.5)
    # Create an oversized transparent layer so rotated text never clips
    layer = Image.new("RGBA", (diag * 2, diag * 2), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    text = "PREMIER HEALTHCARE INDUSTRIES"

    font_size = max(16, int(min(w, h) * 0.085))
    font = None
    for fpath in [
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\Roboto-Medium.ttf",
        r"C:\Windows\Fonts\calibrib.ttf",
        r"C:\Windows\Fonts\arial.ttf",
    ]:
        if os.path.exists(fpath):
            try:
                font = ImageFont.truetype(fpath, font_size)
                break
            except Exception:
                pass
    if font is None:
        font = ImageFont.load_default()

    tb = draw.textbbox((0, 0), text, font=font)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    # Scale font so text spans ~75% of image diagonal
    target_tw = diag * 0.72
    if tw > 0 and hasattr(font, "path"):
        adj_size = max(14, int(font_size * (target_tw / tw)))
        font = ImageFont.truetype(font.path, adj_size)
        tb = draw.textbbox((0, 0), text, font=font)
        tw, th = tb[2] - tb[0], tb[3] - tb[1]

    cx, cy = layer.width // 2, layer.height // 2
    draw.text((cx - tw // 2, cy - th // 2), text, fill=(108, 108, 108, 52), font=font)
    rotated = layer.rotate(36, resample=Image.Resampling.BICUBIC)

    # Crop center (w, h)
    rx = (rotated.width - w) // 2
    ry = (rotated.height - h) // 2
    wm_crop = rotated.crop((rx, ry, rx + w, ry + h))

    # Composite watermark over the image (only within padded/visible area)
    out = rgba_img.copy()
    out.alpha_composite(wm_crop)
    return out


def main():
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    doc = pymupdf.open(PDF_PATH)
    sess = new_session("isnet-general-use")

    # Also build studio-cutout map for PHI-101 (Page 5, xref=167) and PHI-101D (Page 17, xref=380)
    # so they have spotless transparent backgrounds without workshop clutter!
    pdf_studio_special = {
        "electric-icu-bed-with-embedded-controls-phi-101": (5, 167, False),
        "electric-dialysis-bed-phi-101d": (17, 380, False),
    }

    updated = 0
    for s in data["series"]:
        for p in s["products"]:
            slug = p["slug"]
            path = p["image"]

            if slug in pdf_studio_special:
                pno, xref, flip_x = pdf_studio_special[slug]
                base = doc.extract_image(xref)
                im = Image.open(io.BytesIO(base["image"])).convert("RGBA")
                sm_xref = base.get("smask", 0)
                if sm_xref:
                    sm = doc.extract_image(sm_xref)
                    mask = Image.open(io.BytesIO(sm["image"])).convert("L")
                    if mask.size != im.size:
                        mask = mask.resize(im.size, Image.Resampling.LANCZOS)
                    im.putalpha(mask)
                if flip_x:
                    im = ImageOps.mirror(im)
                rgba = remove_white_bg_rgba(im, outer_thresh=244, hole_thresh=250)
            elif slug == "electric-icu-bed-with-integrated-weighing-scale-phi-101ws":
                im = ImageOps.exif_transpose(Image.open("assets/for-catelog/IMG20250729164652 (1).jpg"))
                im.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
                rgba = remove(im, session=sess, alpha_matting=True, alpha_matting_foreground_threshold=240, alpha_matting_background_threshold=15)
            else:
                # Existing clean PDF-extracted WebP
                im = Image.open(path).convert("RGBA")
                rgba = remove_white_bg_rgba(im, outer_thresh=244, hole_thresh=250)

            # Trim outer transparent pixels and add clean 10px transparent padding
            bb = rgba.getbbox()
            if bb:
                rgba = rgba.crop(bb)
            padded = Image.new("RGBA", (rgba.width + 20, rgba.height + 20), (0, 0, 0, 0))
            padded.paste(rgba, (10, 10))
            rgba = padded

            # Mandatory watermark preservation on EVERY product image
            if slug not in ALREADY_WATERMARKED_SLUGS:
                rgba = add_phiable_watermark(rgba)

            rgba.save(path, "WEBP", quality=90, lossless=False)
            p["width"], p["height"] = rgba.size
            updated += 1

    with open(DATA_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    print(f"Processed {updated} product images to transparent RGBA WebP with mandatory PHIABLE watermark.")


if __name__ == "__main__":
    main()

