import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import Modal from "../components/Modal.jsx";
import CustomSelect from "../components/CustomSelect.jsx";
import { useCatalogue, buildWhatsAppUrl, resolveImg } from "../context/CatalogueContext.jsx";
import { useScrollReveal } from "../hooks/useScrollReveal.js";

const ENQUIRY_TYPES = [
  "Purchase enquiry",
  "Bulk / tender requirement",
  "Dealership enquiry",
  "Export enquiry",
  "OEM / custom project",
];

const WHY_ITEMS = [
  {
    id: "why-factory",
    title: "Own factory, direct pricing",
    body: "Every PHIABLE product is made at our 20,000+ sq ft production unit in Bawana, Delhi, and shipped directly to you, with no middlemen in between.",
    src: "/assets/optimized/brand/why-1-factory.webp",
    alt: "PHIABLE hospital furniture manufacturing floor with rows of electric bed frames",
    fit: "cover",
    w: 1200,
    h: 900,
  },
  {
    id: "why-oem",
    title: "OEM and custom projects",
    body: "Our in-house R&D team develops custom designs, finishes and specifications for hospitals, tenders and OEM partners.",
    src: "/assets/optimized/brand/why-2-oem.webp",
    alt: "Engineers reviewing custom hospital bed CAD design and component prototypes",
    fit: "cover",
    w: 1200,
    h: 900,
  },
  {
    id: "why-turnkey",
    title: "Turnkey hospital furnishing",
    body: "From ICU and wards to operation theatres, emergency and waiting areas, we can furnish an entire facility from a single range of more than 25 product categories.",
    src: "/assets/optimized/brand/why-3-turnkey.webp",
    alt: "Fully furnished modern ICU suite with electric bed, bedside locker, IV stand and table",
    fit: "cover",
    w: 1200,
    h: 900,
  },
  {
    id: "why-gem",
    title: "Listed on GeM",
    body: "A wide selection of PHIABLE beds, tables, trolleys and OT lights is available to government buyers through the Government e-Marketplace.",
    src: "/assets/optimized/brand/why-4-gem.webp",
    alt: "Hospital procurement conference room overlooking a modern ward corridor",
    fit: "cover",
    w: 1200,
    h: 900,
  },
  {
    id: "why-export",
    title: "Export ready",
    body: "Beyond our pan-India sales network, PHIABLE products are supplied through dealers and export partners in Nepal, Bhutan and South Africa.",
    src: "/assets/optimized/brand/why-5-export.webp",
    alt: "Export-ready hospital beds shrink-wrapped and crated on pallets for global dispatch",
    fit: "cover",
    w: 1200,
    h: 900,
  },
];

