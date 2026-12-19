"""
Phase 3: Render index.html from data/products.json with pre-rendered series tiles,
initial 12 catalogue cards, real WebP images (zero data:image strings), and
scroll-reveal classes preserving RULE ZERO.
"""

import html
import json


def esc(s):
    return html.escape(str(s or ""), quote=True)


def main():
    with open("data/products.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    meta = data["meta"]
    brand = data["brand"]
    series_list = data["series"]
    certs = data["certificates"][:6]

    all_products = []
    series_lookup = {}
    for s in series_list:
        series_lookup[s["id"]] = s
        all_products.extend(s["products"])

    # Pre-render 10 series tiles (linking to catalogue.html?series=...)
    tiles_html = []
    for idx, s in enumerate(series_list):
        rep = s["products"][0]
        delay = min(idx * 60, 300)
        tiles_html.append(
            f'<a href="catalogue.html?series={esc(s["id"])}" class="tile reveal-pop" style="transition-delay:{delay}ms" data-series="{esc(s["id"])}">'
            f'<div class="ph"><img src="{esc(rep["image"])}" alt="{esc(s["name"])}" width="{rep["width"]}" height="{rep["height"]}" loading="lazy" decoding="async"></div>'
            f'<h3>{esc(s["name"])}</h3>'
            f'<small>{esc(s["tagline"])}</small>'
            f'<div class="ar"><span>{len(s["products"])} products</span><span aria-hidden="true">→</span></div>'
            f'</a>'
        )

    # Pre-render filter chips
    chips_html = [f'<button type="button" class="chip on" data-series="all">All ({len(all_products)})</button>']
    for s in series_list:
        chips_html.append(f'<button type="button" class="chip" data-series="{esc(s["id"])}">{esc(s["name"])} ({len(s["products"])})</button>')

    # Pre-render first 12 products in HTML for crawlability & no-JS fallback
    cards_html = []
    for idx, p in enumerate(all_products[:12]):
        s_obj = series_lookup[p["series"]]
        url = f'products/{s_obj["slug"]}/{p["slug"]}.html'
        code_html = f'<div class="code">{esc(p["code"])}</div>' if p["code"] else f'<div class="code">{esc(p["subgroup"])}</div>'
        delay = min(idx * 55, 330)
        alt = f'{p["name"]} ({p["code"]})' if p["code"] else p["name"]
        cards_html.append(
            f'<article class="pc reveal-pop" style="transition-delay:{delay}ms">'
            f'<div class="ph" data-open-slug="{esc(p["slug"])}" role="button" tabindex="0" aria-label="Quick view {esc(p["name"])}">'
            f'<img src="{esc(p["image"])}" alt="{esc(alt)}" width="{p["width"]}" height="{p["height"]}" loading="lazy" decoding="async">'
            f'</div>'
            f'<div class="bd">'
            f'{code_html}'
            f'<h4><a href="{esc(url)}">{esc(p["name"])}</a></h4>'
            f'<p class="sum">{esc(p["summary"])}</p>'
            f'<div class="sr">{esc(s_obj["name"])}</div>'
            f'<div class="acts">'
            f'<button type="button" class="pill sm" data-open-slug="{esc(p["slug"])}">View details</button>'
            f'<a class="lnk" href="{esc(url)}">Full specs →</a>'
            f'</div>'
            f'</div>'
            f'</article>'
        )

    # Pre-render 6 certificates
    certs_html = []
    for idx, c in enumerate(certs):
        certs_html.append(
            f'<button type="button" class="cert reveal-pop" style="transition-delay:{idx*60}ms" data-cert-src="{esc(c["image"])}" data-cert-title="{esc(c["title"])}">'
            f'<div class="im"><img src="{esc(c["image"])}" alt="{esc(c["title"])}" loading="lazy" decoding="async"></div>'
            f'<p>{esc(c["title"])}</p>'
            f'</button>'
        )

    # Footer product links
    fprod_html = "\n     ".join(
        f'<a href="catalogue.html?series={esc(s["id"])}">{esc(s["name"])}</a>'
        for s in series_list
    )

    phi101 = next(p for p in all_products if p["code"] == "PHI-101")
    phi101d = next(p for p in all_products if p["code"] == "PHI-101D")

    page_html = f"""<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PHIABLE by Premier Healthcare Industries | Hospital Furniture Manufacturer, Delhi</title>
<meta name="description" content="PHIABLE – hospital furniture, electric &amp; mechanical ICU beds, OT tables, OT lights, transfer trolleys and ward equipment, manufactured in Delhi by Premier Healthcare Industries.">
<script>document.documentElement.classList.add('js');</script>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/300.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/400.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/500.css">
<link rel="stylesheet" href="css/style.css">
</head>
<body>

<header>
 <div class="hd">
  <a href="#home" class="logo"><img src="{esc(brand['logo']['src'])}" alt="{esc(brand['logo']['alt'])}" width="{brand['logo']['width']}" height="{brand['logo']['height']}"></a>
  <ul class="nav" id="nav">
   <li><a href="#home" class="on">Home</a></li>
   <li><a href="#flagship">Products</a></li>
   <li><a href="#highlights">Why Phiable</a></li>
   <li><a href="#dealer">Dealers</a></li>
   <li><a href="#quality">Quality</a></li>
   <li><a href="#about">About us</a></li>
   <li><a href="#contact">Contact</a></li>
  </ul>
  <div class="hr">
   <a href="catalogue.html" class="hide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/></svg>e-Catalog</a>
   <a href="tel:{esc(meta['domestic_tel'])}" class="hide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>Call</a>
   <label class="srch" id="srch">
    <button type="button" id="srchToggle" aria-label="Toggle product search" style="background:none;border:0;cursor:pointer;display:flex;align-items:center"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>
    <input class="sbox" id="navq" type="search" placeholder="Search products" aria-label="Search products">
   </label>
  </div>
  <button class="burger" id="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav">☰</button>
 </div>
</header>

<main>
<div id="home">
<div class="hero" id="top">
 <div class="wrap">
  <h1 class="reveal-up">PHIABLE. <span>Hospital furniture built to higher standards of care.</span></h1>
  <p class="lead reveal-up" style="transition-delay:80ms">ICU beds, OT tables, OT lights, transfer trolleys and ward equipment, designed and manufactured by Premier Healthcare Industries in Delhi.</p>
  <div class="acts reveal-up" style="transition-delay:140ms">
   <a href="#flagship" class="pill solid">Explore the range</a>
   <a href="#contact" class="pill">Request a quote</a>
   <a href="{esc(meta['catalogue_pdf'])}" class="pill" download>Download full catalogue (PDF)</a>
  </div>
 </div>
</div>

<div class="show" id="overview">
 <div class="img cover"><img class="reveal-zoom" src="{esc(brand['cover']['src'])}" alt="{esc(brand['cover']['alt'])}" width="{brand['cover']['width']}" height="{brand['cover']['height']}"></div>
 <div class="wrap" style="width:100%"><div class="card reveal-left">
  <div class="t">Inspired by caregivers. <span>Designed for patients.</span></div>
  <p>Premier Healthcare Industries is an established Indian manufacturer and exporter of hospital furniture, OT lights and OT tables. With a strong focus on quality, functionality and consistency, we build products that support efficient patient care, enhance clinical environments and improve comfort for patients and staff alike.</p>
 </div></div>
 <div class="dots" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i><i></i></div>
</div>
</div>

<section class="flagship-sec" id="flagship" aria-label="Flagship products" aria-roledescription="carousel">
 <div class="wrap">
  <div class="flagship-top">
   <span class="flagship-eyebrow">Flagship equipment</span>
   <div class="flagship-controls">
    <span class="flagship-count" id="flagshipCount" aria-live="polite">1 / 2</span>
    <button type="button" class="flagship-nav-btn" id="flagshipPrev" aria-label="Previous flagship product">&#8249;</button>
    <div class="flagship-dots" role="tablist" aria-label="Flagship product slides">
     <button type="button" class="flagship-dot on" role="tab" aria-selected="true" aria-controls="panel-phi101" aria-label="PHI-101 Electric ICU Bed"></button>
     <button type="button" class="flagship-dot" role="tab" aria-selected="false" aria-controls="panel-phi101d" aria-label="PHI-101D Electric Dialysis Bed"></button>
    </div>
    <button type="button" class="flagship-nav-btn" id="flagshipNext" aria-label="Next flagship product">&#8250;</button>
   </div>
  </div>

  <div class="flagship-panel on" id="panel-phi101" role="tabpanel" aria-label="PHI-101 Electric ICU Bed">
   <div class="flagship-media">
    <img id="flag" src="{esc(phi101['image'])}" alt="{esc(phi101['name'])} ({esc(phi101['code'])})" width="{phi101['width']}" height="{phi101['height']}" loading="lazy">
   </div>
   <div class="flagship-info">
    <div class="code">PHI-101 · High-end electric ICU bed</div>
    <h2 class="flagship-title">Advanced care. <span>Electric ICU bed with embedded controls</span></h2>
    <ul class="chk">
     <li>4 linear actuators with control box, handset and attendant control panel</li>
     <li>Hi-Low, backrest, knee rest, Trendelenburg / reverse Trendelenburg</li>
     <li>One-button electric CPR and one-touch chair position</li>
     <li>4-section ABS side rails with embedded controls and angle indicator</li>
     <li>125 mm central-locking ABS castors</li>
    </ul>
    <div class="flagship-acts">
     <button type="button" class="pill solid sm" onclick="openByCode('PHI-101')">View product</button>
     <a href="#contact" class="pill sm" onclick="prefill('PHI-101 – Electric ICU Bed with Embedded Controls')">Request a quote</a>
    </div>
   </div>
  </div>

  <div class="flagship-panel" id="panel-phi101d" role="tabpanel" aria-label="PHI-101D Electric Dialysis Bed" hidden>
   <div class="flagship-media">
    <img id="dial" src="{esc(phi101d['image'])}" alt="{esc(phi101d['name'])} ({esc(phi101d['code'])})" width="{phi101d['width']}" height="{phi101d['height']}" loading="lazy">
   </div>
   <div class="flagship-info">
    <div class="code">PHI-101D · Electric dialysis bed</div>
    <h2 class="flagship-title">Comfort, positioned. <span>Built for long dialysis sessions</span></h2>
    <ul class="chk">
     <li>4 motors, 6 functions, including cardiac chair position</li>
     <li>Trendelenburg and reverse Trendelenburg via hand remote</li>
     <li>Manual CPR lever on both sides for emergencies</li>
     <li>Two-section ABS foldable side rails with locking</li>
    </ul>
    <div class="flagship-acts">
     <button type="button" class="pill solid sm" onclick="openByCode('PHI-101D')">View product</button>
     <a href="#contact" class="pill sm" onclick="prefill('PHI-101D – Electric Dialysis Bed')">Request a quote</a>
    </div>
   </div>
  </div>
 </div>
</section>

<section id="products">
 <div class="wrap">
  <div class="sec-h reveal-up">
   <h2>Product range. <span>Ten series, one standard of quality.</span></h2>
  </div>
  <div class="tiles" id="tiles">
   {''.join(tiles_html)}
  </div>
  <div class="more">
   <a href="catalogue.html" class="pill solid">View full catalogue ({len(all_products)} products)</a>
   <a href="{esc(meta['catalogue_pdf'])}" class="pill" download>Download full catalogue (PDF)</a>
  </div>
 </div>
</section>

<hr class="rule">

<section id="highlights">
 <div class="wrap">
  <div class="sec-h reveal-up"><h2>Why Phiable. <span>Manufacturer-direct, from design to delivery.</span></h2></div>
  <div class="hl">
   <div class="gal reveal-left">
    <div class="main"><img id="gmain" src="{esc(phi101['image'])}" alt="{esc(phi101['name'])}" width="{phi101['width']}" height="{phi101['height']}" loading="lazy"></div>
    <div class="thumbs" id="thumbs">
     <button type="button" class="on" data-src="{esc(phi101['image'])}" data-alt="{esc(phi101['name'])}" aria-label="View ICU bed"><img src="{esc(phi101['image'])}" alt="" loading="lazy"></button>
     <button type="button" data-src="{esc(brand['acp']['src'])}" data-alt="{esc(brand['acp']['alt'])}" aria-label="View Nurse Control Panel"><img src="{esc(brand['acp']['src'])}" alt="" loading="lazy"></button>
     <button type="button" data-src="{esc(brand['castor']['src'])}" data-alt="{esc(brand['castor']['alt'])}" aria-label="View Central Locking Castors"><img src="{esc(brand['castor']['src'])}" alt="" loading="lazy"></button>
    </div>
   </div>
   <div class="acc reveal-right">
    <details open><summary>Own factory, direct pricing</summary><div class="in">Every PHIABLE product is made at our 20,000+ sq ft production unit in Bawana, Delhi, and shipped directly to you, with no middlemen in between.</div></details>
    <details><summary>OEM and custom projects</summary><div class="in">Our in-house R&amp;D team develops custom designs, finishes and specifications for hospitals, tenders and OEM partners.</div></details>
    <details><summary>Turnkey hospital furnishing</summary><div class="in">From ICU and wards to operation theatres, emergency and waiting areas, we can furnish an entire facility from a single range of more than 25 product categories.</div></details>
    <details><summary>Listed on GeM</summary><div class="in">A wide selection of PHIABLE beds, tables, trolleys and OT lights is available to government buyers through the Government e-Marketplace.</div></details>
    <details><summary>Export ready</summary><div class="in">Beyond our pan-India sales network, PHIABLE products are supplied through dealers and export partners in Nepal, Bhutan and South Africa.</div></details>
   </div>
  </div>
 </div>
</section>

<div class="band" id="dealer">
 <div class="wrap">
  <div class="bandcard reveal-up">
   <div class="ph"><img src="{esc(brand['factory']['src'])}" alt="{esc(brand['factory']['alt'])}" width="{brand['factory']['width']}" height="{brand['factory']['height']}" loading="lazy"></div>
   <div class="tx">
    <div class="new"><b>Open</b>Dealer network</div>
    <div class="t">Become a PHIABLE dealer</div>
    <p>Partner with a manufacturer offering factory-direct pricing, OEM support and a range of 130+ hospital products, across India and abroad.</p>
    <a href="#contact" class="pill" onclick="setTimeout(()=>{{document.getElementById('ftype').value='Dealership enquiry'}},60)">Apply for dealership</a>
   </div>
  </div>
 </div>
</div>

<section id="quality">
 <div class="wrap">
  <div class="sec-h reveal-up">
   <h2>Certified quality. <span>Trusted performance.</span></h2>
   <p style="max-width:440px;font-size:15px">ISO 13485 (NABCB), ISO 9001 (NABCB), ISO 45001:2018, ISO 14001:2015, CDSCO and IEC: standards that reflect our commitment to quality, safety and reliability.</p>
  </div>
  <div class="facts">
   <div class="fact reveal-up"><b>10+</b><span>Years in research, design and production</span></div>
   <div class="fact reveal-up" style="transition-delay:60ms"><b>500+</b><span>Successful projects delivered</span></div>
   <div class="fact reveal-up" style="transition-delay:120ms"><b>100+</b><span>Healthcare organisations served</span></div>
   <div class="fact reveal-up" style="transition-delay:180ms"><b>20+</b><span>Quality certifications and safety standards</span></div>
  </div>
  <div class="certs" id="certs" style="margin-top:48px">
   {''.join(certs_html)}
  </div>
 </div>
</section>

<section id="about" style="background:var(--g1)">
 <div class="wrap">
  <div class="sec-h reveal-up"><h2>Who we serve. <span>Healthcare institutions across India and beyond.</span></h2></div>
  <div class="serve">
   <div class="sv reveal-pop">
    <div class="sv-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V8l7-4 7 4v13"/><path d="M9 21v-4h6v4"/><path d="M12 8v4M10 10h4"/><path d="M5 12H3v9M19 12h2v9"/></svg></div>
    <h3>Corporate hospitals</h3>
   </div>
   <div class="sv reveal-pop" style="transition-delay:60ms">
    <div class="sv-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 2 2.7 3 6 3s6-1 6-3v-5"/><path d="M22 10v6"/></svg></div>
    <h3>Medical colleges</h3>
   </div>
   <div class="sv reveal-pop" style="transition-delay:120ms">
    <div class="sv-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M4 18h16M12 3L3 8h18l-9-5z"/><path d="M6 8v10M10 8v10M14 8v10M18 8v10"/></svg></div>
    <h3>Government hospitals</h3>
   </div>
   <div class="sv reveal-pop" style="transition-delay:180ms">
    <div class="sv-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18h8"/><path d="M3 21h18"/><path d="M14 21a7 7 0 0 0 0-14h-1"/><path d="M9 14h2"/><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/><path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"/></svg></div>
    <h3>Research institutes</h3>
   </div>
   <div class="sv reveal-pop" style="transition-delay:240ms">
    <div class="sv-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 7v6M9 10h6"/></svg></div>
    <h3>Nursing homes and charitable institutions</h3>
   </div>
  </div>
 </div>
</section>

<section id="contact">
 <div class="wrap">
  <div class="sec-h reveal-up"><h2>For contacting us. <span>We respond within one working day.</span></h2></div>
  <div class="ct-grid">
   <div class="addr reveal-left">
    <div class="blk"><small>Sales office</small><div class="v">{esc(meta['sales_office'])}</div></div>
    <div class="blk"><small>Factory</small><div class="v">{esc(meta['factory_address'])}</div></div>
    <div class="blk"><small>Domestic division</small><a class="v" href="tel:{esc(meta['domestic_tel'])}">{esc(meta['domestic_phone'])}</a></div>
    <div class="blk"><small>Export division</small><a class="v" href="tel:{esc(meta['export_tel'])}">{esc(meta['export_phone'])}</a></div>
    <div class="blk"><small>Factory phone</small><a class="v" href="tel:{esc(meta['factory_tel'])}">{esc(meta['factory_phone'])}</a></div>
    <div class="blk"><small>Email</small><a class="v" href="mailto:{esc(meta['email'])}">{esc(meta['email'])}</a></div>
   </div>
   <form class="q reveal-right" id="enquiryForm">
    <div class="t">Request a quote</div>
    <label>Name<input name="name" required></label>
    <label>Hospital / organisation<input name="org"></label>
    <label>Phone<input name="phone" type="tel" required></label>
    <label>Email<input name="email" type="email"></label>
    <label>Enquiry type<select id="ftype" name="type"><option>Purchase enquiry</option><option>Bulk / tender requirement</option><option>Dealership enquiry</option><option>Export enquiry</option><option>OEM / custom project</option></select></label>
    <label>City / country<input name="city"></label>
    <label class="full">Products and quantity<textarea id="fmsg" name="msg" placeholder="e.g. FC-11001 Electric ICU Bed 5-Function Prime × 10"></textarea></label>
    <div class="f-acts">
     <button class="pill solid" type="submit">Send enquiry via WhatsApp</button>
    </div>
    <div class="ok" id="ok" role="status" aria-live="polite"></div>
   </form>
  </div>
 </div>
</section>
</main>

<footer>
 <div class="wrap">
  <div class="ftop">
   <div><h5>{esc(meta['company'])}</h5><p>Manufacturer and exporter of hospital furniture under the brand PHIABLE.</p><p>{esc(meta['factory_address'])}, India</p></div>
   <div><h5>Products</h5><div id="fprod">
     {fprod_html}
   </div></div>
   <div><h5>Company</h5><a href="#about">About us</a><a href="#highlights">Why Phiable</a><a href="#quality">Certifications</a><a href="#dealer">Become a dealer</a><a href="#contact">Contact</a></div>
   <div><h5>Certifications</h5><p>ISO 9001:2015 · ISO 13485:2016</p><p>ISO 14001:2015 · ISO 45001:2018</p><p>CE · MD-5 Licence (CDSCO)</p></div>
  </div>
  <div class="fmid">
   <div class="lk"><a href="#contact">Get a quote</a><a href="catalogue.html">e-Catalog</a><a href="tel:{esc(meta['domestic_tel'])}">{esc(meta['domestic_phone'])}</a><a href="mailto:{esc(meta['email'])}">{esc(meta['email'])}</a></div>
   <div class="soc">
    <a class="circ" href="#contact" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8V6c0-.9.6-1 1-1h2V1h-3c-3 0-4 2.2-4 4.4V8H8v4h2v11h4V12h3l.5-4z"/></svg></a>
    <a class="circ" href="#contact" aria-label="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h3.3l-7.2 8.2L22.5 22h-6.6l-5.2-6.8L4.8 22H1.5l7.7-8.8L1.2 2h6.8l4.7 6.2zm-1.2 18h1.8L7.3 3.9H5.4z"/></svg></a>
    <a class="circ" href="#contact" aria-label="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8zM9.8 15.1V8.9l5.8 3.1z"/></svg></a>
    <a class="circ" href="#contact" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zm6.5 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/></svg></a>
    <a class="circ" href="#contact" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5.5-9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM17 1H7a6 6 0 0 0-6 6v10a6 6 0 0 0 6 6h10a6 6 0 0 0 6-6V7a6 6 0 0 0-6-6zm4 16a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/></svg></a>
   </div>
  </div>
  <div class="fbot">The products shown are intended for hospitals, clinics and healthcare professionals. Specifications are subject to change without notice; some features are optional. Please refer to the PHIABLE 2026–27 catalogue or contact our team for full specifications.<br>© 2026 Premier Healthcare Industries. All rights reserved.</div>
 </div>
</footer>

<div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mtitle">
 <div class="mbox" id="mbox">
  <button type="button" class="x" onclick="closeM()" aria-label="Close">×</button>
  <div class="mi">
   <div class="mimg-wrap"><img id="mimg" src="" alt=""></div>
   <div class="mthumbs" id="mthumbs" style="display:none"></div>
  </div>
  <div class="mt">
   <div class="code" id="mcode"></div>
   <div class="t" id="mtitle"></div>
   <div class="ms" id="mseries"></div>
   <div id="mspecs"></div>
   <div class="macts">
    <a href="#contact" class="pill solid sm" id="mquote">Request a quote</a>
    <a href="#" class="pill sm" id="mwa" target="_blank" rel="noopener">Enquire on WhatsApp</a>
    <a href="#" class="pill sm" id="mfull">Open product page</a>
   </div>
  </div>
 </div>
</div>

<script src="js/main.js" defer></script>
</body>
</html>
"""
    with open("index.html", "w", encoding="utf-8") as f:
        f.write(page_html)
    print("Generated index.html successfully.")

    catalogue_html = f"""<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Full Product Catalogue 2026–27 | PHIABLE Hospital Furniture, Delhi</title>
<meta name="description" content="Browse the complete PHIABLE 2026–27 hospital furniture catalogue: {len(all_products)} products across 10 series including ICU beds, OT tables, OT lights, transfer trolleys and ward equipment.">
<script>document.documentElement.classList.add('js');</script>
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/300.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/400.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/500.css">
<link rel="stylesheet" href="css/style.css">
</head>
<body>

<header>
 <div class="hd">
  <a href="index.html" class="logo"><img src="{esc(brand['logo']['src'])}" alt="{esc(brand['logo']['alt'])}" width="{brand['logo']['width']}" height="{brand['logo']['height']}"></a>
  <ul class="nav" id="nav">
   <li><a href="index.html#home">Home</a></li>
   <li><a href="catalogue.html" class="on">Products</a></li>
   <li><a href="index.html#highlights">Why Phiable</a></li>
   <li><a href="index.html#dealer">Dealers</a></li>
   <li><a href="index.html#quality">Quality</a></li>
   <li><a href="index.html#about">About us</a></li>
   <li><a href="index.html#contact">Contact</a></li>
  </ul>
  <div class="hr">
   <a href="catalogue.html" class="hide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/></svg>e-Catalog</a>
   <a href="tel:{esc(meta['domestic_tel'])}" class="hide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>Call</a>
   <label class="srch" id="srch">
    <button type="button" id="srchToggle" aria-label="Toggle product search" style="background:none;border:0;cursor:pointer;display:flex;align-items:center"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></button>
    <input class="sbox" id="navq" type="search" placeholder="Search products" aria-label="Search products">
   </label>
  </div>
  <button class="burger" id="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav">☰</button>
 </div>
</header>

<main>
<section id="catalogue" style="padding-top:48px">
 <div class="wrap">
  <div style="margin-bottom:24px">
   <a href="index.html#products" class="pill sm crumb">⟵ Back to overview</a>
  </div>
  <div class="sec-h reveal-up">
   <h1 style="font-size:48px">Catalogue 2026–27. <span>Find the right product.</span></h1>
   <div class="sec-actions">
    <a href="{esc(meta['catalogue_pdf'])}" class="pill sm" download>Download full catalogue (PDF)</a>
   </div>
  </div>
  <div class="chips" id="chips">{''.join(chips_html)}</div>
  <div class="subchips" id="subchips" style="display:none"></div>
  <div class="bar">
   <div class="ct" id="count">Showing 1–12 of {len(all_products)} products (Page 1 of {((len(all_products) - 1) // 12) + 1})</div>
   <label class="field">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
    <input id="q" type="search" placeholder="Search by name or model code" aria-label="Search by name or model code">
   </label>
  </div>
  <div class="grid" id="grid">
   {''.join(cards_html)}
  </div>
  <nav class="pager" id="pager" aria-label="Catalogue pagination"></nav>
 </div>
</section>
</main>

<footer>
 <div class="wrap">
  <div class="ftop">
   <div><h5>{esc(meta['company'])}</h5><p>Manufacturer and exporter of hospital furniture under the brand PHIABLE.</p><p>{esc(meta['factory_address'])}, India</p></div>
   <div><h5>Products</h5><div>
     {fprod_html}
   </div></div>
   <div><h5>Company</h5><a href="index.html#about">About us</a><a href="index.html#highlights">Why Phiable</a><a href="index.html#quality">Certifications</a><a href="index.html#dealer">Become a dealer</a><a href="index.html#contact">Contact</a></div>
   <div><h5>Certifications</h5><p>ISO 9001:2015 · ISO 13485:2016</p><p>ISO 14001:2015 · ISO 45001:2018</p><p>CE · MD-5 Licence (CDSCO)</p></div>
  </div>
  <div class="fmid">
   <div class="lk"><a href="index.html#contact">Get a quote</a><a href="catalogue.html">e-Catalog</a><a href="tel:{esc(meta['domestic_tel'])}">{esc(meta['domestic_phone'])}</a><a href="mailto:{esc(meta['email'])}">{esc(meta['email'])}</a></div>
   <div class="soc">
    <a class="circ" href="index.html#contact" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8V6c0-.9.6-1 1-1h2V1h-3c-3 0-4 2.2-4 4.4V8H8v4h2v11h4V12h3l.5-4z"/></svg></a>
    <a class="circ" href="index.html#contact" aria-label="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h3.3l-7.2 8.2L22.5 22h-6.6l-5.2-6.8L4.8 22H1.5l7.7-8.8L1.2 2h6.8l4.7 6.2zm-1.2 18h1.8L7.3 3.9H5.4z"/></svg></a>
    <a class="circ" href="index.html#contact" aria-label="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8zM9.8 15.1V8.9l5.8 3.1z"/></svg></a>
    <a class="circ" href="index.html#contact" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zm6.5 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/></svg></a>
    <a class="circ" href="index.html#contact" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5.5-9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM17 1H7a6 6 0 0 0-6 6v10a6 6 0 0 0 6 6h10a6 6 0 0 0 6-6V7a6 6 0 0 0-6-6zm4 16a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/></svg></a>
   </div>
  </div>
  <div class="fbot">The products shown are intended for hospitals, clinics and healthcare professionals. Specifications are subject to change without notice; some features are optional. Please refer to the PHIABLE 2026–27 catalogue or contact our team for full specifications.<br>© 2026 Premier Healthcare Industries. All rights reserved.</div>
 </div>
</footer>

<div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="mtitle">
 <div class="mbox" id="mbox">
  <button type="button" class="x" onclick="closeM()" aria-label="Close">×</button>
  <div class="mi">
   <div class="mimg-wrap"><img id="mimg" src="" alt=""></div>
   <div class="mthumbs" id="mthumbs" style="display:none"></div>
  </div>
  <div class="mt">
   <div class="code" id="mcode"></div>
   <div class="t" id="mtitle"></div>
   <div class="ms" id="mseries"></div>
   <div id="mspecs"></div>
   <div class="macts">
    <a href="index.html#contact" class="pill solid sm" id="mquote">Request a quote</a>
    <a href="#" class="pill sm" id="mwa" target="_blank" rel="noopener">Enquire on WhatsApp</a>
    <a href="#" class="pill sm" id="mfull">Open product page</a>
   </div>
  </div>
 </div>
</div>

<script src="js/main.js" defer></script>
</body>
</html>
"""
    with open("catalogue.html", "w", encoding="utf-8") as f:
        f.write(catalogue_html)
    print("Generated catalogue.html successfully.")


if __name__ == "__main__":
    main()

