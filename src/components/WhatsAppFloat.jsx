import React from "react";
import { useLocation } from "react-router-dom";
import { buildWhatsAppUrl } from "../context/CatalogueContext.jsx";

export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/adminproductaddpage")) return null;

  const href = buildWhatsAppUrl(
    "Hello PHIABLE (Premier Healthcare Industries), I would like to enquire about your hospital furniture products."
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="wa-float"
      aria-label="Chat with PHIABLE on WhatsApp"
      title="Chat on WhatsApp"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 11.5a8.5 8.5 0 0 1-12.5 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 20.5 11.5z" />
        <path d="M9.5 8.8c.2-.4.6-.4.9-.2l.9.7c.2.2.3.5.1.8l-.4.6c-.2.2-.1.5.1.8.5.7 1.1 1.4 1.9 1.9.3.2.6.2.8 0l.6-.4c.3-.2.6-.1.8.1l.7.9c.2.3.2.7-.2.9-.7.5-1.6.6-2.5.2-1.7-.7-3.2-2.2-3.9-3.9-.4-.9-.3-1.8.2-2.4z" />
      </svg>
    </a>
  );
}

