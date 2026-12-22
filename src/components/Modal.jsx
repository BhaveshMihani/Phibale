import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCatalogue, buildWhatsAppUrl, resolveImg } from "../context/CatalogueContext.jsx";

const GENERIC_RE = /^(finish\s*:|holder for urine bag|sitting position adjustable|framework made of crca|4 section mattress|four section crca)/i;

export default function Modal({ product, cert, onClose, onQuote }) {
  const { data } = useCatalogue();
  const navigate = useNavigate();
  const isOpen = Boolean(product || cert);
  const [activeThumb, setActiveThumb] = useState(0);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    setActiveThumb(0);
  }, [product, cert]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  if (cert) {
    return (
      <div className="modal on" id="modal" role="dialog" aria-modal="true" aria-label={cert.title} onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="mbox only" id="mbox">
          <button ref={closeBtnRef} type="button" className="x" onClick={onClose} aria-label="Close">×</button>
          <div className="mi">
            <div className="mimg-wrap">
              <img id="mimg" src={resolveImg(cert.src)} alt={cert.title} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const sObj = data?.series?.find((s) => s.id === product.series);
  const views =
    product.code === "PHI-101" && data?.brand?.acp && data?.brand?.castor
      ? [
          { src: product.image, alt: product.name },
          data.brand.acp,
          data.brand.castor,
        ]
      : [{ src: product.image, alt: `${product.name}${product.code ? ` (${product.code})` : ""}` }];

  const currentView = views[activeThumb] || views[0];

  const badges = [];
  if (product.motors) badges.push(`${product.motors} Motors`);
  if (product.cranks) badges.push(`${product.cranks} Cranks`);
  if (product.functions) badges.push(`${product.functions} Functions`);

  const rawDesc = Array.isArray(product.description) ? product.description : [];
  const distinct = rawDesc.filter((d) => !GENERIC_RE.test(String(d).trim()));
  const highlights = (distinct.length ? distinct : rawDesc).slice(0, 4);

  const techRows = Array.isArray(product.technical_data) ? product.technical_data.slice(0, 4) : [];
  const label = product.code ? `${product.code} – ${product.name}` : product.name;

  function handleQuote(e) {
    e.preventDefault();
    onClose();
    if (onQuote) {
      onQuote(label);
    } else {
      navigate(`/?quote=${encodeURIComponent(label)}#contact`);
    }
  }

  return (
    <div className="modal on" id="modal" role="dialog" aria-modal="true" aria-labelledby="mtitle" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mbox" id="mbox">
        <button ref={closeBtnRef} type="button" className="x" onClick={onClose} aria-label="Close">×</button>
        <div className="mi">
          <div className="mimg-wrap">
            <img id="mimg" src={resolveImg(currentView.src)} alt={currentView.alt} />
          </div>
          {views.length > 1 && (
            <div className="mthumbs" id="mthumbs">
              {views.map((v, i) => (
                <button
                  key={v.src}
                  type="button"
                  className={i === activeThumb ? "on" : ""}
                  onClick={() => setActiveThumb(i)}
                  aria-label={`View ${i + 1}`}
                >
                  <img src={resolveImg(v.src)} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="mt">
          <div className="code" id="mcode">
            {product.code ? `${product.code} · ${product.subgroup || ""}` : product.subgroup}
          </div>
          <div className="t" id="mtitle">{product.name}</div>
          <div className="ms" id="mseries">{sObj ? sObj.name : product.series}</div>
          <div id="mspecs">
            {badges.length > 0 && (
              <div className="mbadges">
                {badges.map((b) => (
                  <span key={b} className="mbadge">{b}</span>
                ))}
              </div>
            )}
            {product.summary && <p className="msummary">{product.summary}</p>}
            {highlights.length > 0 && (
              <div className="msec">
                <h5>Key Highlights</h5>
                <ul className="chk">
                  {highlights.map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
            {product.dimensions && (
              <div className="msec">
                <h5>Dimensions</h5>
                <div className="mdim">{product.dimensions}</div>
              </div>
            )}
            {techRows.length > 0 && (
              <div className="msec">
                <h5>Key Technical Specs</h5>
                <table className="spec-tbl">
                  <tbody>
                    {techRows.map(([k, v], idx) => (
                      <tr key={idx}>
                        <th scope="row">{k}</th>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mnote">
              Full technical specification sheet and optional configurations are available on request.
            </p>
          </div>
          <div className="macts">
            <a href="/#contact" className="pill solid sm" id="mquote" onClick={handleQuote}>
              Request a quote
            </a>
            <a
              href={buildWhatsAppUrl(`Hello PHIABLE team, I would like a quote for ${label}.`)}
              className="pill sm"
              id="mwa"
              target="_blank"
              rel="noopener noreferrer"
            >
              Enquire on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