const GEM_CATEGORIES = [
  {
    name: "ICU Bed (V2)",
    icon: (
      <>
        <path d="M3 16h18v-2a2 2 0 0 0-2-2h-4l-2.5-3.5a1.5 1.5 0 0 0-1.2-.6H6v4.1" />
        <path d="M3 7v11M21 11v7M6 12h6M7 18v2M17 18v2" />
        <circle cx="7" cy="20.5" r=".7" />
        <circle cx="17" cy="20.5" r=".7" />
      </>
    ),
  },
  {
    name: "Patient Bed (Fowler)",
    icon: (
      <>
        <path d="M3 16h18M3 9v9M21 12v6" />
        <path d="M5 12l4-2.5 4 2.5 3-1.5 3 1.5" />
        <path d="M6 16v2M18 16v2" />
      </>
    ),
  },
  {
    name: "Patient Bed (Semi Fowler)",
    icon: (
      <>
        <path d="M3 16h18M3 9v9M21 13v5" />
        <path d="M5 12l4-2.5 5 2.5h5" />
        <path d="M6 16v2M18 16v2" />
      </>
    ),
  },
  {
    name: "Paediatric Patient Bed for ICU and HDU",
    icon: (
      <>
        <rect x="4" y="9" width="16" height="7" rx="1" />
        <path d="M4 7v12M20 7v12M8 9v7M12 9v7M16 9v7" />
      </>
    ),
  },
  {
    name: "Treatment Couch (V2)",
    icon: (
      <>
        <path d="M3 13l4-2.5h13a1 1 0 0 1 1 1V14H3v-1z" />
        <path d="M6 14v5M18 14v5M9 17h6" />
      </>
    ),
  },
  {
    name: "Emergency Recovery Trolley (V2)",
    icon: (
      <>
        <path d="M3 13h16M5 10h12" />
        <path d="M7 13l3 4h6l2-4" />
        <path d="M19 6v7M18 6h2" />
        <circle cx="8" cy="19" r="1.5" />
        <circle cx="16" cy="19" r="1.5" />
      </>
    ),
  },
  {
    name: "Ceiling OT Light (V2)",
    icon: (
      <>
        <path d="M12 3v3M8 6h8l2 4H6l2-4z" />
        <path d="M7 10a5 5 0 0 0 10 0" />
        <path d="M8 17l-1.5 3M12 17v3.5M16 17l1.5 3" />
      </>
    ),
  },
  {
    name: "Delivery Bed (V2)",
    icon: (
      <>
        <path d="M3 14h11l4-2v2h3" />
        <path d="M5 14l2-3h5" />
        <path d="M14 14v-3l2-1.5" />
        <path d="M7 14v5M16 14v5" />
      </>
    ),
  },
  {
    name: "Operating Table (V2)",
    icon: (
      <>
        <path d="M3 11h18M7 11l2-2h6l2 2" />
        <path d="M12 11v8M7 19h10" />
        <circle cx="12" cy="14.5" r=".8" />
      </>
    ),
  },
  {
    name: "Blood Donor Couch (V2)",
    icon: (
      <>
        <path d="M4 9l3 6h8l4 3" />
        <path d="M7 12h6" />
        <path d="M9 15v4M15 16v3M7 19h10" />
        <path d="M18 6c0 1.4-1.5 2.5-1.5 2.5S15 7.4 15 6a1.5 1.5 0 0 1 3 0z" />
      </>
    ),
  },
];

