"""
Build script for PHIABLE "Our Events" section.
- Scans assets/events/ for files matching: [numeric_prefix_]Medical_Fair_<year>[_<num>].(jpeg|jpg|png|webp)
- Sorts strictly by (year ASC, num ASC) where no number = 1.
- Never modifies or renames originals in assets/events/.
- Never upscales smaller originals; generates 800px and 1600px WebP variants in public/assets/optimized/events/.
- Applies optional cropBox (e.g. Medical_Fair_2023_2 blurry top/bottom bars) only on the web copy.
- Reads captions/alt/objectPosition/excluded from public/data/events.json (never invents captions).
- Emits public/data/events-manifest.json for the React frontend.
"""
from PIL import Image
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "assets", "events")
OUT_DIR = os.path.join(ROOT, "public", "assets", "optimized", "events")
META_PATH = os.path.join(ROOT, "public", "data", "events.json")
MANIFEST_PATH = os.path.join(ROOT, "public", "data", "events-manifest.json")

PATTERN = re.compile(
    r"^(?:\d+_)?medical_fair_(\d{4})(?:_(\d+))?\.(jpe?g|png|webp)$",
    re.IGNORECASE,
)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(META_PATH, "r", encoding="utf-8") as f:
        meta = json.load(f)

    excluded = {x.lower() for x in meta.get("excluded", [])}
    items_meta = {k.lower(): (k, v) for k, v in meta.get("items", {}).items()}

    matched = []
    unmatched = []

    if os.path.isdir(SRC_DIR):
        for fname in sorted(os.listdir(SRC_DIR)):
            full = os.path.join(SRC_DIR, fname)
            if not os.path.isfile(full):
                continue
            # Strip optional leading numeric upload prefix for matching
            clean_name = re.sub(r"^\d+_", "", fname)
            m = PATTERN.match(fname)
            if not m:
                unmatched.append(fname)
                continue
            if clean_name.lower() in excluded or fname.lower() in excluded:
                continue
            year = int(m.group(1))
            seq = int(m.group(2)) if m.group(2) else 1
            matched.append((year, seq, fname, clean_name, full))

    # Strict sort: year oldest first, then seq number (1, 2, 3, 4)
    matched.sort(key=lambda x: (x[0], x[1]))

    slides = []
    missing_captions = []

    for year, seq, fname, clean_name, full in matched:
        key_l = clean_name.lower()
        orig_key, info = items_meta.get(key_l, (clean_name, {}))
        im = Image.open(full).convert("RGB")
        crop_box = info.get("cropBox")
        if crop_box and len(crop_box) == 4:
            im = im.crop(tuple(crop_box))

        base_slug = re.sub(r"\.[^.]+$", "", clean_name).lower().replace(" ", "-")
        w_orig, h_orig = im.size
        srcset_parts = []
        variants = {}

        for target_w in (800, 1600):
            if w_orig >= target_w:
                out_w = target_w
                out_h = round(h_orig * (target_w / w_orig))
                resized = im.resize((out_w, out_h), Image.LANCZOS)
            elif target_w == 800:
                # Never upscale smaller originals
                out_w, out_h = w_orig, h_orig
                resized = im
            else:
                continue
            out_name = f"{base_slug}-{out_w}w.webp"
            out_path = os.path.join(OUT_DIR, out_name)
            resized.save(out_path, "WEBP", quality=84, method=6)
            rel = f"/assets/optimized/events/{out_name}"
            variants[str(out_w)] = rel
            srcset_parts.append(f"{rel} {out_w}w")

        title = (info.get("title") or "").strip()
        location = (info.get("location") or "").strip()
        if not title and not location:
            missing_captions.append(clean_name)

        default_src = variants.get("1600") or list(variants.values())[-1]
        slides.append({
            "id": base_slug,
            "type": "image",
            "fileName": clean_name,
            "year": year,
            "seq": seq,
            "src": variants.get("800") or default_src,
            "fullSrc": default_src,
            "srcset": ", ".join(srcset_parts),
            "width": w_orig,
            "height": h_orig,
            "objectPosition": info.get("objectPosition", "50% 50%"),
            "alt": info.get("alt", "PHIABLE exhibition stall photograph"),
            "title": title,
            "location": location,
        })

    manifest = {
        "slides": slides,
        "excluded": list(meta.get("excluded", [])),
        "unmatched": unmatched,
        "missingCaptions": missing_captions,
    }
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print(f"Built {len(slides)} event slides:")
    for s in slides:
        print(f"  {s['year']}_{s['seq']}: {s['fileName']} -> {s['width']}x{s['height']} ({s['srcset']})")
    if unmatched:
        print("Unmatched:", unmatched)
    if missing_captions:
        print("Missing captions:", missing_captions)


if __name__ == "__main__":
    main()

