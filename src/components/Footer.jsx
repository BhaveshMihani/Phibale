import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCatalogue } from "../context/CatalogueContext.jsx";

function FooterGroup({ title, isMobile, children }) {
  const [open, setOpen] = useState(false);

  if (!isMobile) {
    return (
      <div>
        <h5>{title}</h5>
        {children}
      </div>
    );
  }

  return (
    <div className={`f-group${open ? " open" : ""}`}>
      <button
        type="button"
        className="f-group-btn"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{title}</span>
        <span className="f-group-chev" aria-hidden="true">▾</span>
      </button>
      {open && <div className="f-group-body">{children}</div>}
    </div>
  );
}

export default function Footer() {
  const { data } = useCatalogue();
  const seriesList = data?.series || [];
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 680px)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 680px)");
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <footer>
      <div className="wrap">
        <div className="ftop">
          <div className="f-brand">
            <img
              className="f-brand-logo"
              src="/assets/optimized/brand/phiable-logo-white.webp"
              alt="PHIABLE – Higher Standards of Care. Every Day!"
              width="630"
              height="198"
              loading="lazy"
            />
            <h5 className="f-brand-name">Premier Healthcare Industries</h5>
            <p>Manufacturer and exporter of hospital furniture under the brand PHIABLE.</p>
            <p>Pooth Khurd Industrial Area, Bawana, Delhi-110039, India</p>
          </div>
          <FooterGroup title="Products" isMobile={isMobile}>
            <div id="fprod">
              {seriesList.map((s) => (
                <Link key={s.id} to={`/catalogue?series=${encodeURIComponent(s.id)}`}>
                  {s.name}
                </Link>
              ))}
            </div>
          </FooterGroup>
          <FooterGroup title="Company" isMobile={isMobile}>
            <a href="/#about">About us</a>
            <a href="/#highlights">Why Phiable</a>
            <a href="/#quality">Certifications</a>
            <a href="/#dealer">Become a dealer</a>
            <a href="/#contact">Contact</a>
          </FooterGroup>
          <FooterGroup title="Certifications" isMobile={isMobile}>
            <p>ISO 9001:2015 · ISO 13485:2016</p>
            <p>ISO 14001:2015 · ISO 45001:2018</p>
            <p>CE · MD-5 Licence (CDSCO)</p>
          </FooterGroup>
        </div>
        <div className="fmid">
          <div className="lk">
            <a href="/#contact">Get a quote</a>
            <Link to="/catalogue">e-Catalog</Link>
            <a href="tel:+918851742371">+91 88517 42371</a>
            <a href="mailto:contact@premierhealthcare.co.in">contact@premierhealthcare.co.in</a>
          </div>
          <div className="soc">
            <a
              className="circ"
              href="https://www.facebook.com/premier.healthcare.2025?rdid=wvtjKhAWLu6SQgGL&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F15cUYXbmov%2F#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 8V6c0-.9.6-1 1-1h2V1h-3c-3 0-4 2.2-4 4.4V8H8v4h2v11h4V12h3l.5-4z" />
              </svg>
            </a>
            <a
              className="circ"
              href="https://x.com/premier_phiable"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 2h3.3l-7.2 8.2L22.5 22h-6.6l-5.2-6.8L4.8 22H1.5l7.7-8.8L1.2 2h6.8l4.7 6.2zm-1.2 18h1.8L7.3 3.9H5.4z" />
              </svg>
            </a>
            <a
              className="circ"
              href="https://www.youtube.com/@phiable1"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-4.8.5-4.8s0-3.2-.5-4.8zM9.8 15.1V8.9l5.8 3.1z" />
              </svg>
            </a>
            <a
              className="circ"
              href="https://www.linkedin.com/company/premier-healthcare-industries/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zm6.5 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z" />
              </svg>
            </a>
            <a
              className="circ"
              href="https://www.instagram.com/phia.ble/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm5.5-9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM17 1H7a6 6 0 0 0-6 6v10a6 6 0 0 0 6 6h10a6 6 0 0 0 6-6V7a6 6 0 0 0-6-6zm4 16a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
              </svg>
            </a>
          </div>
        </div>
        <div className="fbot">
          The products shown are intended for hospitals, clinics and healthcare professionals. Specifications are
          subject to change without notice; some features are optional. Please refer to the PHIABLE 2026–27 catalogue
          or contact our team for full specifications.<br />© 2026 Premier Healthcare Industries. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
