import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import Modal from "../components/Modal.jsx";
import { useCatalogue, PAGE_SIZE, resolveImg } from "../context/CatalogueContext.jsx";
import { useScrollReveal } from "../hooks/useScrollReveal.js";

export default function CataloguePage() {
  const { data, allProducts } = useCatalogue();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSeries = searchParams.get("series") || "all";
  const initialSub = searchParams.get("sub") || "all";
  const initialQ = searchParams.get("q") || "";
  const initialPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const fromAdmin = searchParams.get("from") === "adminproductaddpage";

  const [activeSeries, setActiveSeries] = useState(initialSeries);
  const [activeSub, setActiveSub] = useState(initialSub);
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [modalProd, setModalProd] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    setActiveSeries(searchParams.get("series") || "all");
    setActiveSub(searchParams.get("sub") || "all");
    setSearchQuery(searchParams.get("q") || "");
    setCurrentPage(Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1));
  }, [searchParams]);

  function updateUrl(series, sub, q, page) {
    const next = new URLSearchParams();
    if (series && series !== "all") next.set("series", series);
    if (sub && sub !== "all") next.set("sub", sub);
    if (q) next.set("q", q);
    if (page > 1) next.set("page", String(page));
    if (fromAdmin) next.set("from", "adminproductaddpage");
    setSearchParams(next, { replace: true });
  }

  const seriesList = data?.series || [];
  const activeSeriesObj = useMemo(
    () => seriesList.find((s) => s.id === activeSeries) || null,
    [seriesList, activeSeries]
  );

  const subgroups = useMemo(() => {
    if (!activeSeriesObj) return [];
    const list = Array.isArray(activeSeriesObj.subgroups) ? [...activeSeriesObj.subgroups] : [];
    (activeSeriesObj.products || []).forEach((p) => {
      if (p.subgroup && !list.includes(p.subgroup)) list.push(p.subgroup);
    });
    return list.filter((sg) => (activeSeriesObj.products || []).some((p) => p.subgroup === sg));
  }, [activeSeriesObj]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (activeSeries !== "all" && p.series !== activeSeries) return false;
      if (activeSub !== "all" && p.subgroup !== activeSub) return false;
      if (q) {
        const hay = `${p.code || ""} ${p.name || ""} ${p.subgroup || ""} ${p.summary || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allProducts, activeSeries, activeSub, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  useScrollReveal([data, activeSeries, activeSub, searchQuery, safePage]);

  const pageNumbers = useMemo(() => {
    const out = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= safePage - 1 && i <= safePage + 1)) {
        out.push(i);
      } else if (out[out.length - 1] !== "...") {
        out.push("...");
      }
    }
    return out;
  }, [totalPages, safePage]);

  return (
    <>
      <Header />
      <main>
        <section id="catalogue" style={{ paddingTop: 48 }}>
          <div className="wrap">
            <div style={{ marginBottom: 24 }}>
              <Link to={fromAdmin ? "/adminproductaddpage" : "/#products"} className="pill sm crumb">
                {fromAdmin ? "⟵ Back to Admin" : "⟵ Back to overview"}
              </Link>
            </div>
            <div className="sec-h reveal-up">
              <h1 className="cat-h1">
                Catalogue 2026–27. <span>Find the right product.</span>
              </h1>
            </div>

            <div className="chips" id="chips">
              <button
                type="button"
                className={`chip${activeSeries === "all" ? " on" : ""}`}
                onClick={() => updateUrl("all", "all", searchQuery, 1)}
              >
                All ({allProducts.length})
              </button>
              {seriesList.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`chip${activeSeries === s.id ? " on" : ""}`}
                  onClick={() => updateUrl(s.id, "all", searchQuery, 1)}
                >
                  {s.name} ({(s.products || []).length})
                </button>
              ))}
            </div>

            {activeSeries !== "all" && subgroups.length > 1 && (
              <div className="subchips" id="subchips" style={{ display: "flex" }}>
                <button
                  type="button"
                  className={`subchip${activeSub === "all" ? " on" : ""}`}
                  onClick={() => updateUrl(activeSeries, "all", searchQuery, 1)}
                >
                  All {activeSeriesObj?.name}
                </button>
                {subgroups.map((sg) => {
                  const cnt = (activeSeriesObj?.products || []).filter((p) => p.subgroup === sg).length;
                  return (
                    <button
                      key={sg}
                      type="button"
                      className={`subchip${activeSub === sg ? " on" : ""}`}
                      onClick={() => updateUrl(activeSeries, sg, searchQuery, 1)}
                    >
                      {sg} ({cnt})
                    </button>
                  );
                })}
              </div>
            )}

            <div className="bar">
              <div className="ct" id="count">
                {filtered.length
                  ? `Showing ${startIdx + 1}–${startIdx + pageItems.length} of ${filtered.length} products (Page ${safePage} of ${totalPages})`
                  : "No products found"}
              </div>
              <label className="field">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="m15.5 15.5 5 5" />
                </svg>
                <input
                  id="q"
                  type="search"
                  placeholder="Search by name or model code"
                  value={searchQuery}
                  onChange={(e) => updateUrl(activeSeries, activeSub, e.target.value, 1)}
                />
              </label>
            </div>

            <div className="grid" id="grid">
              {pageItems.length ? (
                pageItems.map((p, idx) => {
                  const sObj = seriesList.find((s) => s.id === p.series);
                  return (
                    <article
                      key={p.slug}
                      className="pc reveal-pop"
                      style={{ transitionDelay: `${Math.min(idx * 55, 330)}ms` }}
                    >
                      <div
                        className="ph"
                        role="button"
                        tabIndex={0}
                        aria-label={`Quick view ${p.name}`}
                        onClick={() => setModalProd(p)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setModalProd(p);
                          }
                        }}
                      >
                        <img
                          src={resolveImg(p.image)}
                          alt={`${p.name}${p.code ? ` (${p.code})` : ""}`}
                          width={p.width || 712}
                          height={p.height || 518}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                      <div className="bd">
                        <div className="code">{p.code || p.subgroup}</div>
                        <h4>{p.name}</h4>
                        <p className="sum">{p.summary}</p>
                        <div className="sr">{sObj ? sObj.name : p.series}</div>
                        <div className="acts">
                          <button type="button" className="pill sm" onClick={() => setModalProd(p)}>
                            View details
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              ) : (
                <div className="empty">No products found matching your search.</div>
              )}
            </div>

            {totalPages > 1 && (
              <div className="pager" id="pager" aria-label="Catalogue pagination">
                <button
                  type="button"
                  className="pg-btn"
                  disabled={safePage === 1}
                  onClick={() => {
                    updateUrl(activeSeries, activeSub, searchQuery, safePage - 1);
                    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  ← Prev
                </button>
                {pageNumbers.map((num, idx) =>
                  num === "..." ? (
                    <span key={`e-${idx}`} className="pg-ellipsis" aria-hidden="true">
                      …
                    </span>
                  ) : (
                    <button
                      key={num}
                      type="button"
                      className={`pg-btn${num === safePage ? " on" : ""}`}
                      aria-current={num === safePage ? "page" : undefined}
                      onClick={() => {
                        updateUrl(activeSeries, activeSub, searchQuery, num);
                        document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      {num}
                    </button>
                  )
                )}
                <button
                  type="button"
                  className="pg-btn"
                  disabled={safePage === totalPages}
                  onClick={() => {
                    updateUrl(activeSeries, activeSub, searchQuery, safePage + 1);
                    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <Modal product={modalProd} cert={null} onClose={() => setModalProd(null)} />
    </>
  );
}