export default function HomePage() {
  const { data, allProducts } = useCatalogue();
  const location = useLocation();

  const [flagshipIdx, setFlagshipIdx] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [whyIdx, setWhyIdx] = useState(0);
  const galTrackRef = React.useRef(null);
  const accBtnRefs = React.useRef([]);
  const whyScrollLockRef = React.useRef(false);
  const [modalProd, setModalProd] = useState(null);
  const [modalCert, setModalCert] = useState(null);

  const [formType, setFormType] = useState(ENQUIRY_TYPES[0]);
  const [formMsg, setFormMsg] = useState("");
  const [okUrl, setOkUrl] = useState("");

  useScrollReveal([data]);

  // Handle ?quote=... and #hash scrolling on arrival
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const quote = params.get("quote");
    if (quote) setFormMsg(quote);
    if (location.hash) {
      const id = location.hash.slice(1);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    }
  }, [location]);

  function openByCode(code) {
    const prod = allProducts.find((p) => p.code === code || p.slug === code);
    if (prod) {
      setModalCert(null);
      setModalProd(prod);
    }
  }

  function prefill(text) {
    setFormMsg(text);
    setTimeout(() => {
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    }, 40);
  }

  function handleEnquirySubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const lines = [
      "Hello PHIABLE (Premier Healthcare Industries),",
      `Enquiry Type: ${formType}`,
      `Name: ${fd.get("name") || ""}`,
      fd.get("org") ? `Hospital / Organisation: ${fd.get("org")}` : "",
      `Phone: ${fd.get("phone") || ""}`,
      fd.get("email") ? `Email: ${fd.get("email")}` : "",
      fd.get("city") ? `City / Country: ${fd.get("city")}` : "",
      formMsg ? `Products & Quantity: ${formMsg}` : "",
    ].filter(Boolean);

    const url = buildWhatsAppUrl(lines.join("\n"));
    setOkUrl(url);
    window.open(url, "_blank", "noopener");
  }

  const seriesList = data?.series || [];
  const certsList = (data?.certificates || []).slice(0, 6);
  function selectWhy(idx) {
    setWhyIdx(idx);
    const track = galTrackRef.current;
    if (!track) return;
    const w = track.clientWidth;
    if (w > 0) {
      whyScrollLockRef.current = true;
      track.scrollTo({ left: idx * w, behavior: "smooth" });
      window.setTimeout(() => {
        whyScrollLockRef.current = false;
      }, 360);
    }
  }

  function handleGalScroll() {
    if (whyScrollLockRef.current) return;
    const track = galTrackRef.current;
    if (!track || !track.clientWidth) return;
    const next = Math.round(track.scrollLeft / track.clientWidth);
    if (next >= 0 && next < WHY_ITEMS.length && next !== whyIdx) {
      setWhyIdx(next);
    }
  }

  function handleAccKeyDown(e, idx) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      accBtnRefs.current[(idx + 1) % WHY_ITEMS.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      accBtnRefs.current[(idx - 1 + WHY_ITEMS.length) % WHY_ITEMS.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      accBtnRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      accBtnRefs.current[WHY_ITEMS.length - 1]?.focus();
    }
  }

  return (
    <>
      <Header />
      <main>
        <div id="home">
          <div className="hero" id="top">
            <div className="wrap">
              <h1 className="reveal-up">
                PHIABLE. <span>Hospital furniture built to higher standards of care.</span>
              </h1>
              <p className="lead reveal-up" style={{ transitionDelay: "80ms" }}>
                GeM OEM Registered Manufacturer, serving hospitals and government healthcare institutions.
              </p>
              <div className="acts reveal-up" style={{ transitionDelay: "140ms" }}>
                <a href="#flagship" className="pill solid">Explore the range</a>
                <a href="#contact" className="pill">Request a quote</a>
              </div>
            </div>
          </div>

          <div className="show" id="overview">
            <div className="img cover">
              <img
                className="reveal-zoom"
                src="/assets/optimized/brand/hero-cover-icu-room.webp"
                alt="PHIABLE electric ICU bed in a modern hospital room"
                width="1659"
                height="1451"
              />
            </div>
            <div className="wrap" style={{ width: "100%" }}>
              <div className="card reveal-left">
                <div className="t">
                  Engineered for Healthcare. <span>Built on Trust.</span>
                </div>
                <p>
                  Premier Healthcare Industries is an Indian manufacturer and exporter of high-quality hospital
                  furniture, OT tables and OT lights. With a commitment to quality, innovation and reliability, we
                  deliver thoughtfully engineered healthcare solutions designed to enhance patient comfort, support
                  medical professionals and improve healthcare environments.
                </p>
                <p style={{ marginTop: 14 }}>
                  As a GeM Registered OEM, we serve hospitals, clinics, healthcare institutions and government
                  organizations with dependable, quality-driven products.
                </p>
              </div>
            </div>
            <div className="dots" aria-hidden="true">
              <i className="on"></i>
              <i></i>
              <i></i>
              <i></i>
              <i></i>
            </div>
          </div>
        </div>

        {/* FLAGSHIP CAROUSEL */}
        <section
          className="flagship-sec"
          id="flagship"
          aria-label="Flagship products"
          aria-roledescription="carousel"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX;
            const diff = endX - touchStartX;
            if (Math.abs(diff) > 40) setFlagshipIdx((i) => (i + 1) % 2);
            setTouchStartX(null);
          }}
          onKeyDown={(e) => {
            if (!e.target.closest(".flagship-controls")) return;
            if (e.key === "ArrowLeft") setFlagshipIdx((i) => (i + 1) % 2);
            if (e.key === "ArrowRight") setFlagshipIdx((i) => (i + 1) % 2);
          }}
        >
          <div className="wrap">
            <div className="flagship-top">
              <span className="flagship-eyebrow">Flagship equipment</span>
              <div className="flagship-controls">
                <span className="flagship-count" id="flagshipCount" aria-live="polite">
                  {flagshipIdx + 1} / 2
                </span>
                <button
                  type="button"
                  className="flagship-nav-btn"
                  id="flagshipPrev"
                  aria-label="Previous flagship product"
                  onClick={() => setFlagshipIdx((i) => (i + 1) % 2)}
                >
                  &#8249;
                </button>
                <div className="flagship-dots" role="tablist" aria-label="Flagship product slides">
                  <button
                    type="button"
                    className={`flagship-dot${flagshipIdx === 0 ? " on" : ""}`}
                    role="tab"
                    aria-selected={flagshipIdx === 0}
                    aria-controls="panel-phi101"
                    aria-label="PHI-101 Electric ICU Bed"
                    onClick={() => setFlagshipIdx(0)}
                  />
                  <button
                    type="button"
                    className={`flagship-dot${flagshipIdx === 1 ? " on" : ""}`}
                    role="tab"
                    aria-selected={flagshipIdx === 1}
                    aria-controls="panel-phi101d"
                    aria-label="PHI-101D Electric Dialysis Bed"
                    onClick={() => setFlagshipIdx(1)}
                  />
                </div>
                <button
                  type="button"
                  className="flagship-nav-btn"
                  id="flagshipNext"
                  aria-label="Next flagship product"
                  onClick={() => setFlagshipIdx((i) => (i + 1) % 2)}
                >
                  &#8250;
                </button>
              </div>
            </div>

            <div
              className={`flagship-panel${flagshipIdx === 0 ? " on" : ""}`}
              id="panel-phi101"
              role="tabpanel"
              aria-label="PHI-101 Electric ICU Bed"
              hidden={flagshipIdx !== 0}
            >
              <div className="flagship-media">
                <img
                  id="flag"
                  src="/assets/optimized/products/electric-icu-bed-with-embedded-controls-phi-101.webp"
                  alt="Electric ICU Bed with Embedded Controls (PHI-101)"
                  width="712"
                  height="518"
                  decoding="async"
                />
              </div>
              <div className="flagship-info">
                <div className="code">PHI-101 · High-end electric ICU bed</div>
                <h2 className="flagship-title">
                  Advanced care. <span>Electric ICU bed with embedded controls</span>
                </h2>
                <ul className="chk">
                  <li>4 linear actuators with control box, handset and attendant control panel</li>
                  <li>Hi-Low, backrest, knee rest, Trendelenburg / reverse Trendelenburg</li>
                  <li>One-button electric CPR and one-touch chair position</li>
                  <li>4-section ABS side rails with embedded controls and angle indicator</li>
                  <li>125 mm central-locking ABS castors</li>
                </ul>
                <div className="flagship-acts">
                  <button type="button" className="pill solid sm" onClick={() => openByCode("PHI-101")}>
                    View product
                  </button>
                  <a
                    href="#contact"
                    className="pill sm"
                    onClick={() => prefill("PHI-101 – Electric ICU Bed with Embedded Controls")}
                  >
                    Request a quote
                  </a>
                </div>
              </div>
            </div>

            <div
              className={`flagship-panel${flagshipIdx === 1 ? " on" : ""}`}
              id="panel-phi101d"
              role="tabpanel"
              aria-label="PHI-101D Electric Dialysis Bed"
              hidden={flagshipIdx !== 1}
            >
              <div className="flagship-media">
                <img
                  id="dial"
                  src="/assets/optimized/products/electric-dialysis-bed-phi-101d.webp"
                  alt="Electric Dialysis Bed (PHI-101D)"
                  width="754"
                  height="864"
                  loading="lazy"
                />
              </div>
              <div className="flagship-info">
                <div className="code">PHI-101D · Electric dialysis bed</div>
                <h2 className="flagship-title">
                  Comfort, positioned. <span>Built for long dialysis sessions</span>
                </h2>
                <ul className="chk">
                  <li>4 motors, 6 functions, including cardiac chair position</li>
                  <li>Trendelenburg and reverse Trendelenburg via hand remote</li>
                  <li>Manual CPR lever on both sides for emergencies</li>
                  <li>Two-section ABS foldable side rails with locking</li>
                </ul>
                <div className="flagship-acts">
                  <button type="button" className="pill solid sm" onClick={() => openByCode("PHI-101D")}>
                    View product
                  </button>
                  <a href="#contact" className="pill sm" onClick={() => prefill("PHI-101D – Electric Dialysis Bed")}>
                    Request a quote
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* GEM CATEGORIES */}
        <section className="gem-sec" id="gem-categories">
          <div className="wrap">
            <div className="sec-h reveal-up">
              <div>
                <span className="gem-badge">GeM Registered OEM</span>
                <h2>
                  40+ Product Categories. <span>Available on Government e-Marketplace.</span>
                </h2>
                <p className="gem-sub">Featured categories listed on Government e-Marketplace (GeM):</p>
              </div>
            </div>
            <div className="gem-grid">
              {GEM_CATEGORIES.map((cat, idx) => (
                <div key={cat.name} className="gem-card reveal-pop" style={{ transitionDelay: `${idx * 45}ms` }}>
                  <div className="gem-ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24">{cat.icon}</svg>
                  </div>
                  <h3>{cat.name}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRODUCT RANGE */}
        <section id="products">
          <div className="wrap">
            <div className="sec-h reveal-up">
              <h2>
                Product range. <span>{seriesList.length || 10} series, one standard of quality.</span>
              </h2>
            </div>
            <div className="tiles" id="tiles">
              {seriesList.map((s, idx) => {
                const rep = s.products && s.products[0];
                const imgSrc = s.image
                  ? resolveImg(s.image)
                  : rep
                  ? resolveImg(rep.image)
                  : "/assets/optimized/products/electric-icu-bed-with-embedded-controls-phi-101.webp";
                return (
                  <Link
                    key={s.id}
                    to={`/catalogue?series=${encodeURIComponent(s.id)}`}
                    className="tile reveal-pop"
                    style={{ transitionDelay: `${Math.min(idx * 60, 300)}ms` }}
                    data-series={s.id}
                  >
                    <div className="ph">
                      <img
                        src={imgSrc}
                        alt={s.name}
                        width={rep?.width || 712}
                        height={rep?.height || 518}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <h3>{s.name}</h3>
                    <small>{s.description}</small>
                    <div className="ar">
                      <span>{(s.products || []).length} products</span>
                      <span aria-hidden="true">→</span>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="more">
              <Link to="/catalogue" className="pill solid">
                View full catalogue ({allProducts.length || 130} products)
              </Link>
            </div>
          </div>
        </section>

        <hr className="rule" />

        {/* WHY PHIABLE */}
        <section id="highlights">
          <div className="wrap">
            <div className="sec-h reveal-up">
              <h2>
                Why Phiable. <span>Manufacturer-direct, from design to delivery.</span>
              </h2>
            </div>
            <div className="hl">
              <div className="gal reveal-zoom">
                <div
                  className="gal-track"
                  ref={galTrackRef}
                  onScroll={handleGalScroll}
                  role="region"
                  aria-label="Why Phiable highlights gallery"
                >
                  {WHY_ITEMS.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`gal-slide${item.fit === "cover" ? " is-cover" : ""}${idx === whyIdx ? " is-active" : ""}`}
                    >
                      <img
                        src={item.src}
                        alt={item.alt}
                        width={item.w}
                        height={item.h}
                        loading={idx === 0 ? "eager" : "lazy"}
                        decoding="async"
                      />
                    </div>
                  ))}
                </div>
                <div className="gal-dots" role="tablist" aria-label="Select highlight image">
                  {WHY_ITEMS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`gal-dot${idx === whyIdx ? " on" : ""}`}
                      role="tab"
                      aria-selected={idx === whyIdx}
                      aria-label={`Show ${item.title}`}
                      onClick={() => selectWhy(idx)}
                    >
                      <span aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="acc reveal-right">
                {WHY_ITEMS.map((item, idx) => {
                  const isOpen = idx === whyIdx;
                  return (
                    <div
                      key={item.id}
                      className={`acc-item${isOpen ? " open" : ""}`}
                    >
                      <button
                        ref={(el) => {
                          accBtnRefs.current[idx] = el;
                        }}
                        type="button"
                        id={`acc-btn-${item.id}`}
                        className="acc-btn"
                        aria-expanded={isOpen}
                        aria-controls={`acc-panel-${item.id}`}
                        onClick={() => selectWhy(idx)}
                        onKeyDown={(e) => handleAccKeyDown(e, idx)}
                      >
                        <span>{item.title}</span>
                        <span className="acc-chev" aria-hidden="true" />
                      </button>
                      <div
                        id={`acc-panel-${item.id}`}
                        className="acc-panel"
                        role="region"
                        aria-labelledby={`acc-btn-${item.id}`}
                      >
                        <div className="acc-panel-inner">
                          <div className="acc-in">{item.body}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* DEALERS */}
        <div className="band" id="dealer">
          <div className="wrap">
            <div className="bandcard">
              <div className="ph">
                <img
                  className="reveal-zoom"
                  src="/assets/optimized/brand/dealer-partnership-1000w.webp"
                  alt="PHIABLE team member shaking hands with a dealer partner"
                  width="1000"
                  height="666"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="tx reveal-right">
                <div className="new">
                  <b>Open</b>Dealer network
                </div>
                <div className="t">Become a PHIABLE Dealer</div>
                <p>
                  Partner with a hospital furniture manufacturer. Get factory-direct pricing, OEM support and a full
                  range of 130+ products, across India and abroad.
                </p>
                <div className="dealer-perks">
                  <div className="dealer-perk reveal-pop" style={{ transitionDelay: "0ms" }}>
                    <span className="dp-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
                        <path d="M3 8l9 5 9-5M12 13v8" />
                      </svg>
                    </span>
                    <span>130+ Hospital Products</span>
                  </div>
                  <div className="dealer-perk reveal-pop" style={{ transitionDelay: "60ms" }}>
                    <span className="dp-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M9 15l6-6" />
                        <circle cx="9.5" cy="9.5" r=".7" />
                        <circle cx="14.5" cy="14.5" r=".7" />
                      </svg>
                    </span>
                    <span>Competitive Dealer Pricing</span>
                  </div>
                  <div className="dealer-perk reveal-pop" style={{ transitionDelay: "120ms" }}>
                    <span className="dp-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M11 17l2 2a2 2 0 0 0 3-3l-2-2" />
                        <path d="M14 14l2 2a2 2 0 0 0 3-3l-4-4a3 3 0 0 0-4 0L9 11a2 2 0 0 1-3-3l2-2" />
                        <path d="M3 10l4 4" />
                      </svg>
                    </span>
                    <span>OEM and Manufacturing Support</span>
                  </div>
                  <div className="dealer-perk reveal-pop" style={{ transitionDelay: "180ms" }}>
                    <span className="dp-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                      </svg>
                    </span>
                    <span>Pan-India Business Network</span>
                  </div>
                  <div className="dealer-perk reveal-pop" style={{ transitionDelay: "240ms" }}>
                    <span className="dp-ico" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
                        <path d="M4 13a2 2 0 0 0 2 2h1v-4H6a2 2 0 0 0-2 2zM20 13a2 2 0 0 1-2 2h-1v-4h1a2 2 0 0 1 2 2z" />
                        <path d="M18 15v2a3 3 0 0 1-3 3h-2" />
                      </svg>
                    </span>
                    <span>Dedicated Dealer Assistance</span>
                  </div>
                </div>
                <a
                  href="#contact"
                  className="pill"
                  onClick={() => setFormType("Dealership enquiry")}
                >
                  Apply for dealership
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* QUALITY & CERTIFICATES */}
        <section id="quality">
          <div className="wrap">
            <div className="sec-h reveal-up">
              <h2>
                Certified quality. <span>Trusted performance.</span>
              </h2>
              <p style={{ maxWidth: 440, fontSize: 15 }}>
                ISO 13485 (NABCB), ISO 9001 (NABCB), ISO 45001:2018, ISO 14001:2015, CDSCO and IEC: standards that
                reflect our commitment to quality, safety and reliability.
              </p>
            </div>
            <div className="facts">
              <div className="fact reveal-up">
                <b>10+</b>
                <span>Years in research, design and production</span>
              </div>
              <div className="fact reveal-up" style={{ transitionDelay: "60ms" }}>
                <b>500+</b>
                <span>Successful projects delivered</span>
              </div>
              <div className="fact reveal-up" style={{ transitionDelay: "120ms" }}>
                <b>100+</b>
                <span>Healthcare organisations served</span>
              </div>
              <div className="fact reveal-up" style={{ transitionDelay: "180ms" }}>
                <b>20+</b>
                <span>Quality certifications and safety standards</span>
              </div>
            </div>
            <div className="certs" id="certs" style={{ marginTop: 48 }}>
              {certsList.map((c, idx) => (
                <button
                  key={c.image}
                  type="button"
                  className="cert reveal-pop"
                  style={{ transitionDelay: `${idx * 60}ms` }}
                  onClick={() => {
                    setModalProd(null);
                    setModalCert({ src: c.image, title: c.title });
                  }}
                >
                  <div className="im">
                    <img src={resolveImg(c.image)} alt={c.title} loading="lazy" decoding="async" />
                  </div>
                  <p>{c.title}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* WHO WE SERVE */}
        <section id="about" style={{ background: "#fff" }}>
          <div className="wrap">
            <div className="sec-h reveal-up">
              <h2>
                Who we serve. <span>Healthcare institutions across India and beyond.</span>
              </h2>
            </div>
            <div className="serve">
              <div className="sv reveal-pop">
                <div className="sv-ico">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 21h18" />
                    <path d="M5 21V8l7-4 7 4v13" />
                    <path d="M9 21v-4h6v4" />
                    <path d="M12 8v4M10 10h4" />
                    <path d="M5 12H3v9M19 12h2v9" />
                  </svg>
                </div>
                <h3>Corporate hospitals</h3>
              </div>
              <div className="sv reveal-pop" style={{ transitionDelay: "60ms" }}>
                <div className="sv-ico">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 10L12 5 2 10l10 5 10-5z" />
                    <path d="M6 12v5c0 2 2.7 3 6 3s6-1 6-3v-5" />
                    <path d="M22 10v6" />
                  </svg>
                </div>
                <h3>Medical colleges</h3>
              </div>
              <div className="sv reveal-pop" style={{ transitionDelay: "120ms" }}>
                <div className="sv-ico">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 21h18M4 18h16M12 3L3 8h18l-9-5z" />
                    <path d="M6 8v10M10 8v10M14 8v10M18 8v10" />
                  </svg>
                </div>
                <h3>Government hospitals</h3>
              </div>
              <div className="sv reveal-pop" style={{ transitionDelay: "180ms" }}>
                <div className="sv-ico">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 18h8" />
                    <path d="M3 21h18" />
                    <path d="M14 21a7 7 0 0 0 0-14h-1" />
                    <path d="M9 14h2" />
                    <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
                    <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
                  </svg>
                </div>
                <h3>Research institutes</h3>
              </div>
              <div className="sv reveal-pop" style={{ transitionDelay: "240ms" }}>
                <div className="sv-ico">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    <path d="M12 7v6M9 10h6" />
                  </svg>
                </div>
                <h3>Nursing homes and charitable institutions</h3>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact">
          <div className="wrap">
            <div className="sec-h reveal-up">
              <h2>
                For contacting us. <span>We respond within one working day.</span>
              </h2>
            </div>
            <div className="ct-grid">
              <div className="addr reveal-left">
                <div className="blk">
                  <small>Sales office</small>
                  <a
                    className="v"
                    href="https://maps.google.com/?q=C-10+Sector-15+Rohini+Delhi+110089"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    C-10, Sector-15, Rohini, Delhi-110089
                  </a>
                </div>
                <div className="blk">
                  <small>Factory</small>
                  <a
                    className="v"
                    href="https://maps.google.com/?q=154/592+Firni+Road+Pooth+Khurd+Industrial+Area+Bawana+Delhi+110039"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    154/592, Firni Road, Pooth Khurd Industrial Area, Bawana, Delhi-110039
                  </a>
                </div>
                <div className="blk">
                  <small>Domestic division</small>
                  <a className="v" href="tel:+918851742371">+91 88517 42371</a>
                </div>
                <div className="blk">
                  <small>Export division</small>
                  <a className="v" href="tel:+918920899328">+91 89208 99328</a>
                </div>
                <div className="blk">
                  <small>Factory phone</small>
                  <a className="v" href="tel:+917838422926">+91 78384 22926</a>
                </div>
                <div className="blk">
                  <small>Email</small>
                  <a className="v" href="mailto:contact@premierhealthcare.co.in">
                    contact@premierhealthcare.co.in
                  </a>
                </div>
              </div>
              <form className="q reveal-right" id="enquiryForm" onSubmit={handleEnquirySubmit}>
                <div className="t">Request a quote</div>
                <label>
                  Name
                  <input name="name" type="text" autoComplete="name" required />
                </label>
                <label>
                  Hospital / organisation
                  <input name="org" type="text" autoComplete="organization" />
                </label>
                <label>
                  Phone
                  <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required />
                </label>
                <label>
                  Email
                  <input name="email" type="email" inputMode="email" autoComplete="email" />
                </label>
                <label>
                  Enquiry type
                  <CustomSelect
                    id="ftype"
                    name="type"
                    options={ENQUIRY_TYPES}
                    value={formType}
                    onChange={setFormType}
                  />
                </label>
                <label>
                  City / country
                  <input name="city" />
                </label>
                <label className="full">
                  Products and quantity
                  <textarea
                    id="fmsg"
                    name="msg"
                    placeholder="e.g. FC-11001 Electric ICU Bed 5-Function Prime × 10"
                    value={formMsg}
                    onChange={(e) => setFormMsg(e.target.value)}
                  />
                </label>
                <div className="f-acts">
                  <button className="pill solid" type="submit">
                    Send enquiry via WhatsApp
                  </button>
                </div>
                {okUrl && (
                  <div className="ok" id="ok" role="status" aria-live="polite" style={{ display: "block" }}>
                    Opening WhatsApp with your enquiry details. If it did not open automatically,{" "}
                    <a
                      href={okUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--blue)", textDecoration: "underline" }}
                    >
                      click here to send on WhatsApp
                    </a>
                    .
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Modal
        product={modalProd}
        cert={modalCert}
        onClose={() => {
          setModalProd(null);
          setModalCert(null);
        }}
        onQuote={prefill}
      />
    </>
  );
}

