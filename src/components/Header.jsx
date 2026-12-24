import React, { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCatalogue } from "../context/CatalogueContext.jsx";

const NAV_ITEMS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "flagship", label: "Products", href: "#flagship" },
  { id: "highlights", label: "Why Phiable", href: "#highlights" },
  { id: "dealer", label: "Dealers", href: "#dealer" },
  { id: "quality", label: "Quality", href: "#quality" },
  { id: "events", label: "Events", href: "#events" },
  { id: "about", label: "About us", href: "#about" },
  { id: "contact", label: "Contact", href: "#contact" },
];

const SUBNAV_ITEMS = [
  { id: "home", label: "Overview" },
  { id: "flagship", label: "Flagship" },
  { id: "gem-categories", label: "GeM" },
  { id: "products", label: "Product range" },
  { id: "highlights", label: "Why Phiable" },
  { id: "dealer", label: "Dealers" },
  { id: "quality", label: "Quality" },
  { id: "events", label: "Events" },
  { id: "about", label: "Who we serve" },
  { id: "contact", label: "Contact" },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data } = useCatalogue();
  const seriesList = data?.series || [];
  const totalCount = seriesList.reduce((sum, s) => sum + (s.products ? s.products.length : 0), 0);
  const isHome = location.pathname === "/";
  const isCatalogue = location.pathname.startsWith("/catalogue");

  const [menuOpen, setMenuOpen] = useState(false);
  const [prodMenuOpen, setProdMenuOpen] = useState(false);
  const [mobProdOpen, setMobProdOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [activeNav, setActiveNav] = useState(isCatalogue ? "flagship" : "home");
  const [activeSub, setActiveSub] = useState("home");

  const searchInputRef = useRef(null);
  const drawerCloseRef = useRef(null);
  const subBarRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    if (isCatalogue) {
      setActiveNav("flagship");
    } else if (isHome) {
      setActiveNav("home");
    }
  }, [location.pathname, isCatalogue, isHome]);

  // Body scroll lock + Esc close while mobile drawer is open
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    drawerCloseRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Scroll-spy on Home page (desktop nav + mobile sticky chip bar)
  useEffect(() => {
    if (!isHome || !("IntersectionObserver" in window)) return;
    const sectionMap = [
      { el: document.getElementById("home"), nav: "home", sub: "home" },
      { el: document.getElementById("flagship"), nav: "flagship", sub: "flagship" },
      { el: document.getElementById("gem-categories"), nav: "flagship", sub: "gem-categories" },
      { el: document.getElementById("products"), nav: "flagship", sub: "products" },
      { el: document.getElementById("highlights"), nav: "highlights", sub: "highlights" },
      { el: document.getElementById("dealer"), nav: "dealer", sub: "dealer" },
      { el: document.getElementById("quality"), nav: "quality", sub: "quality" },
      { el: document.getElementById("events"), nav: "events", sub: "events" },
      { el: document.getElementById("about"), nav: "about", sub: "about" },
      { el: document.getElementById("contact"), nav: "contact", sub: "contact" },
    ].filter((item) => item.el);

    if (!sectionMap.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sectionMap.find((s) => s.el === entry.target);
            if (match) {
              setActiveNav(match.nav);
              setActiveSub(match.sub);
            }
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );
    sectionMap.forEach((s) => obs.observe(s.el));
    return () => obs.disconnect();
  }, [isHome]);

  // Auto-scroll active sub-nav chip horizontally WITHOUT interrupting page scroll
  useEffect(() => {
    if (!isHome || !subBarRef.current) return;
    const bar = subBarRef.current;
    const activeChip = bar.querySelector(".sub-chip.on");
    if (!activeChip) return;
    const targetLeft =
      activeChip.offsetLeft - bar.clientWidth / 2 + activeChip.offsetWidth / 2;
    bar.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeSub, isHome]);

  function handleNavClick(e, item) {
    e.preventDefault();
    setMenuOpen(false);
    if (item.id === "flagship" && isCatalogue) {
      navigate("/catalogue");
      return;
    }
    if (!isHome) {
      navigate(`/${item.href}`);
      return;
    }
    const target = document.getElementById(item.id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
      setActiveNav(item.id);
    }
  }

  function handleSubClick(id) {
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSub(id);
    const headerEl = document.querySelector("header");
    const offset = headerEl ? headerEl.getBoundingClientRect().height + 8 : 112;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  function handleSearchToggle() {
    if (!searchOpen) {
      setSearchOpen(true);
      setTimeout(() => searchInputRef.current?.focus(), 60);
    } else if (searchVal.trim()) {
      navigate(`/catalogue?q=${encodeURIComponent(searchVal.trim())}`);
    } else {
      setSearchOpen(false);
    }
  }

  function handleSearchKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      const q = searchVal.trim();
      navigate(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
    } else if (e.key === "Escape") {
      setSearchOpen(false);
    }
  }

  return (
    <>
      <header>
        <div className="hd">
          <div className="brand-lockup">
            <a
              href="/#home"
              className="logo"
              onClick={(e) => {
                e.preventDefault();
                if (isHome) {
                  document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
                } else {
                  navigate("/");
                }
              }}
            >
              <img
                src="/assets/optimized/brand/phiable-logo.webp"
                alt="PHIABLE – Premier Healthcare Industries logo"
                width="654"
                height="222"
              />
            </a>
            <span className="brand-lockup-div" aria-hidden="true" />
            <span className="brand-lockup-txt">
              <span className="brand-lockup-kicker">A Brand Of</span>
              <span className="brand-lockup-name">Premier Healthcare Industries</span>
            </span>
          </div>
          <ul className="nav" id="nav">
            {NAV_ITEMS.map((item) =>
              item.id === "flagship" ? (
                <li
                  key={item.id}
                  className={`nav-dd${prodMenuOpen ? " open" : ""}`}
                  onMouseEnter={() => setProdMenuOpen(true)}
                  onMouseLeave={() => setProdMenuOpen(false)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setProdMenuOpen(false);
                  }}
                >
                  <a
                    href={`/${item.href}`}
                    className={`nav-dd-trigger${activeNav === item.id ? " on" : ""}`}
                    aria-haspopup="menu"
                    aria-expanded={prodMenuOpen}
                    onFocus={() => setProdMenuOpen(true)}
                    onClick={(e) => {
                      setProdMenuOpen(false);
                      handleNavClick(e, item);
                    }}
                  >
                    <span>{item.label}</span>
                    <svg className="nav-dd-chev" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </a>
                  <div className="nav-dd-menu" role="menu" aria-label="Product categories">
                    <div className="nav-dd-grid">
                      {seriesList.map((s) => (
                        <Link
                          key={s.id}
                          to={`/catalogue?series=${encodeURIComponent(s.id)}`}
                          role="menuitem"
                          className="nav-dd-item"
                          onClick={() => setProdMenuOpen(false)}
                        >
                          {s.name}
                        </Link>
                      ))}
                    </div>
                    <div className="nav-dd-foot">
                      <a
                        href="/#flagship"
                        role="menuitem"
                        onClick={(e) => {
                          setProdMenuOpen(false);
                          handleNavClick(e, item);
                        }}
                      >
                        Flagship equipment
                      </a>
                      <Link
                        to="/catalogue"
                        role="menuitem"
                        className="nav-dd-all"
                        onClick={() => setProdMenuOpen(false)}
                      >
                        View full catalogue ({totalCount || 130}) →
                      </Link>
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.id}>
                  <a
                    href={`/${item.href}`}
                    className={activeNav === item.id ? "on" : ""}
                    onClick={(e) => handleNavClick(e, item)}
                  >
                    {item.label}
                  </a>
                </li>
              )
            )}
          </ul>
          <div className="hr">
            <a href="tel:+918851742371" className="hide">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              </svg>
              Call
            </a>
            <label className={`srch${searchOpen ? " open" : ""}`} id="srch">
              <button
                type="button"
                id="srchToggle"
                aria-label="Toggle product search"
                onClick={handleSearchToggle}
                style={{ background: "none", border: 0, cursor: "pointer", display: "flex", alignItems: "center" }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="m15.5 15.5 5 5" />
                </svg>
              </button>
              <input
                ref={searchInputRef}
                className="sbox"
                id="navq"
                type="search"
                placeholder="Search products"
                aria-label="Search products"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
            </label>
          </div>
          <button
            className="burger"
            id="burger"
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobDrawer"
            onClick={() => setMenuOpen(true)}
          >
            ☰
          </button>
        </div>

        {/* Mobile sticky horizontally scrollable section nav tabs */}
        {isHome && (
          <nav className="sub-chips-wrap" aria-label="Page sections">
            <div className="sub-chips" ref={subBarRef}>
              {SUBNAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-label={item.label}
                  className={`sub-chip${activeSub === item.id ? " on" : ""}`}
                  aria-current={activeSub === item.id ? "true" : undefined}
                  onClick={() => handleSubClick(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Slide-in Mobile Drawer */}
      {menuOpen && (
        <div
          className="mob-drawer-backdrop"
          onClick={(e) => e.target === e.currentTarget && setMenuOpen(false)}
        >
          <aside className="mob-drawer" id="mobDrawer" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div className="mob-drawer-head">
              <img
                src="/assets/optimized/brand/phiable-logo.webp"
                alt="PHIABLE"
                style={{ height: 32, width: "auto" }}
              />
              <button
                ref={drawerCloseRef}
                type="button"
                className="mob-drawer-close"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                ×
              </button>
            </div>
            <nav className="mob-drawer-links" aria-label="Mobile menu">
              {NAV_ITEMS.map((item) =>
                item.id === "flagship" ? (
                  <div key={item.id} className={`mob-dd${mobProdOpen ? " open" : ""}`}>
                    <button
                      type="button"
                      className={`mob-dd-btn${activeNav === item.id ? " on" : ""}`}
                      aria-expanded={mobProdOpen}
                      onClick={() => setMobProdOpen((v) => !v)}
                    >
                      <span>{item.label}</span>
                      <svg className="mob-dd-chev" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>
                    {mobProdOpen && (
                      <div className="mob-dd-list">
                        <a
                          href="/#flagship"
                          onClick={(e) => {
                            setMobProdOpen(false);
                            handleNavClick(e, item);
                          }}
                        >
                          Flagship equipment
                        </a>
                        {seriesList.map((s) => (
                          <Link
                            key={s.id}
                            to={`/catalogue?series=${encodeURIComponent(s.id)}`}
                            onClick={() => {
                              setMobProdOpen(false);
                              setMenuOpen(false);
                            }}
                          >
                            {s.name}
                          </Link>
                        ))}
                        <Link
                          to="/catalogue"
                          className="mob-dd-all"
                          onClick={() => {
                            setMobProdOpen(false);
                            setMenuOpen(false);
                          }}
                        >
                          View full catalogue ({totalCount || 130}) →
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <a
                    key={item.id}
                    href={`/${item.href}`}
                    className={activeNav === item.id ? "on" : ""}
                    onClick={(e) => handleNavClick(e, item)}
                  >
                    {item.label}
                  </a>
                )
              )}
            </nav>
            <div className="mob-drawer-foot">
              <Link to="/catalogue" className="pill solid" onClick={() => setMenuOpen(false)}>
                e-Catalog
              </Link>
              <a href="tel:+918851742371" className="pill">
                Call +91 88517 42371
              </a>
              <a
                href="/#contact"
                className="pill"
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(false);
                  if (isHome) document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                  else navigate("/#contact");
                }}
              >
                Get a quote
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
