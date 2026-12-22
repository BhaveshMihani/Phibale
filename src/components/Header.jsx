import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const NAV_ITEMS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "flagship", label: "Products", href: "#flagship" },
  { id: "highlights", label: "Why Phiable", href: "#highlights" },
  { id: "dealer", label: "Dealers", href: "#dealer" },
  { id: "quality", label: "Quality", href: "#quality" },
  { id: "about", label: "About us", href: "#about" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  const isCatalogue = location.pathname.startsWith("/catalogue");

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [activeNav, setActiveNav] = useState(isCatalogue ? "flagship" : "home");
  const searchInputRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    if (isCatalogue) {
      setActiveNav("flagship");
    } else if (isHome) {
      setActiveNav("home");
    }
  }, [location.pathname, isCatalogue, isHome]);

  // Scroll-spy on Home page
  useEffect(() => {
    if (!isHome || !("IntersectionObserver" in window)) return;
    const sectionMap = [
      { el: document.getElementById("home"), nav: "home" },
      { el: document.getElementById("flagship"), nav: "flagship" },
      { el: document.getElementById("gem-categories"), nav: "flagship" },
      { el: document.getElementById("products"), nav: "flagship" },
      { el: document.getElementById("highlights"), nav: "highlights" },
      { el: document.getElementById("dealer"), nav: "dealer" },
      { el: document.getElementById("quality"), nav: "quality" },
      { el: document.getElementById("about"), nav: "about" },
      { el: document.getElementById("contact"), nav: "contact" },
    ].filter((item) => item.el);

    if (!sectionMap.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sectionMap.find((s) => s.el === entry.target);
            if (match) setActiveNav(match.nav);
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );
    sectionMap.forEach((s) => obs.observe(s.el));
    return () => obs.disconnect();
  }, [isHome]);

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
    <header>
      <div className="hd">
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
        <ul className={`nav${menuOpen ? " open" : ""}`} id="nav">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`/${item.href}`}
                className={activeNav === item.id ? "on" : ""}
                onClick={(e) => handleNavClick(e, item)}
              >
                {item.label}
              </a>
            </li>
          ))}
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
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          ☰
        </button>
      </div>
    </header>
  );
}

