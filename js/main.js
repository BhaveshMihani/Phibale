/* PHIABLE – Catalogue, Modal, Enquiry & Scroll Animations (Vanilla JS) */
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "918851742371";
  const PAGE_SIZE = 12;

  let DATA = null;
  let allProducts = [];
  let activeSeries = "all";
  let activeSubgroup = "all";
  let searchQuery = "";
  let currentPage = 1;
  let lastFocusedEl = null;

  // ---------- Scroll Reveal Animations ----------
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let revealObserver = null;

  function initObserver() {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal-up,.reveal-left,.reveal-right,.reveal-pop,.reveal-zoom").forEach((el) => {
        el.classList.add("is-visible");
      });
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    observeReveals(document);
  }

  function observeReveals(root) {
    const els = root.querySelectorAll(".reveal-up,.reveal-left,.reveal-right,.reveal-pop,.reveal-zoom");
    els.forEach((el) => {
      if (prefersReduced || !revealObserver) {
        el.classList.add("is-visible");
      } else if (!el.classList.contains("is-visible")) {
        revealObserver.observe(el);
      }
    });
  }

  // ---------- Helpers ----------
  function escHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function productUrl(p, seriesObj) {
    const sSlug = seriesObj ? seriesObj.slug : p.series;
    return `products/${sSlug}/${p.slug}.html`;
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function prefillEnquiry(text) {
    const fmsg = document.getElementById("fmsg");
    if (fmsg) {
      fmsg.value = text;
      fmsg.focus({ preventScroll: true });
    }
  }
  window.prefill = prefillEnquiry;

  // ---------- Header & Subnav ----------
  function initNavigation() {
    const burger = document.getElementById("burger");
    const nav = document.getElementById("nav");
    if (burger && nav) {
      burger.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        burger.setAttribute("aria-expanded", String(isOpen));
      });
      nav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          nav.classList.remove("open");
          burger.setAttribute("aria-expanded", "false");
        });
      });
    }

    const srchBtn = document.getElementById("srchToggle");
    const srchWrap = document.getElementById("srch");
    const navq = document.getElementById("navq");
    if (srchBtn && srchWrap && navq) {
      srchBtn.addEventListener("click", (e) => {
        e.preventDefault();
        srchWrap.classList.toggle("open");
        if (srchWrap.classList.contains("open")) {
          navq.focus();
        }
      });
      navq.addEventListener("input", () => {
        const catQ = document.getElementById("q");
        if (catQ) {
          catQ.value = navq.value;
          searchQuery = navq.value.trim().toLowerCase();
          currentPage = 1;
          renderCatalogue();
        }
      });
      navq.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !document.getElementById("grid") && navq.value.trim()) {
          e.preventDefault();
          window.location.href = `catalogue.html?q=${encodeURIComponent(navq.value.trim())}`;
        }
      });
    }

    // Main nav scroll-spy (groups #home and #flagship+#products cleanly)
    const navLinks = Array.from(document.querySelectorAll("#nav a"));
    if (navLinks.length && "IntersectionObserver" in window && document.getElementById("home")) {
      const sectionToNav = [
        { el: document.getElementById("home"), href: "#home" },
        { el: document.getElementById("flagship"), href: "#flagship" },
        { el: document.getElementById("products"), href: "#flagship" },
        { el: document.getElementById("highlights"), href: "#highlights" },
        { el: document.getElementById("dealer"), href: "#dealer" },
        { el: document.getElementById("quality"), href: "#quality" },
        { el: document.getElementById("about"), href: "#about" },
        { el: document.getElementById("contact"), href: "#contact" },
      ].filter((item) => item.el);

      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const match = sectionToNav.find((s) => s.el === entry.target);
              if (match) {
                navLinks.forEach((l) => l.classList.toggle("on", l.getAttribute("href") === match.href));
              }
            }
          });
        },
        { rootMargin: "-100px 0px -65% 0px", threshold: 0 }
      );
      sectionToNav.forEach((s) => spy.observe(s.el));
    }
  }

  // ---------- Highlights Gallery & Smooth Accordion ----------
  function initGallery() {
    const gmain = document.getElementById("gmain");
    const thumbs = document.querySelectorAll("#thumbs button");
    if (gmain && thumbs.length) {
      thumbs.forEach((btn) => {
        btn.addEventListener("click", () => {
          const src = btn.getAttribute("data-src");
          const alt = btn.getAttribute("data-alt") || "";
          if (src && gmain.getAttribute("src") !== src) {
            if (prefersReduced) {
              gmain.src = src;
              gmain.alt = alt;
            } else {
              gmain.classList.add("fading");
              setTimeout(() => {
                gmain.src = src;
                gmain.alt = alt;
                gmain.classList.remove("fading");
              }, 160);
            }
          }
          thumbs.forEach((b) => b.classList.remove("on"));
          btn.classList.add("on");
        });
      });
    }

    // Smooth open/close animation for Why Phiable accordion
    document.querySelectorAll(".acc details").forEach((det) => {
      const summary = det.querySelector("summary");
      const content = det.querySelector(".in");
      if (!summary || !content) return;

      let anim = null;
      summary.addEventListener("click", (e) => {
        if (prefersReduced || !det.animate) return;
        e.preventDefault();
        if (anim) anim.cancel();

        if (!det.open) {
          det.open = true;
          const startH = summary.offsetHeight;
          const endH = det.offsetHeight;
          det.style.overflow = "hidden";
          anim = det.animate(
            [{ height: `${startH}px` }, { height: `${endH}px` }],
            { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
          );
          content.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
          anim.onfinish = () => {
            det.style.height = "";
            det.style.overflow = "";
            anim = null;
          };
        } else {
          const startH = det.offsetHeight;
          const endH = summary.offsetHeight;
          det.style.overflow = "hidden";
          anim = det.animate(
            [{ height: `${startH}px` }, { height: `${endH}px` }],
            { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
          );
          content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-in" });
          anim.onfinish = () => {
            det.open = false;
            det.style.height = "";
            det.style.overflow = "";
            anim = null;
          };
        }
      });
    });
  }

  // ---------- Series Tiles ----------
  function renderTiles() {
    const tilesEl = document.getElementById("tiles");
    if (!tilesEl || !DATA) return;
    const hasGrid = Boolean(document.getElementById("grid"));
    tilesEl.innerHTML = DATA.series
      .map((s, idx) => {
        const rep = s.products[0];
        const delay = Math.min(idx * 60, 300);
        return `
          <a href="catalogue.html?series=${encodeURIComponent(s.id)}" class="tile reveal-pop" style="transition-delay:${delay}ms" data-series="${escHtml(s.id)}">
            <div class="ph">
              <img src="${escHtml(rep.image)}" alt="${escHtml(s.name)}" width="${rep.width}" height="${rep.height}" loading="lazy">
            </div>
            <h3>${escHtml(s.name)}</h3>
            <small>${escHtml(s.tagline)}</small>
            <div class="ar"><span>${s.products.length} products</span><span aria-hidden="true">→</span></div>
          </a>
        `;
      })
      .join("");

    if (hasGrid) {
      tilesEl.querySelectorAll(".tile").forEach((tile) => {
        tile.addEventListener("click", (e) => {
          e.preventDefault();
          selectSeries(tile.getAttribute("data-series"), true);
        });
      });
    }
    observeReveals(tilesEl);
  }

  function selectSeries(seriesId, scroll) {
    activeSeries = seriesId || "all";
    activeSubgroup = "all";
    currentPage = 1;
    syncUrlParams();
    renderChips();
    renderSubchips();
    renderCatalogue();
    if (scroll) {
      const cat = document.getElementById("catalogue");
      if (cat) cat.scrollIntoView({ behavior: "smooth" });
    }
  }
  window.selectSeries = selectSeries;

  function syncUrlParams() {
    if (!document.getElementById("grid")) return;
    const params = new URLSearchParams();
    if (activeSeries !== "all") params.set("series", activeSeries);
    if (activeSubgroup !== "all") params.set("sub", activeSubgroup);
    if (searchQuery) params.set("q", searchQuery);
    if (currentPage > 1) params.set("page", String(currentPage));
    const qs = params.toString();
    const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", newUrl);
  }

  // ---------- Filter Chips ----------
  function renderChips() {
    const chipsEl = document.getElementById("chips");
    if (!chipsEl || !DATA) return;
    const total = allProducts.length;
    let html = `<button type="button" class="chip${activeSeries === "all" ? " on" : ""}" data-series="all">All (${total})</button>`;
    DATA.series.forEach((s) => {
      html += `<button type="button" class="chip${activeSeries === s.id ? " on" : ""}" data-series="${escHtml(s.id)}">${escHtml(s.name)} (${s.products.length})</button>`;
    });
    chipsEl.innerHTML = html;
    chipsEl.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectSeries(btn.getAttribute("data-series"), false);
      });
    });
  }

  function renderSubchips() {
    const subEl = document.getElementById("subchips");
    if (!subEl || !DATA) return;
    if (activeSeries === "all") {
      subEl.innerHTML = "";
      subEl.style.display = "none";
      return;
    }
    const sObj = DATA.series.find((s) => s.id === activeSeries);
    if (!sObj || !sObj.subgroups || sObj.subgroups.length <= 1) {
      subEl.innerHTML = "";
      subEl.style.display = "none";
      return;
    }
    subEl.style.display = "flex";
    let html = `<button type="button" class="subchip${activeSubgroup === "all" ? " on" : ""}" data-sub="all">All ${escHtml(sObj.name)}</button>`;
    sObj.subgroups.forEach((sg) => {
      const cnt = sObj.products.filter((p) => p.subgroup === sg).length;
      if (cnt > 0) {
        html += `<button type="button" class="subchip${activeSubgroup === sg ? " on" : ""}" data-sub="${escHtml(sg)}">${escHtml(sg)} (${cnt})</button>`;
      }
    });
    subEl.innerHTML = html;
    subEl.querySelectorAll(".subchip").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSubgroup = btn.getAttribute("data-sub");
        currentPage = 1;
        syncUrlParams();
        renderSubchips();
        renderCatalogue();
      });
    });
  }

  // ---------- Product Card HTML ----------
  function cardHtml(p, seriesObj, idx) {
    const delay = Math.min((idx % PAGE_SIZE) * 55, 330);
    const url = productUrl(p, seriesObj);
    const codeHtml = p.code ? `<div class="code">${escHtml(p.code)}</div>` : `<div class="code">${escHtml(p.subgroup)}</div>`;
    return `
      <article class="pc reveal-pop" style="transition-delay:${delay}ms">
        <div class="ph" data-open-slug="${escHtml(p.slug)}" role="button" tabindex="0" aria-label="Quick view ${escHtml(p.name)}">
          <img src="${escHtml(p.image)}" alt="${escHtml(p.name + (p.code ? " (" + p.code + ")" : ""))}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async">
        </div>
        <div class="bd">
          ${codeHtml}
          <h4><a href="${escHtml(url)}">${escHtml(p.name)}</a></h4>
          <p class="sum">${escHtml(p.summary)}</p>
          <div class="sr">${escHtml(seriesObj ? seriesObj.name : p.series)}</div>
          <div class="acts">
            <button type="button" class="pill sm" data-open-slug="${escHtml(p.slug)}">View details</button>
            <a class="lnk" href="${escHtml(url)}">Full specs →</a>
          </div>
        </div>
      </article>
    `;
  }

  // ---------- Render Pagination ----------
  function renderPagination(totalItems, totalPages) {
    const pager = document.getElementById("pager");
    if (!pager) return;
    if (totalPages <= 1) {
      pager.innerHTML = "";
      pager.style.display = "none";
      return;
    }
    pager.style.display = "flex";
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }

    let html = `<button type="button" class="pg-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""} aria-label="Previous page">← Prev</button>`;
    pages.forEach((p) => {
      if (p === "...") {
        html += `<span class="pg-ellipsis" aria-hidden="true">…</span>`;
      } else {
        html += `<button type="button" class="pg-btn${p === currentPage ? " on" : ""}" data-page="${p}" ${p === currentPage ? 'aria-current="page"' : ""}>${p}</button>`;
      }
    });
    html += `<button type="button" class="pg-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""} aria-label="Next page">Next →</button>`;
    pager.innerHTML = html;

    pager.querySelectorAll(".pg-btn[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = parseInt(btn.getAttribute("data-page"), 10);
        if (!target || target < 1 || target > totalPages || target === currentPage) return;
        currentPage = target;
        syncUrlParams();
        renderCatalogue();
        const cat = document.getElementById("catalogue");
        if (cat) cat.scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  // ---------- Render Catalogue Grid ----------
  function renderCatalogue() {
    const grid = document.getElementById("grid");
    const countEl = document.getElementById("count");
    if (!grid || !DATA) return;

    const seriesLookup = {};
    DATA.series.forEach((s) => {
      seriesLookup[s.id] = s;
    });

    const filtered = allProducts.filter((p) => {
      if (activeSeries !== "all" && p.series !== activeSeries) return false;
      if (activeSeries !== "all" && activeSubgroup !== "all" && p.subgroup !== activeSubgroup) return false;
      if (searchQuery) {
        const hay = `${p.code} ${p.name} ${p.subgroup} ${p.summary}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIdx = (currentPage - 1) * PAGE_SIZE;
    const endIdx = Math.min(startIdx + PAGE_SIZE, total);
    const slice = filtered.slice(startIdx, endIdx);

    if (countEl) {
      if (total === 0) {
        countEl.textContent = "Showing 0 products";
      } else {
        countEl.textContent = `Showing ${startIdx + 1}–${endIdx} of ${total} product${total === 1 ? "" : "s"}${totalPages > 1 ? ` (Page ${currentPage} of ${totalPages})` : ""}`;
      }
    }

    if (!total) {
      grid.innerHTML = `<div class="empty">No products found matching your filter. Try clearing your search or selecting another series.</div>`;
      renderPagination(0, 0);
      return;
    }

    let html = "";
    if (activeSeries !== "all" && activeSubgroup === "all" && !searchQuery) {
      const sObj = seriesLookup[activeSeries];
      const subgroups = (sObj && sObj.subgroups) || [];
      if (subgroups.length > 1) {
        let idx = 0;
        subgroups.forEach((sg) => {
          const items = slice.filter((p) => p.subgroup === sg);
          if (items.length) {
            html += `<h3 class="sub-group-hd">${escHtml(sg)} (${items.length})</h3>`;
            items.forEach((p) => {
              html += cardHtml(p, seriesLookup[p.series], idx++);
            });
          }
        });
      } else {
        html = slice.map((p, idx) => cardHtml(p, seriesLookup[p.series], idx)).join("");
      }
    } else {
      html = slice.map((p, idx) => cardHtml(p, seriesLookup[p.series], idx)).join("");
    }

    grid.innerHTML = html;
    bindCardEvents(grid);
    renderPagination(total, totalPages);
    observeReveals(grid);
  }

  function bindCardEvents(root) {
    root.querySelectorAll("[data-open-slug]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openProductModal(el.getAttribute("data-open-slug"));
      });
      if (el.getAttribute("role") === "button") {
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openProductModal(el.getAttribute("data-open-slug"));
          }
        });
      }
    });
  }

  // ---------- Product & Certificate Modal ----------
  function openProductModal(slugOrCode) {
    const prod = allProducts.find((p) => p.slug === slugOrCode || p.code === slugOrCode);
    if (!prod) return;
    const sObj = DATA.series.find((s) => s.id === prod.series);

    const modal = document.getElementById("modal");
    const mbox = document.getElementById("mbox");
    const mimg = document.getElementById("mimg");
    const mthumbs = document.getElementById("mthumbs");
    const mcode = document.getElementById("mcode");
    const mtitle = document.getElementById("mtitle");
    const mseries = document.getElementById("mseries");
    const mspecs = document.getElementById("mspecs");
    const mquote = document.getElementById("mquote");
    const mwa = document.getElementById("mwa");
    const mfull = document.getElementById("mfull");

    if (!modal || !mbox) return;
    lastFocusedEl = document.activeElement;
    mbox.classList.remove("only");

    mimg.src = prod.image;
    mimg.alt = prod.name + (prod.code ? ` (${prod.code})` : "");

    // Extra detail views for PHI-101
    if (mthumbs) {
      if (prod.code === "PHI-101" && DATA.brand && DATA.brand.acp && DATA.brand.castor) {
        const views = [
          { src: prod.image, alt: prod.name },
          DATA.brand.acp,
          DATA.brand.castor,
        ];
        mthumbs.innerHTML = views
          .map(
            (v, i) =>
              `<button type="button" class="${i === 0 ? "on" : ""}" data-src="${escHtml(v.src)}" data-alt="${escHtml(v.alt)}" aria-label="View ${i + 1}"><img src="${escHtml(v.src)}" alt=""></button>`
          )
          .join("");
        mthumbs.style.display = "flex";
        mthumbs.querySelectorAll("button").forEach((b) => {
          b.addEventListener("click", () => {
            mimg.src = b.getAttribute("data-src");
            mimg.alt = b.getAttribute("data-alt");
            mthumbs.querySelectorAll("button").forEach((x) => x.classList.remove("on"));
            b.classList.add("on");
          });
        });
      } else {
        mthumbs.innerHTML = "";
        mthumbs.style.display = "none";
      }
    }

    mcode.textContent = prod.code ? `${prod.code} · ${prod.subgroup}` : prod.subgroup;
    mtitle.textContent = prod.name;
    mseries.textContent = sObj ? sObj.name : prod.series;

    let specsHtml = "";

    // Badges (motors / cranks / functions)
    const badges = [];
    if (prod.motors) badges.push(`${prod.motors} Motors`);
    if (prod.cranks) badges.push(`${prod.cranks} Cranks`);
    if (prod.functions) badges.push(`${prod.functions} Functions`);
    if (badges.length) {
      specsHtml += `<div class="mbadges">${badges.map((b) => `<span class="mbadge">${escHtml(b)}</span>`).join("")}</div>`;
    }

    // Description
    if (prod.description && prod.description.length) {
      specsHtml += `<div class="msec"><h5>Description</h5><ul class="chk">${prod.description.map((d) => `<li>${escHtml(d)}</li>`).join("")}</ul></div>`;
    }

    // Positions / Features
    if (prod.positions && Object.keys(prod.positions).length) {
      Object.entries(prod.positions).forEach(([heading, items]) => {
        if (items && items.length) {
          specsHtml += `<div class="msec"><h5>${escHtml(heading)}</h5><ul class="chk">${items.map((it) => `<li>${escHtml(it)}</li>`).join("")}</ul></div>`;
        }
      });
    }

    // Standard Accessories
    if (prod.standard_accessories && prod.standard_accessories.length) {
      specsHtml += `<div class="msec"><h5>Standard Accessories</h5><ul class="chk">${prod.standard_accessories.map((a) => `<li>${escHtml(a)}</li>`).join("")}</ul></div>`;
    }

    // Optional Features
    if (prod.optional_features && prod.optional_features.length) {
      specsHtml += `<div class="msec"><h5>Optional Features</h5><ul class="chk">${prod.optional_features.map((o) => `<li>${escHtml(o)}</li>`).join("")}</ul></div>`;
    }

    // Dimensions
    if (prod.dimensions) {
      specsHtml += `<div class="msec"><h5>Dimensions</h5><div class="mdim">${escHtml(prod.dimensions)}</div></div>`;
    }

    // Technical Data table
    if (prod.technical_data && prod.technical_data.length) {
      specsHtml += `<div class="msec"><h5>Technical Data</h5><table class="spec-tbl"><tbody>${prod.technical_data
        .map(([k, v]) => `<tr><th scope="row">${escHtml(k)}</th><td>${escHtml(v)}</td></tr>`)
        .join("")}</tbody></table></div>`;
    }

    mspecs.innerHTML = specsHtml;

    const label = prod.code ? `${prod.code} – ${prod.name}` : prod.name;
    if (mquote) {
      if (document.getElementById("fmsg")) {
        mquote.href = "#contact";
        mquote.onclick = () => {
          closeModal();
          prefillEnquiry(label);
        };
      } else {
        mquote.href = `index.html?quote=${encodeURIComponent(label)}#contact`;
        mquote.onclick = null;
      }
    }
    if (mwa) {
      mwa.href = buildWhatsAppUrl(`Hello PHIABLE team, I would like a quote for ${label}.`);
    }
    if (mfull) {
      mfull.href = productUrl(prod, sObj);
    }

    modal.classList.remove("closing");
    modal.classList.add("on");
    document.body.style.overflow = "hidden";
    const closeBtn = mbox.querySelector(".x");
    if (closeBtn) closeBtn.focus();
  }
  window.openByCode = openProductModal;

  function openCertModal(src, title) {
    const modal = document.getElementById("modal");
    const mbox = document.getElementById("mbox");
    const mimg = document.getElementById("mimg");
    const mthumbs = document.getElementById("mthumbs");
    if (!modal || !mbox || !mimg) return;
    lastFocusedEl = document.activeElement;
    mbox.classList.add("only");
    mimg.src = src;
    mimg.alt = title;
    if (mthumbs) {
      mthumbs.innerHTML = "";
      mthumbs.style.display = "none";
    }
    modal.classList.remove("closing");
    modal.classList.add("on");
    document.body.style.overflow = "hidden";
    const closeBtn = mbox.querySelector(".x");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    const modal = document.getElementById("modal");
    if (!modal || !modal.classList.contains("on")) return;
    if (prefersReduced) {
      modal.classList.remove("on", "closing");
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") lastFocusedEl.focus();
      return;
    }
    modal.classList.add("closing");
    setTimeout(() => {
      modal.classList.remove("on", "closing");
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }, 180);
  }
  window.closeM = closeModal;

  function initModalAccessibility() {
    const modal = document.getElementById("modal");
    if (!modal) return;
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("on")) return;
      if (e.key === "Escape") {
        closeModal();
        return;
      }
      if (e.key === "Tab") {
        const focusables = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const visible = Array.from(focusables).filter((el) => el.offsetParent !== null);
        if (!visible.length) return;
        const first = visible[0];
        const last = visible[visible.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // ---------- Certificates ----------
  function renderCertificates() {
    const certsEl = document.getElementById("certs");
    if (!certsEl || !DATA) return;
    certsEl.innerHTML = DATA.certificates
      .slice(0, 6)
      .map(
        (c, idx) => `
        <button type="button" class="cert reveal-pop" style="transition-delay:${idx * 60}ms" data-cert-src="${escHtml(c.image)}" data-cert-title="${escHtml(c.title)}">
          <div class="im"><img src="${escHtml(c.image)}" alt="${escHtml(c.title)}" loading="lazy"></div>
          <p>${escHtml(c.title)}</p>
        </button>
      `
      )
      .join("");
    certsEl.querySelectorAll(".cert").forEach((btn) => {
      btn.addEventListener("click", () => {
        openCertModal(btn.getAttribute("data-cert-src"), btn.getAttribute("data-cert-title"));
      });
    });
    observeReveals(certsEl);
  }

  // ---------- Custom Styled Select Dropdown ----------
  function initCustomSelects() {
    document.querySelectorAll("form.q select").forEach((sel) => {
      if (sel.dataset.enhanced) return;
      sel.dataset.enhanced = "1";

      const wrap = document.createElement("div");
      wrap.className = "cselect";
      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
      sel.classList.add("cselect-native");
      sel.tabIndex = -1;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cselect-btn";
      btn.setAttribute("aria-haspopup", "listbox");
      btn.setAttribute("aria-expanded", "false");

      const menu = document.createElement("ul");
      menu.className = "cselect-menu";
      menu.setAttribute("role", "listbox");

      const options = Array.from(sel.options);
      const optEls = options.map((opt, idx) => {
        const li = document.createElement("li");
        li.className = "cselect-opt";
        li.setAttribute("role", "option");
        li.dataset.value = opt.value;
        li.dataset.index = String(idx);
        li.textContent = opt.textContent;
        li.addEventListener("click", () => {
          sel.value = opt.value;
          syncUI();
          close();
          btn.focus();
        });
        menu.appendChild(li);
        return li;
      });

      function syncUI() {
        const cur = sel.options[sel.selectedIndex];
        btn.textContent = cur ? cur.textContent : "";
        optEls.forEach((li) => {
          const selected = li.dataset.value === sel.value;
          li.setAttribute("aria-selected", String(selected));
          li.classList.toggle("active", selected);
        });
      }

      function open() {
        document.querySelectorAll(".cselect.open").forEach((w) => {
          if (w !== wrap) {
            w.classList.remove("open");
            const b = w.querySelector(".cselect-btn");
            if (b) b.setAttribute("aria-expanded", "false");
          }
        });
        wrap.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }

      function close() {
        wrap.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        wrap.classList.contains("open") ? close() : open();
      });

      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (!wrap.classList.contains("open")) {
            open();
            return;
          }
          const delta = e.key === "ArrowDown" ? 1 : -1;
          const nextIdx = (sel.selectedIndex + delta + options.length) % options.length;
          sel.selectedIndex = nextIdx;
          syncUI();
        } else if (e.key === "Escape") {
          close();
        }
      });

      // Keep UI synced if sel.value is updated programmatically (e.g. Apply for dealership)
      const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
      if (desc && desc.set) {
        Object.defineProperty(sel, "value", {
          get() { return desc.get.call(this); },
          set(v) {
            desc.set.call(this, v);
            syncUI();
          },
        });
      }

      document.addEventListener("click", (e) => {
        if (!wrap.contains(e.target)) close();
      });

      wrap.appendChild(btn);
      wrap.appendChild(menu);
      syncUI();
    });
  }

  // ---------- Enquiry Form -> WhatsApp ----------
  function initEnquiryForm() {
    initCustomSelects();
    const form = document.getElementById("enquiryForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const lines = [
        "Hello PHIABLE (Premier Healthcare Industries),",
        `Enquiry Type: ${fd.get("type") || "Purchase enquiry"}`,
        `Name: ${fd.get("name") || ""}`,
        fd.get("org") ? `Hospital / Organisation: ${fd.get("org")}` : "",
        `Phone: ${fd.get("phone") || ""}`,
        fd.get("email") ? `Email: ${fd.get("email")}` : "",
        fd.get("city") ? `City / Country: ${fd.get("city")}` : "",
        fd.get("msg") ? `Products & Quantity: ${fd.get("msg")}` : "",
      ].filter(Boolean);

      const url = buildWhatsAppUrl(lines.join("\n"));
      const ok = document.getElementById("ok");
      if (ok) {
        ok.style.display = "block";
        ok.innerHTML = `Opening WhatsApp with your enquiry details. If it did not open automatically, <a href="${escHtml(url)}" target="_blank" rel="noopener" style="color:var(--blue);text-decoration:underline">click here to send on WhatsApp</a>.`;
      }
      window.open(url, "_blank", "noopener");
    });
  }

  // ---------- Flagship Manual Carousel ----------
  function initFlagshipCarousel() {
    const panels = Array.from(document.querySelectorAll(".flagship-panel"));
    const dots = Array.from(document.querySelectorAll(".flagship-dot"));
    const prevBtn = document.getElementById("flagshipPrev");
    const nextBtn = document.getElementById("flagshipNext");
    const countEl = document.getElementById("flagshipCount");
    const sec = document.getElementById("flagship");
    if (!panels.length) return;

    let current = 0;

    function goTo(index) {
      current = (index + panels.length) % panels.length;
      panels.forEach((p, i) => {
        const active = i === current;
        p.classList.toggle("on", active);
        p.hidden = !active;
      });
      dots.forEach((d, i) => {
        const active = i === current;
        d.classList.toggle("on", active);
        d.setAttribute("aria-selected", String(active));
      });
      if (countEl) {
        countEl.textContent = `${current + 1} / ${panels.length}`;
      }
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(current + 1));
    dots.forEach((dot, idx) => {
      dot.addEventListener("click", () => goTo(idx));
    });
    if (sec) {
      sec.addEventListener("keydown", (e) => {
        if (!e.target.closest(".flagship-controls")) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goTo(current - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goTo(current + 1);
        }
      });
    }
  }

  // ---------- Init ----------
  async function init() {
    initNavigation();
    initFlagshipCarousel();
    initGallery();
    initModalAccessibility();
    initEnquiryForm();
    initObserver();

    const searchInput = document.getElementById("q");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value.trim().toLowerCase();
        currentPage = 1;
        syncUrlParams();
        renderCatalogue();
      });
    }

    // Read URL query params (?series=beds&sub=...&page=2&q=... on catalogue.html, ?quote=... on index.html)
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get("q");
    const sParam = params.get("series");
    const subParam = params.get("sub");
    const pageParam = parseInt(params.get("page") || "1", 10);
    const quoteParam = params.get("quote");
    if (quoteParam) {
      prefillEnquiry(quoteParam);
    }
    if (qParam) {
      searchQuery = qParam.trim().toLowerCase();
      if (searchInput) searchInput.value = qParam;
    }
    if (!Number.isNaN(pageParam) && pageParam > 0) {
      currentPage = pageParam;
    }

    // Bind pre-rendered cards immediately before JSON finishes if needed
    const grid = document.getElementById("grid");
    if (grid) bindCardEvents(grid);

    try {
      const res = await fetch("data/products.json");
      if (!res.ok) throw new Error("Failed to load data/products.json");
      DATA = await res.json();
      allProducts = [];
      DATA.series.forEach((s) => {
        s.products.forEach((p) => allProducts.push(p));
      });
      if (sParam && DATA.series.some((s) => s.id === sParam)) {
        activeSeries = sParam;
        if (subParam) activeSubgroup = subParam;
      }
      renderTiles();
      renderChips();
      renderSubchips();
      renderCatalogue();
      renderCertificates();
    } catch (err) {
      console.error(err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

