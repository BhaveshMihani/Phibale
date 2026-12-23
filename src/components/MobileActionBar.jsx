import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { buildWhatsAppUrl } from "../context/CatalogueContext.jsx";

export default function MobileActionBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(pathname.startsWith("/catalogue"));
  const [kbdOpen, setKbdOpen] = useState(false);

  useEffect(() => {
    const isFormEl = (el) => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
    const onFocusIn = (e) => {
      if (isFormEl(e.target)) setKbdOpen(true);
    };
    const onFocusOut = () => {
      window.setTimeout(() => {
        if (!isFormEl(document.activeElement)) setKbdOpen(false);
      }, 120);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  useEffect(() => {
    if (pathname.startsWith("/adminproductaddpage")) {
      setVisible(false);
      return;
    }
    if (pathname.startsWith("/catalogue")) {
      setVisible(true);
      return;
    }
    function onScroll() {
      const hero = document.getElementById("top");
      const threshold = hero ? Math.max(180, hero.offsetHeight - 40) : 260;
      setVisible(window.scrollY > threshold);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (pathname.startsWith("/adminproductaddpage")) return null;

  const waHref = buildWhatsAppUrl(
    "Hello PHIABLE (Premier Healthcare Industries), I would like to enquire about your hospital furniture products."
  );

  function handleQuote(e) {
    e.preventDefault();
    if (pathname === "/") {
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#contact");
    }
  }

  return (
    <nav className={`mob-bar${visible && !kbdOpen ? " show" : ""}`} aria-label="Quick contact actions">
      <a href="tel:+918851742371" className="mob-bar-btn">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
        </svg>
        <span>Call</span>
      </a>
      <a href={waHref} target="_blank" rel="noopener noreferrer" className="mob-bar-btn mob-bar-wa">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.5 11.5a8.5 8.5 0 0 1-12.5 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 20.5 11.5z" />
          <path d="M9.5 8.8c.2-.4.6-.4.9-.2l.9.7c.2.2.3.5.1.8l-.4.6c-.2.2-.1.5.1.8.5.7 1.1 1.4 1.9 1.9.3.2.6.2.8 0l.6-.4c.3-.2.6-.1.8.1l.7.9c.2.3.2.7-.2.9-.7.5-1.6.6-2.5.2-1.7-.7-3.2-2.2-3.9-3.9-.4-.9-.3-1.8.2-2.4z" />
        </svg>
        <span>WhatsApp</span>
      </a>
      <a href="/#contact" onClick={handleQuote} className="mob-bar-btn mob-bar-primary">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 4h16v12H7l-3 3V4z" />
        </svg>
        <span>Get quote</span>
      </a>
    </nav>
  );
}

