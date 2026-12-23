import React, { useEffect, useMemo, useRef, useState } from "react";
import "../styles/admin.css";
import { useCatalogue, resolveImg } from "../context/CatalogueContext.jsx";

const AUTH_ENDPOINT = "/.netlify/functions/admin-auth";
const SAVE_ENDPOINT = "/.netlify/functions/admin-save";
const TOKEN_KEY = "phiable_admin_token";
const USER_KEY = "phiable_admin_user";
const DRAFT_KEY = "phiable_admin_product_draft";
const BROWSE_PAGE_SIZE = 12;
const DEFAULT_PREVIEW_IMG = "/assets/optimized/products/electric-icu-bed-with-embedded-controls-phi-101.webp";

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getSeriesSubgroups(cat) {
  if (!cat) return [];
  const set = new Set(Array.isArray(cat.subgroups) ? cat.subgroups : []);
  (cat.products || []).forEach((p) => {
    if (p.subgroup) set.add(p.subgroup);
  });
  return Array.from(set);
}

function formatBytes(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getTechPlaceholders(seriesName = "") {
  const n = seriesName.toLowerCase();
  if (n.includes("light")) return { k: "Light Intensity", v: "1,60,000 Lux" };
  if (n.includes("table") || n.includes("ot")) return { k: "Table Top Size", v: "2000 x 520 mm" };
  if (n.includes("bed") || n.includes("icu")) return { k: "Safe Working Load", v: "250 kg" };
  if (n.includes("trolley") || n.includes("transfer")) return { k: "Wheel Size", v: "125 mm swivel castors" };
  if (n.includes("waste")) return { k: "Capacity", v: "35 Litres" };
  return { k: "Specification", v: "Value" };
}

function hashToTab(hash) {
  const h = (hash || "").replace("#", "").toLowerCase();
  if (h === "edit") return "edit";
  if (h === "categories") return "categories";
  return "products";
}

function safeSessionGet(key) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key, value) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage errors
  }
}

function safeSessionRemove(key) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function useFocusTrap(active, containerRef, onClose, returnFocusRef) {
  useEffect(() => {
    if (!active) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const container = containerRef.current;
    const getFocusable = () =>
      container
        ? Array.from(
          container.querySelectorAll(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
        : [];
    const timer = window.setTimeout(() => {
      const list = getFocusable();
      if (list[0]) list[0].focus();
    }, 30);

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const list = getFocusable();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      returnFocusRef?.current?.focus?.();
    };
  }, [active, containerRef, onClose, returnFocusRef]);
}

function PreviewContent({
  mode,
  imgSrc,
  code,
  name,
  seriesName,
  subgroup,
  summary,
  badges,
  highlights,
  dimensions,
  techRows,
  wmApplied,
}) {
  if (mode === "card") {
    return (
      <div className="adm-prev-card-wrap">
        <article className="pc">
          <div className="ph">
            {imgSrc ? (
              <img src={imgSrc} alt="Product card preview" />
            ) : (
              <span style={{ fontSize: 12.5, color: "var(--txt)", padding: "0 12px", textAlign: "center" }}>
                No image uploaded
              </span>
            )}
          </div>
          <div className="bd">
            {code && <div className="code">{code}</div>}
            <h4>{name || "Product name"}</h4>
            <p className="sum">{summary || "Short one-line product summary will appear here."}</p>
            <div className="sr">{seriesName || "Category"}</div>
            <div className="acts">
              <span className="pill sm">View details</span>
            </div>
          </div>
        </article>
        {wmApplied && <p className="adm-wm-note">PHIABLE watermark will be applied to the uploaded image.</p>}
      </div>
    );
  }

  return (
    <div>
      <article className="pc">
        <div className="ph">
          {imgSrc ? (
            <img src={imgSrc} alt="Product details preview" />
          ) : (
            <span style={{ fontSize: 13, color: "var(--txt)" }}>No image uploaded yet</span>
          )}
        </div>
        <div className="bd">
          <div className="code">{code ? `${code} · ${subgroup}` : subgroup}</div>
          <h4>{name || "Product name"}</h4>
          <div className="sr" style={{ marginBottom: 12 }}>
            {seriesName || "Category"}
          </div>
          {badges.length > 0 && (
            <div className="mbadges">
              {badges.map((b) => (
                <span key={b} className="mbadge">
                  {b}
                </span>
              ))}
            </div>
          )}
          <p className="msummary">{summary || "Short one-line product summary will appear here."}</p>
          {highlights.length > 0 && (
            <div className="msec">
              <h5>Key Highlights</h5>
              <ul className="chk">
                {highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}
          {dimensions && (
            <div className="msec">
              <h5>Dimensions</h5>
              <div className="mdim">{dimensions}</div>
            </div>
          )}
          {techRows.length > 0 && (
            <div className="msec">
              <h5>Key Technical Specs</h5>
              <table className="spec-tbl">
                <tbody>
                  {techRows.map(([k, v], i) => (
                    <tr key={i}>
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
      </article>
      {wmApplied && <p className="adm-wm-note">PHIABLE watermark will be applied to the uploaded image.</p>}
    </div>
  );
}

export default function AdminPage() {
  const { data: liveData, setCatalogueData } = useCatalogue();

  // Auth state
  const [isAuth, setIsAuth] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [signedInUser, setSignedInUser] = useState(() => safeSessionGet(USER_KEY) || "");
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loginErr, setLoginErr] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  // Navigation & menu
  const [activeTab, setActiveTabState] = useState(() => hashToTab(window.location.hash));
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef(null);
  const menuPanelRef = useRef(null);
  const tabRefs = useRef([]);

  // Catalogue state & pending changes tracker
  const [draftCat, setDraftCat] = useState(null);
  const [stagedImageUploads, setStagedImageUploads] = useState([]);
  const [pendingChanges, setPendingChanges] = useState([]);
  const [publishing, setPublishing] = useState(false);

  // Feedback toast
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Sheets & dialogs
  const [reviewOpen, setReviewOpen] = useState(false);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [deleteProdTarget, setDeleteProdTarget] = useState(null);
  const [deleteCatTarget, setDeleteCatTarget] = useState(null);
  const [deleteCatTyped, setDeleteCatTyped] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState("details");

  const sheetRef = useRef(null);
  const reviewBtnRef = useRef(null);
  const publishBtnRef = useRef(null);
  const previewBtnRef = useRef(null);

  // Product form state
  const [openAcc, setOpenAcc] = useState({ basic: true, specs: false, highlights: false, image: false, tech: false });
  const [editProdSlug, setEditProdSlug] = useState("");
  const [pSeries, setPSeries] = useState("");
  const [pSubgroup, setPSubgroup] = useState("");
  const [pSubgroupNew, setPSubgroupNew] = useState("");
  const [pCode, setPCode] = useState("");
  const [pName, setPName] = useState("");
  const [pSummary, setPSummary] = useState("");
  const [pMotors, setPMotors] = useState("");
  const [pCranks, setPCranks] = useState("");
  const [pFunctions, setPFunctions] = useState("");
  const [pHighlights, setPHighlights] = useState([""]);
  const [pDimensions, setPDimensions] = useState("");
  const [dimL, setDimL] = useState("");
  const [dimW, setDimW] = useState("");
  const [dimH, setDimH] = useState("");
  const [pImagePath, setPImagePath] = useState("");
  const [pWatermark, setPWatermark] = useState(true);
  const [draftImageUpload, setDraftImageUpload] = useState(null);
  const [pTechRows, setPTechRows] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const fileInputRef = useRef(null);
  const dimRef = useRef(null);

  // Debounced preview snapshot (150ms)
  const [debouncedPreview, setDebouncedPreview] = useState(null);

  // Browse tab state
  const [browseFilter, setBrowseFilter] = useState("all");
  const [browseSearch, setBrowseSearch] = useState("");
  const [browsePage, setBrowsePage] = useState(1);
  const [openProdMenu, setOpenProdMenu] = useState("");

  // Categories tab state
  const [editCatId, setEditCatId] = useState("");
  const [cName, setCName] = useState("");
  const [cId, setCId] = useState("");
  const [cSlugLocked, setCSlugLocked] = useState(true);
  const [cDesc, setCDesc] = useState("");
  const [cSubChips, setCSubChips] = useState([]);
  const [cSubDraft, setCSubDraft] = useState("");
  const [cImagePath, setCImagePath] = useState("");
  const [cImageUpload, setCImageUpload] = useState(null);
  const [cWatermark, setCWatermark] = useState(true);
  const [catErrors, setCatErrors] = useState({});
  const [expandedCatId, setExpandedCatId] = useState("");
  const [openCatMenu, setOpenCatMenu] = useState("");
  const [quickSubDraft, setQuickSubDraft] = useState({});
  const catFileInputRef = useRef(null);

  function setActiveTab(tab) {
    setActiveTabState(tab);
    setOpenProdMenu("");
    setOpenCatMenu("");
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, "", `#${tab}`);
    }
  }

  function notify(text, type = "ok", extra = {}) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ text, type, ...extra });
    if (!extra.sticky) {
      toastTimerRef.current = setTimeout(() => setToast(null), 5000);
    }
  }

  function recordChange(type, entity, label) {
    setPendingChanges((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type, entity, label },
    ]);
  }

  // Ensure noindex meta
  useEffect(() => {
    const prev = document.title;
    document.title = "Catalogue Admin | PHIABLE";
    let meta = document.querySelector('meta[name="robots"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    const prevRobots = meta.content;
    meta.content = "noindex, nofollow";
    return () => {
      document.title = prev;
      if (created) meta.remove();
      else meta.content = prevRobots;
    };
  }, []);

  // Sync tab with URL hash changes (back/forward)
  useEffect(() => {
    const onHash = () => setActiveTabState(hashToTab(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Close kebab menus on outside click
  useEffect(() => {
    if (!openProdMenu && !openCatMenu) return;
    const onDocClick = (e) => {
      if (!e.target.closest(".adm-kebab") && !e.target.closest(".adm-row-menu")) {
        setOpenProdMenu("");
        setOpenCatMenu("");
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [openProdMenu, openCatMenu]);

  // Verify session on mount
  useEffect(() => {
    async function verify() {
      const token = safeSessionGet(TOKEN_KEY);
      if (!token) {
        setIsAuth(false);
        setCheckingAuth(false);
        return;
      }
      try {
        const res = await fetch(AUTH_ENDPOINT, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          safeSessionRemove(TOKEN_KEY);
          setIsAuth(false);
        } else {
          setIsAuth(true);
        }
      } catch {
        setIsAuth(false);
      } finally {
        setCheckingAuth(false);
      }
    }
    verify();
  }, []);

  // Seed draftCat once liveData loads
  useEffect(() => {
    if (liveData && !draftCat) {
      const cloned = JSON.parse(JSON.stringify(liveData));
      setDraftCat(cloned);
      const firstSeries = cloned.series?.[0];
      if (firstSeries) {
        setPSeries(firstSeries.id);
        const subs = getSeriesSubgroups(firstSeries);
        setPSubgroup(subs[0] || "__new__");
      }
      const savedDraft = safeSessionGet(DRAFT_KEY);
      if (savedDraft) {
        try {
          const d = JSON.parse(savedDraft);
          if (d && (d.pName || d.pSummary || d.pCode)) {
            if (d.pSeries && cloned.series.some((s) => s.id === d.pSeries)) setPSeries(d.pSeries);
            if (d.pSubgroup) setPSubgroup(d.pSubgroup);
            if (d.pSubgroupNew) setPSubgroupNew(d.pSubgroupNew);
            if (d.pCode) setPCode(d.pCode);
            if (d.pName) setPName(d.pName);
            if (d.pSummary) setPSummary(d.pSummary);
            if (d.pMotors) setPMotors(d.pMotors);
            if (d.pCranks) setPCranks(d.pCranks);
            if (d.pFunctions) setPFunctions(d.pFunctions);
            if (Array.isArray(d.pHighlights) && d.pHighlights.length) setPHighlights(d.pHighlights);
            if (d.pDimensions) setPDimensions(d.pDimensions);
            if (Array.isArray(d.pTechRows)) setPTechRows(d.pTechRows);
          }
        } catch {
          safeSessionRemove(DRAFT_KEY);
        }
      }
    }
  }, [liveData, draftCat]);

  // Persist unsaved product form draft in sessionStorage
  useEffect(() => {
    if (!draftCat || editProdSlug) return;
    const hasData =
      pCode || pName || pSummary || pMotors || pCranks || pFunctions || pDimensions || pHighlights.some((h) => h.trim()) || pTechRows.some((r) => r.k || r.v);
    if (!hasData) {
      safeSessionRemove(DRAFT_KEY);
      return;
    }
    safeSessionSet(
      DRAFT_KEY,
      JSON.stringify({ pSeries, pSubgroup, pSubgroupNew, pCode, pName, pSummary, pMotors, pCranks, pFunctions, pHighlights, pDimensions, pTechRows })
    );
  }, [draftCat, editProdSlug, pSeries, pSubgroup, pSubgroupNew, pCode, pName, pSummary, pMotors, pCranks, pFunctions, pHighlights, pDimensions, pTechRows]);

  const formDirty = Boolean(
    pCode || pName || pSummary || pMotors || pCranks || pFunctions || pDimensions || draftImageUpload || pHighlights.some((h) => h.trim()) || pTechRows.some((r) => r.k || r.v)
  );

  // Warn before leaving page with unpublished changes or unsaved form
  useEffect(() => {
    if (pendingChanges.length === 0 && !formDirty) return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [pendingChanges.length, formDirty]);

  // Auto-grow dimensions textarea
  useEffect(() => {
    const el = dimRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(52, el.scrollHeight)}px`;
  }, [pDimensions, openAcc.specs]);

  // Revoke object URLs on unmount/replace
  useEffect(() => {
    const url = draftImageUpload?.objectUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [draftImageUpload?.objectUrl]);

  useEffect(() => {
    const url = cImageUpload?.objectUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [cImageUpload?.objectUrl]);

  const seriesList = draftCat?.series || [];
  const totalProducts = useMemo(
    () => seriesList.reduce((sum, s) => sum + (s.products ? s.products.length : 0), 0),
    [seriesList]
  );

  const liveTotalProducts = useMemo(
    () => (liveData?.series || []).reduce((sum, s) => sum + (s.products ? s.products.length : 0), 0),
    [liveData]
  );

  const liveProdMap = useMemo(() => {
    const map = new Map();
    (liveData?.series || []).forEach((s) => {
      (s.products || []).forEach((p) => {
        map.set(
          p.slug,
          JSON.stringify([
            p.code || "",
            p.name || "",
            p.summary || "",
            p.series || "",
            p.subgroup || "",
            p.dimensions || "",
            p.image || "",
            p.motors || null,
            p.cranks || null,
            p.functions || null,
            p.description || [],
            p.technical_data || [],
          ])
        );
      });
    });
    return map;
  }, [liveData]);

  function getProdDraftStatus(p) {
    const liveSnap = liveProdMap.get(p.slug);
    if (!liveSnap) return "New draft";
    const curSnap = JSON.stringify([
      p.code || "",
      p.name || "",
      p.summary || "",
      p.series || "",
      p.subgroup || "",
      p.dimensions || "",
      p.image || "",
      p.motors || null,
      p.cranks || null,
      p.functions || null,
      p.description || [],
      p.technical_data || [],
    ]);
    return liveSnap !== curSnap ? "Edited draft" : "";
  }

  function handleDiscardAll() {
    if (!liveData) return;
    setDraftCat(JSON.parse(JSON.stringify(liveData)));
    setStagedImageUploads([]);
    setPendingChanges([]);
    setReviewOpen(false);
    notify("Discarded all unpublished draft changes.", "ok");
  }

  const selectedCatObj = useMemo(
    () => seriesList.find((s) => s.id === pSeries) || null,
    [seriesList, pSeries]
  );

  const currentSubgroups = useMemo(() => getSeriesSubgroups(selectedCatObj), [selectedCatObj]);

  const selectedSubgroupLabel =
    pSubgroup === "__new__" ? pSubgroupNew.trim() || "General" : pSubgroup || "General";

  const cleanHighlights = useMemo(
    () => pHighlights.map((l) => l.trim()).filter(Boolean).slice(0, 4),
    [pHighlights]
  );

  const cleanTechRows = useMemo(
    () => pTechRows.filter((r) => r.k.trim() && r.v.trim()).map((r) => [r.k.trim(), r.v.trim()]),
    [pTechRows]
  );

  const previewImgSrc =
    draftImageUpload?.objectUrl ||
    draftImageUpload?.previewUrl ||
    (pImagePath.trim() ? resolveImg(pImagePath.trim()) : "");

  const previewBadges = useMemo(() => {
    const b = [];
    if (pMotors) b.push(`${pMotors} Motors`);
    if (pCranks) b.push(`${pCranks} Cranks`);
    if (pFunctions) b.push(`${pFunctions} Functions`);
    return b;
  }, [pMotors, pCranks, pFunctions]);

  // Debounce live preview updates (150ms)
  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedPreview({
        imgSrc: previewImgSrc,
        code: pCode.trim(),
        name: pName.trim(),
        seriesName: selectedCatObj?.name || "Category",
        subgroup: selectedSubgroupLabel,
        summary: pSummary.trim(),
        badges: previewBadges,
        highlights: cleanHighlights,
        dimensions: pDimensions.trim(),
        techRows: cleanTechRows,
        wmApplied: Boolean(draftImageUpload && pWatermark),
      });
    }, 150);
    return () => window.clearTimeout(t);
  }, [
    previewImgSrc,
    pCode,
    pName,
    selectedCatObj,
    selectedSubgroupLabel,
    pSummary,
    previewBadges,
    cleanHighlights,
    pDimensions,
    cleanTechRows,
    draftImageUpload,
    pWatermark,
  ]);

  // Browse filtering & pagination
  const browseItems = useMemo(() => {
    const q = browseSearch.trim().toLowerCase();
    const out = [];
    seriesList.forEach((s) => {
      if (browseFilter !== "all" && s.id !== browseFilter) return;
      (s.products || []).forEach((p) => {
        const hay = `${p.code || ""} ${p.name || ""} ${p.subgroup || ""}`.toLowerCase();
        if (!q || hay.includes(q)) out.push({ series: s, prod: p });
      });
    });
    return out;
  }, [seriesList, browseFilter, browseSearch]);

  const browseTotalPages = Math.max(1, Math.ceil(browseItems.length / BROWSE_PAGE_SIZE));
  const safeBrowsePage = Math.min(browsePage, browseTotalPages);
  const browseStart = (safeBrowsePage - 1) * BROWSE_PAGE_SIZE;
  const browsePageItems = browseItems.slice(browseStart, browseStart + BROWSE_PAGE_SIZE);

  // Focus traps for hamburger menu and active sheets
  const anySheetOpen =
    reviewOpen || publishConfirmOpen || signOutConfirmOpen || clearConfirmOpen || Boolean(deleteProdTarget) || Boolean(deleteCatTarget) || previewOpen;

  useFocusTrap(menuOpen, menuPanelRef, () => setMenuOpen(false), burgerRef);
  useFocusTrap(
    anySheetOpen,
    sheetRef,
    () => {
      setReviewOpen(false);
      setPublishConfirmOpen(false);
      setSignOutConfirmOpen(false);
      setClearConfirmOpen(false);
      setDeleteProdTarget(null);
      setDeleteCatTarget(null);
      setDeleteCatTyped("");
      setPreviewOpen(false);
    },
    previewOpen ? previewBtnRef : reviewOpen ? reviewBtnRef : publishConfirmOpen ? publishBtnRef : burgerRef
  );

  // Auth handlers
  async function handleLogin(e) {
    e.preventDefault();
    setLoginErr("");
    setSigningIn(true);
    try {
      const res = await fetch(AUTH_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: loginUser.trim(), password: loginPass }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setLoginErr(json.error || "Sign-in failed. Please check your User ID and password.");
        return;
      }
      safeSessionSet(TOKEN_KEY, json.token);
      safeSessionSet(USER_KEY, loginUser.trim());
      setSignedInUser(loginUser.trim());
      setLoginPass("");
      setIsAuth(true);
    } catch {
      setLoginErr("Authentication server unavailable. Please check your connection and try again.");
    } finally {
      setSigningIn(false);
    }
  }

  function performSignOut() {
    safeSessionRemove(TOKEN_KEY);
    safeSessionRemove(USER_KEY);
    setSignedInUser("");
    setIsAuth(false);
    setMenuOpen(false);
    setSignOutConfirmOpen(false);
  }

  function requestSignOut() {
    setMenuOpen(false);
    if (pendingChanges.length > 0) {
      setSignOutConfirmOpen(true);
    } else {
      performSignOut();
    }
  }

  // Image processing (unchanged canvas watermark logic)
  async function processImageFile(file, applyWatermark, isCategory = false) {
    if (!file) {
      if (isCategory) setCImageUpload(null);
      else setDraftImageUpload(null);
      return;
    }
    const baseName = isCategory ? `cat-${cId || cName || Date.now()}` : `${pName || "product"}-${pCode || Date.now()}`;
    const slug = slugify(baseName);
    const filename = `${slug}.webp`;
    const targetUrl = `/.netlify/functions/catalogue-image?name=${filename}`;
    if (isCategory) setCImagePath(targetUrl);
    else setPImagePath(targetUrl);

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.src = objectUrl;
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
    });

    const warnings = [];
    if (img.width < 800) warnings.push(`Image is ${img.width}px wide (recommended at least 800px).`);
    if (file.size > 5 * 1024 * 1024) warnings.push(`File is ${formatBytes(file.size)} (over 5 MB; it will be compressed automatically).`);

    const canvas = document.createElement("canvas");
    const maxDim = 1000;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    if (applyWatermark) {
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-Math.atan2(canvas.height, canvas.width));
      const fontSize = Math.max(18, Math.round(Math.hypot(canvas.width, canvas.height) * 0.042));
      ctx.font = `700 ${fontSize}px Arial, sans-serif`;
      ctx.fillStyle = "rgba(55, 55, 55, 0.26)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("PREMIER HEALTHCARE INDUSTRIES", 0, 0);
      ctx.restore();
    }

    const dataUrl = canvas.toDataURL("image/webp", 0.9);
    const base64 = dataUrl.split(",")[1];
    const payload = {
      filename,
      path: filename,
      base64,
      previewUrl: dataUrl,
      objectUrl,
      origName: file.name,
      origSize: file.size,
      origW: img.width,
      origH: img.height,
      warn: warnings.join(" "),
    };
    if (isCategory) {
      setCImageUpload(payload);
      setCatErrors((prev) => ({ ...prev, image: "" }));
    } else {
      setDraftImageUpload(payload);
    }
  }

  function handleSeriesChange(newId) {
    setPSeries(newId);
    const cat = seriesList.find((s) => s.id === newId);
    const subs = getSeriesSubgroups(cat);
    setPSubgroup(subs[0] || "__new__");
    setPSubgroupNew("");
  }

  function resetProductForm() {
    setEditProdSlug("");
    setPCode("");
    setPName("");
    setPSummary("");
    setPMotors("");
    setPCranks("");
    setPFunctions("");
    setPHighlights([""]);
    setPDimensions("");
    setDimL("");
    setDimW("");
    setDimH("");
    setPImagePath("");
    setPTechRows([]);
    setPSubgroupNew("");
    setDraftImageUpload(null);
    setFormErrors({});
    if (fileInputRef.current) fileInputRef.current.value = "";
    safeSessionRemove(DRAFT_KEY);
    const cat = seriesList.find((s) => s.id === pSeries) || seriesList[0];
    if (cat) {
      const subs = getSeriesSubgroups(cat);
      setPSubgroup(subs[0] || "__new__");
    }
  }

  function validateProduct() {
    const errs = {};
    if (!pSeries) errs.pSeries = "Please choose a category.";
    if (pSubgroup === "__new__" && !pSubgroupNew.trim()) errs.pSubgroupNew = "Enter a sub-category name.";
    if (!pName.trim()) errs.pName = "Product name is required.";
    if (!pSummary.trim()) errs.pSummary = "Short summary is required.";
    if (!draftImageUpload && !pImagePath.trim()) {
      errs.pImage = "Product image is required. Please upload an image.";
    }
    setFormErrors(errs);
    const keys = Object.keys(errs);
    if (keys.length) {
      const needsBasic = keys.some((k) => k !== "pImage");
      const needsImage = keys.includes("pImage");
      setOpenAcc((prev) => ({
        ...prev,
        basic: needsBasic ? true : prev.basic,
        image: needsImage ? true : prev.image,
      }));
      window.setTimeout(() => {
        const el = document.getElementById(`field-${keys[0]}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.focus?.();
      }, 60);
      return false;
    }
    return true;
  }

  function handleProductSubmit(e) {
    e.preventDefault();
    if (!draftCat || !validateProduct()) return;

    const next = JSON.parse(JSON.stringify(draftCat));
    const targetSeries = next.series.find((s) => s.id === pSeries);
    if (!targetSeries) return;

    const subgroup = selectedSubgroupLabel;
    const slug = editProdSlug || slugify(pCode ? `${pName}-${pCode}` : pName);

    let existingProd = null;
    let sameSeriesIdx = -1;
    if (editProdSlug) {
      next.series.forEach((s) => {
        const idx = (s.products || []).findIndex((p) => p.slug === editProdSlug);
        if (idx !== -1) {
          existingProd = s.products[idx];
          if (s.id === pSeries) sameSeriesIdx = idx;
          else s.products.splice(idx, 1);
        }
      });
    }

    const prodObj = {
      ...(existingProd || {}),
      code: pCode.trim(),
      name: pName.trim(),
      slug,
      series: pSeries,
      subgroup,
      summary: pSummary.trim(),
      image: pImagePath.trim() || existingProd?.image || "",
      width: existingProd?.width || 800,
      height: existingProd?.height || 600,
      description: cleanHighlights,
      dimensions: pDimensions.trim() || null,
      technical_data: cleanTechRows,
      motors: pMotors ? Number(pMotors) : null,
      cranks: pCranks ? Number(pCranks) : null,
      functions: pFunctions ? Number(pFunctions) : null,
    };

    if (!Array.isArray(targetSeries.products)) targetSeries.products = [];
    if (sameSeriesIdx !== -1) targetSeries.products[sameSeriesIdx] = prodObj;
    else targetSeries.products.push(prodObj);

    if (!Array.isArray(targetSeries.subgroups)) targetSeries.subgroups = [];
    if (!targetSeries.subgroups.includes(subgroup)) targetSeries.subgroups.push(subgroup);

    if (draftImageUpload) {
      setStagedImageUploads((prev) => [
        ...prev.filter((u) => u.path !== draftImageUpload.path),
        { path: draftImageUpload.path, base64: draftImageUpload.base64 },
      ]);
    }

    const label = prodObj.code ? `${prodObj.code} · ${prodObj.name}` : prodObj.name;
    setDraftCat(next);
    recordChange(editProdSlug ? "edited" : "added", "product", label);
    notify(
      `${editProdSlug ? "Updated" : "Added"} "${prodObj.name}". Tap Publish in the header when ready.`,
      "ok"
    );
    resetProductForm();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleEditProduct(prod) {
    setEditProdSlug(prod.slug);
    setPSeries(prod.series);
    const cat = seriesList.find((s) => s.id === prod.series);
    const subs = getSeriesSubgroups(cat);
    if (prod.subgroup && subs.includes(prod.subgroup)) {
      setPSubgroup(prod.subgroup);
      setPSubgroupNew("");
    } else if (prod.subgroup) {
      setPSubgroup("__new__");
      setPSubgroupNew(prod.subgroup);
    }
    setPCode(prod.code || "");
    setPName(prod.name || "");
    setPSummary(prod.summary || "");
    setPMotors(prod.motors ? String(prod.motors) : "");
    setPCranks(prod.cranks ? String(prod.cranks) : "");
    setPFunctions(prod.functions ? String(prod.functions) : "");
    const desc = (prod.description || []).slice(0, 4);
    setPHighlights(desc.length ? desc : [""]);
    setPDimensions(prod.dimensions || "");
    setPImagePath(prod.image || "");
    setPTechRows((prod.technical_data || []).map(([k, v]) => ({ k, v })));
    setDraftImageUpload(null);
    setFormErrors({});
    if (fileInputRef.current) fileInputRef.current.value = "";
    setOpenAcc({ basic: true, specs: false, highlights: false, image: false, tech: false });
    setOpenProdMenu("");
    setActiveTab("edit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function confirmDeleteProduct() {
    if (!draftCat || !deleteProdTarget) return;
    const next = JSON.parse(JSON.stringify(draftCat));
    next.series.forEach((s) => {
      s.products = (s.products || []).filter((p) => p.slug !== deleteProdTarget.slug);
    });
    const label = deleteProdTarget.code
      ? `${deleteProdTarget.code} · ${deleteProdTarget.name}`
      : deleteProdTarget.name;
    setDraftCat(next);
    recordChange("deleted", "product", label);
    setDeleteProdTarget(null);
    notify(`Removed "${label}". Tap Publish to update the live site.`, "ok");
  }

  function addSubChipFromDraft() {
    const parts = cSubDraft
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    if (!parts.length) return;
    setCSubChips((prev) => {
      const next = [...prev];
      parts.forEach((p) => {
        if (!next.some((x) => x.toLowerCase() === p.toLowerCase())) next.push(p);
      });
      return next;
    });
    setCSubDraft("");
  }

  function resetCategoryForm() {
    setEditCatId("");
    setCName("");
    setCId("");
    setCSlugLocked(true);
    setCDesc("");
    setCSubChips([]);
    setCSubDraft("");
    setCImagePath("");
    setCImageUpload(null);
    setCatErrors({});
    if (catFileInputRef.current) catFileInputRef.current.value = "";
  }

  function handleCategorySubmit(e) {
    e.preventDefault();
    if (!draftCat) return;
    const errs = {};
    if (!cName.trim()) errs.name = "Category name is required.";
    const id = (cId || slugify(cName)).trim();
    if (!id) errs.id = "URL slug is required.";
    if (!cDesc.trim()) errs.desc = "Short description is required.";
    if (!editCatId && !cImageUpload && !cImagePath.trim()) {
      errs.image = "Please upload a category image for the home page tile.";
    }
    if (!editCatId && draftCat.series.some((s) => s.id === id)) {
      errs.id = `A category with slug "${id}" already exists.`;
    }
    setCatErrors(errs);
    if (Object.keys(errs).length) return;

    const next = JSON.parse(JSON.stringify(draftCat));
    if (editCatId) {
      const cat = next.series.find((s) => s.id === editCatId);
      if (cat) {
        cat.name = cName.trim();
        cat.id = id;
        cat.slug = id;
        cat.description = cDesc.trim();
        cat.subgroups = cSubChips;
        if (cImagePath.trim()) cat.image = cImagePath.trim();
        if (id !== editCatId) {
          (cat.products || []).forEach((p) => {
            p.series = id;
          });
        }
      }
      recordChange("edited", "category", cName.trim());
      notify(`Updated category "${cName.trim()}".`, "ok");
    } else {
      next.series.push({
        id,
        name: cName.trim(),
        slug: id,
        description: cDesc.trim(),
        subgroups: cSubChips,
        image: cImagePath.trim(),
        products: [],
      });
      setPSeries(id);
      setPSubgroup(cSubChips[0] || "__new__");
      recordChange("added", "category", cName.trim());
      notify(`Added category "${cName.trim()}".`, "ok");
    }

    if (cImageUpload) {
      setStagedImageUploads((prev) => [
        ...prev.filter((u) => u.path !== cImageUpload.path),
        { path: cImageUpload.path, base64: cImageUpload.base64 },
      ]);
    }

    setDraftCat(next);
    resetCategoryForm();
  }

  function handleQuickAddSub(catId) {
    const raw = (quickSubDraft[catId] || "").trim();
    if (!raw || !draftCat) return;
    const next = JSON.parse(JSON.stringify(draftCat));
    const cat = next.series.find((s) => s.id === catId);
    if (!cat) return;
    if (!Array.isArray(cat.subgroups)) cat.subgroups = [];
    if (cat.subgroups.some((x) => x.toLowerCase() === raw.toLowerCase())) {
      notify(`"${raw}" already exists in ${cat.name}.`, "err");
      return;
    }
    cat.subgroups.push(raw);
    setDraftCat(next);
    setQuickSubDraft((prev) => ({ ...prev, [catId]: "" }));
    recordChange("edited", "subcategory", `${cat.name} → ${raw}`);
    notify(`Added sub-category "${raw}" to ${cat.name}.`, "ok");
  }

  function confirmDeleteCategory() {
    if (!draftCat || !deleteCatTarget) return;
    const count = (deleteCatTarget.products || []).length;
    if (count > 0 && deleteCatTyped.trim() !== deleteCatTarget.name) return;
    const next = JSON.parse(JSON.stringify(draftCat));
    next.series = next.series.filter((s) => s.id !== deleteCatTarget.id);
    setDraftCat(next);
    recordChange("deleted", "category", deleteCatTarget.name);
    notify(`Removed category "${deleteCatTarget.name}". Tap Publish to update the live site.`, "ok");
    setDeleteCatTarget(null);
    setDeleteCatTyped("");
  }

  async function handlePublish() {
    const token = safeSessionGet(TOKEN_KEY);
    if (!token) {
      setIsAuth(false);
      return;
    }
    setPublishConfirmOpen(false);
    setReviewOpen(false);
    setPublishing(true);
    try {
      const res = await fetch(SAVE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productsData: draftCat,
          imageUploads: stagedImageUploads,
        }),
      });
      const json = await res.json();
      if (res.status === 401) {
        safeSessionRemove(TOKEN_KEY);
        setIsAuth(false);
        notify("Your session expired. Sign in again to publish your changes.", "err", { sticky: true });
        return;
      }
      if (!res.ok || !json.ok) {
        notify(json.error || "Failed to publish changes.", "err", {
          actionLabel: "Try again",
          onAction: () => setPublishConfirmOpen(true),
          sticky: true,
        });
        return;
      }
      setStagedImageUploads([]);
      setPendingChanges([]);
      setCatalogueData(JSON.parse(JSON.stringify(draftCat)));
      notify(json.message || "Changes published live!", "ok", {
        actionLabel: "View catalogue",
        href: "/catalogue",
      });
    } catch {
      notify("Could not reach the publish server. Your changes are still saved here.", "err", {
        actionLabel: "Try again",
        onAction: () => setPublishConfirmOpen(true),
        sticky: true,
      });
    } finally {
      setPublishing(false);
    }
  }

  function handleTabKeyDown(e, idx) {
    const order = ["products", "edit", "categories"];
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % order.length;
      setActiveTab(order[next]);
      tabRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + order.length) % order.length;
      setActiveTab(order[prev]);
      tabRefs.current[prev]?.focus();
    }
  }

  const techPh = getTechPlaceholders(selectedCatObj?.name);

  return (
    <div className="adm-shell">
      <header className="adm-hd">
        <a
          href="#products"
          className="adm-hd-logo"
          aria-label="PHIABLE Catalogue Admin Home"
          onClick={(e) => {
            e.preventDefault();
            if (isAuth) setActiveTab("products");
          }}
        >
          <img
            src="/assets/optimized/brand/phiable-logo.webp"
            alt="PHIABLE"
            width="120"
            height="34"
          />
        </a>

        {isAuth && (
          <div className="adm-hd-right">
            <button
              ref={publishBtnRef}
              type="button"
              id="admPublishBtn"
              className={`adm-publish-btn${pendingChanges.length === 0 ? " is-idle" : ""}`}
              disabled={publishing || pendingChanges.length === 0}
              onClick={() => setPublishConfirmOpen(true)}
            >
              {publishing ? (
                <>
                  <span className="adm-spinner" aria-hidden="true" />
                  <span>Publishing…</span>
                </>
              ) : (
                <>
                  <span>Publish</span>
                  {pendingChanges.length > 0 && (
                    <span className="adm-publish-count">{pendingChanges.length}</span>
                  )}
                </>
              )}
            </button>

            <button
              ref={burgerRef}
              type="button"
              id="admBurger"
              className="adm-burger"
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls="admMenu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        )}
      </header>

      {menuOpen && (
        <div
          className="adm-menu-overlay"
          onClick={(e) => e.target === e.currentTarget && setMenuOpen(false)}
        >
          <div
            ref={menuPanelRef}
            id="admMenu"
            className="adm-menu-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Admin menu"
          >
            <div className="adm-menu-head">
              <strong>Menu</strong>
              <button
                type="button"
                className="adm-menu-close"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="adm-menu-list">
              <div className="adm-menu-label">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c1.5-4 14.5-4 16 0" />
                </svg>
                <div className="adm-menu-label-txt">
                  <strong>Catalogue Admin</strong>
                  {signedInUser && <small>Signed in as {signedInUser}</small>}
                </div>
              </div>

              <a
                href="/catalogue"
                target="_blank"
                rel="noopener"
                className="adm-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                <span className="adm-menu-item-l">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <path d="M3 10h18M9 10v10" />
                  </svg>
                  <span>View Catalogue</span>
                </span>
                <svg className="adm-ext-ico" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 3h7v7M10 14L21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
                </svg>
              </a>

              <div className="adm-menu-div" role="separator" />

              <button
                type="button"
                className="adm-menu-item signout"
                onClick={requestSignOut}
              >
                <span className="adm-menu-item-l">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                  </svg>
                  <span>Sign out</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="adm-toast-wrap" role="status" aria-live="polite">
          <div className={`adm-toast${toast.type === "err" ? " err" : ""}`}>
            <span>{toast.text}</span>
            {toast.href && (
              <a href={toast.href} target="_blank" rel="noopener" className="adm-toast-act">
                {toast.actionLabel}
              </a>
            )}
            {toast.onAction && (
              <button
                type="button"
                className="adm-toast-act"
                onClick={() => {
                  const fn = toast.onAction;
                  setToast(null);
                  fn();
                }}
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              className="adm-toast-x"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
            >
              ×
            </button>
          </div>
        </div>
      )}

      <main className="adm-main">
        {checkingAuth ? (
          <p className="adm-muted" style={{ textAlign: "center", padding: "64px 0" }}>
            Checking session…
          </p>
        ) : !isAuth ? (
          <section className="adm-login-wrap" id="loginView">
            <div className="adm-login-card">
              <span className="adm-login-badge">Protected Area</span>
              <h1>Sign in to Catalogue Admin</h1>
              <p className="adm-muted" style={{ marginBottom: 20 }}>
                Enter your administrator User ID and password configured on the server.
              </p>
              <form id="loginForm" autoComplete="off" onSubmit={handleLogin}>
                <div className="adm-field">
                  <label htmlFor="loginUser" className="adm-label">
                    User ID
                  </label>
                  <input
                    id="loginUser"
                    className="adm-input"
                    type="text"
                    required
                    autoComplete="username"
                    placeholder="Enter User ID"
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                  />
                </div>
                <div className="adm-field">
                  <label htmlFor="loginPass" className="adm-label">
                    Password
                  </label>
                  <div className="adm-pass-wrap">
                    <input
                      id="loginPass"
                      className="adm-input"
                      type={showPass ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                    />
                    <button
                      type="button"
                      className="adm-pass-toggle"
                      aria-label={showPass ? "Hide password" : "Show password"}
                      aria-pressed={showPass}
                      onClick={() => setShowPass((v) => !v)}
                    >
                      {showPass ? (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M17.94 17.94A10.9 10.9 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                          <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24M1 1l22 22" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                {loginErr && (
                  <div className="adm-alert" role="alert">
                    {loginErr}
                  </div>
                )}
                <button
                  type="submit"
                  className="adm-btn solid"
                  style={{ width: "100%", marginTop: 18 }}
                  disabled={signingIn}
                >
                  {signingIn ? (
                    <>
                      <span className="adm-spinner" aria-hidden="true" />
                      <span>Signing in…</span>
                    </>
                  ) : (
                    "Sign in"
                  )}
                </button>
              </form>
            </div>
          </section>
        ) : (
          <section id="dashboardView">
            <div className="adm-page-head">
              <h1>
                Catalogue Manager. <span>Categories &amp; Products</span>
              </h1>
              <div className="adm-stats">
                <span className="adm-stat-chip">{seriesList.length} categories</span>
                <span className="adm-stat-chip">
                  {liveTotalProducts} products
                  {totalProducts !== liveTotalProducts
                    ? ` (${totalProducts > liveTotalProducts ? "+" : ""}${totalProducts - liveTotalProducts} draft)`
                    : ""}
                </span>
                {pendingChanges.length > 0 && (
                  <span className="adm-stat-chip">{pendingChanges.length} unpublished</span>
                )}
              </div>
            </div>

            {pendingChanges.length > 0 && (
              <div className="adm-pending-bar" role="status">
                <span>
                  You have {pendingChanges.length} unpublished{" "}
                  {pendingChanges.length === 1 ? "change" : "changes"}
                </span>
                <button ref={reviewBtnRef} type="button" onClick={() => setReviewOpen(true)}>
                  Review
                </button>
              </div>
            )}

            <div className="adm-seg-wrap">
              <div className="adm-seg" role="tablist" aria-label="Catalogue sections">
                {[
                  { id: "products", label: "Products" },
                  { id: "edit", label: "Add / Edit" },
                  { id: "categories", label: "Categories" },
                ].map((t, idx) => (
                  <button
                    key={t.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    id={`adm-tab-${t.id}`}
                    className="adm-seg-btn"
                    role="tab"
                    aria-selected={activeTab === t.id}
                    tabIndex={activeTab === t.id ? 0 : -1}
                    onClick={() => setActiveTab(t.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === "products" && (
              <div id="browseTab" role="tabpanel" aria-labelledby="adm-tab-products">
                <div className="adm-toolbar">
                  <div className="adm-search-wrap">
                    <input
                      type="search"
                      className="adm-input"
                      placeholder="Search by code or name…"
                      aria-label="Search products"
                      value={browseSearch}
                      onChange={(e) => {
                        setBrowseSearch(e.target.value);
                        setBrowsePage(1);
                      }}
                    />
                    {browseSearch && (
                      <button
                        type="button"
                        className="adm-search-clear"
                        aria-label="Clear search"
                        onClick={() => {
                          setBrowseSearch("");
                          setBrowsePage(1);
                        }}
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <select
                    className="adm-select"
                    aria-label="Filter by category"
                    value={browseFilter}
                    onChange={(e) => {
                      setBrowseFilter(e.target.value);
                      setBrowsePage(1);
                    }}
                  >
                    <option value="all">All categories ({totalProducts})</option>
                    {seriesList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({(s.products || []).length})
                      </option>
                    ))}
                  </select>
                </div>

                <p className="adm-browse-count" style={{ marginBottom: 10 }}>
                  {browseItems.length
                    ? `Showing ${browseStart + 1} to ${browseStart + browsePageItems.length} of ${browseItems.length} · Page ${safeBrowsePage} of ${browseTotalPages}`
                    : "0 products found"}
                </p>

                {browsePageItems.length ? (
                  <div className="adm-prod-list">
                    {browsePageItems.map(({ series, prod }) => (
                      <div key={prod.slug} className="adm-prod-row">
                        <img
                          className="adm-prod-thumb"
                          src={resolveImg(prod.image) || DEFAULT_PREVIEW_IMG}
                          alt={prod.name}
                          width="56"
                          height="56"
                          loading="lazy"
                          decoding="async"
                        />
                        <button
                          type="button"
                          className="adm-prod-main"
                          onClick={() => handleEditProduct(prod)}
                        >
                          <span style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            {prod.code && <span className="adm-prod-code">{prod.code}</span>}
                            {(() => {
                              const status = getProdDraftStatus(prod);
                              return status ? (
                                <span
                                  style={{
                                    fontSize: 11.5,
                                    fontWeight: 500,
                                    padding: "2px 8px",
                                    borderRadius: 999,
                                    background: "#eef4fa",
                                    color: "var(--blue-d)",
                                    border: "1px solid #c9ddf0",
                                  }}
                                >
                                  {status}
                                </span>
                              ) : null;
                            })()}
                          </span>
                          <span className="adm-prod-name">{prod.name}</span>
                          <span className="adm-prod-chip">
                            {series.name} → {prod.subgroup || "General"}
                          </span>
                        </button>
                        <button
                          type="button"
                          className="adm-kebab"
                          aria-label={`Actions for ${prod.name}`}
                          aria-expanded={openProdMenu === prod.slug}
                          onClick={() => setOpenProdMenu((v) => (v === prod.slug ? "" : prod.slug))}
                        >
                          ⋮
                        </button>
                        {openProdMenu === prod.slug && (
                          <div className="adm-row-menu" role="menu">
                            <button type="button" role="menuitem" onClick={() => handleEditProduct(prod)}>
                              Edit product
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              className="danger"
                              onClick={() => {
                                setOpenProdMenu("");
                                setDeleteProdTarget(prod);
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="adm-empty">
                    <p className="adm-muted">No products match your search.</p>
                    <button
                      type="button"
                      className="adm-btn sm"
                      onClick={() => {
                        setBrowseSearch("");
                        setBrowseFilter("all");
                        setBrowsePage(1);
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}

                {browseTotalPages > 1 && (
                  <nav className="adm-pager" aria-label="Product list pagination">
                    <button
                      type="button"
                      className="adm-btn sm ghost"
                      disabled={safeBrowsePage === 1}
                      onClick={() => {
                        setBrowsePage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Prev
                    </button>
                    <div className="adm-pager-info">
                      <span>Page</span>
                      <select
                        className="adm-pager-select"
                        aria-label="Jump to page"
                        value={safeBrowsePage}
                        onChange={(e) => {
                          setBrowsePage(Number(e.target.value));
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        {Array.from({ length: browseTotalPages }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <span>of {browseTotalPages}</span>
                    </div>
                    <button
                      type="button"
                      className="adm-btn sm ghost"
                      disabled={safeBrowsePage === browseTotalPages}
                      onClick={() => {
                        setBrowsePage((p) => Math.min(browseTotalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Next
                    </button>
                  </nav>
                )}
              </div>
            )}

            {activeTab === "edit" && (
              <div id="productTab" role="tabpanel" aria-labelledby="adm-tab-edit">
                <div className="adm-split">
                  <form id="productForm" className="adm-form-pad" noValidate onSubmit={handleProductSubmit}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                      <h2 className="adm-card-title">
                        {editProdSlug ? `Edit: ${pCode || pName}` : "Add New Product"}
                      </h2>
                      <button
                        type="button"
                        className="adm-link-btn"
                        onClick={() => (formDirty ? setClearConfirmOpen(true) : resetProductForm())}
                      >
                        Clear form
                      </button>
                    </div>

                    <div className={`adm-acc${openAcc.basic ? " open" : ""}`}>
                      <button
                        type="button"
                        className="adm-acc-head"
                        aria-expanded={openAcc.basic}
                        onClick={() => setOpenAcc((p) => ({ ...p, basic: !p.basic }))}
                      >
                        <div className="adm-acc-head-txt">
                          <strong>Basic information</strong>
                          <small>{pName.trim() || `${selectedCatObj?.name || "Category"} · Required details`}</small>
                        </div>
                        <span className="adm-acc-chev" aria-hidden="true" />
                      </button>
                      <div className="adm-acc-body">
                        <div className="adm-acc-inner">
                          <div className="adm-acc-pad">
                            <div className="adm-field">
                              <label htmlFor="field-pSeries" className="adm-label">
                                Category (Series)<span className="adm-req">*</span>
                              </label>
                              <select
                                id="field-pSeries"
                                className="adm-select"
                                aria-required="true"
                                aria-invalid={Boolean(formErrors.pSeries)}
                                value={pSeries}
                                onChange={(e) => {
                                  handleSeriesChange(e.target.value);
                                  setFormErrors((prev) => ({ ...prev, pSeries: "" }));
                                }}
                              >
                                {seriesList.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name} ({(s.products || []).length})
                                  </option>
                                ))}
                              </select>
                              {formErrors.pSeries && <span className="adm-err-txt">{formErrors.pSeries}</span>}
                            </div>

                            <div className="adm-field">
                              <label htmlFor="pSubgroup" className="adm-label">
                                Sub-category<span className="adm-req">*</span>
                              </label>
                              <select
                                id="pSubgroup"
                                className="adm-select"
                                aria-required="true"
                                value={pSubgroup}
                                onChange={(e) => setPSubgroup(e.target.value)}
                              >
                                {currentSubgroups.map((sg) => (
                                  <option key={sg} value={sg}>
                                    {sg}
                                  </option>
                                ))}
                                <option value="__new__">+ Add new sub-category…</option>
                              </select>
                              {pSubgroup === "__new__" && (
                                <>
                                  <input
                                    id="field-pSubgroupNew"
                                    className="adm-input"
                                    type="text"
                                    placeholder="Enter new sub-category name"
                                    aria-invalid={Boolean(formErrors.pSubgroupNew)}
                                    value={pSubgroupNew}
                                    onChange={(e) => {
                                      setPSubgroupNew(e.target.value);
                                      setFormErrors((prev) => ({ ...prev, pSubgroupNew: "" }));
                                    }}
                                  />
                                  {formErrors.pSubgroupNew && (
                                    <span className="adm-err-txt">{formErrors.pSubgroupNew}</span>
                                  )}
                                </>
                              )}
                            </div>

                            <div className="adm-field">
                              <label htmlFor="pCode" className="adm-label">
                                Product Code
                              </label>
                              <input
                                id="pCode"
                                className="adm-input"
                                type="text"
                                placeholder="e.g. PHI-102"
                                value={pCode}
                                onChange={(e) => setPCode(e.target.value)}
                              />
                            </div>

                            <div className="adm-field">
                              <label htmlFor="field-pName" className="adm-label">
                                Product Name<span className="adm-req">*</span>
                              </label>
                              <input
                                id="field-pName"
                                className="adm-input"
                                type="text"
                                aria-required="true"
                                aria-invalid={Boolean(formErrors.pName)}
                                aria-describedby={formErrors.pName ? "err-pName" : undefined}
                                placeholder="e.g. Electric ICU Bed 5-Function"
                                value={pName}
                                onChange={(e) => {
                                  setPName(e.target.value);
                                  setFormErrors((prev) => ({ ...prev, pName: "" }));
                                }}
                                onBlur={() => {
                                  if (!pName.trim()) setFormErrors((prev) => ({ ...prev, pName: "Product name is required." }));
                                }}
                              />
                              {formErrors.pName && (
                                <span id="err-pName" className="adm-err-txt">
                                  {formErrors.pName}
                                </span>
                              )}
                            </div>

                            <div className="adm-field">
                              <div className="adm-label-row">
                                <label htmlFor="field-pSummary" className="adm-label">
                                  Short Summary<span className="adm-req">*</span>
                                </label>
                                <span className={`adm-count${pSummary.length > 120 ? " warn" : ""}`}>
                                  {pSummary.length} / 120
                                </span>
                              </div>
                              <input
                                id="field-pSummary"
                                className="adm-input"
                                type="text"
                                aria-required="true"
                                aria-invalid={Boolean(formErrors.pSummary)}
                                aria-describedby={formErrors.pSummary ? "err-pSummary" : undefined}
                                placeholder="One-line summary shown on product cards"
                                value={pSummary}
                                onChange={(e) => {
                                  setPSummary(e.target.value);
                                  setFormErrors((prev) => ({ ...prev, pSummary: "" }));
                                }}
                                onBlur={() => {
                                  if (!pSummary.trim())
                                    setFormErrors((prev) => ({ ...prev, pSummary: "Short summary is required." }));
                                }}
                              />
                              {formErrors.pSummary && (
                                <span id="err-pSummary" className="adm-err-txt">
                                  {formErrors.pSummary}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className={`adm-acc${openAcc.specs ? " open" : ""}`}>
                      <button
                        type="button"
                        className="adm-acc-head"
                        aria-expanded={openAcc.specs}
                        onClick={() => setOpenAcc((p) => ({ ...p, specs: !p.specs }))}
                      >
                        <div className="adm-acc-head-txt">
                          <strong>Specifications</strong>
                          <small>
                            {previewBadges.length || pDimensions
                              ? [...previewBadges, pDimensions ? "Dimensions added" : ""].filter(Boolean).join(" · ")
                              : "Motors, cranks, functions & dimensions"}
                          </small>
                        </div>
                        <span className="adm-acc-chev" aria-hidden="true" />
                      </button>
                      <div className="adm-acc-body">
                        <div className="adm-acc-inner">
                          <div className="adm-acc-pad">
                            <div className="adm-row-3">
                              <div className="adm-field">
                                <label htmlFor="pMotors" className="adm-label">
                                  Motors
                                </label>
                                <input
                                  id="pMotors"
                                  className="adm-input"
                                  type="number"
                                  inputMode="numeric"
                                  min="0"
                                  placeholder="—"
                                  value={pMotors}
                                  onChange={(e) => setPMotors(e.target.value)}
                                />
                              </div>
                              <div className="adm-field">
                                <label htmlFor="pCranks" className="adm-label">
                                  Cranks
                                </label>
                                <input
                                  id="pCranks"
                                  className="adm-input"
                                  type="number"
                                  inputMode="numeric"
                                  min="0"
                                  placeholder="—"
                                  value={pCranks}
                                  onChange={(e) => setPCranks(e.target.value)}
                                />
                              </div>
                              <div className="adm-field">
                                <label htmlFor="pFunctions" className="adm-label">
                                  Functions
                                </label>
                                <input
                                  id="pFunctions"
                                  className="adm-input"
                                  type="number"
                                  inputMode="numeric"
                                  min="0"
                                  placeholder="—"
                                  value={pFunctions}
                                  onChange={(e) => setPFunctions(e.target.value)}
                                />
                              </div>
                            </div>

                            <div className="adm-field">
                              <label htmlFor="pDimensions" className="adm-label">
                                Dimensions
                              </label>
                              <textarea
                                ref={dimRef}
                                id="pDimensions"
                                className="adm-textarea"
                                rows={2}
                                placeholder="L x W x H mm"
                                value={pDimensions}
                                onChange={(e) => setPDimensions(e.target.value)}
                              />
                              <div className="adm-dim-helper">
                                <input
                                  className="adm-input"
                                  type="number"
                                  inputMode="numeric"
                                  placeholder="L (mm)"
                                  aria-label="Length in mm"
                                  value={dimL}
                                  onChange={(e) => setDimL(e.target.value)}
                                />
                                <input
                                  className="adm-input"
                                  type="number"
                                  inputMode="numeric"
                                  placeholder="W (mm)"
                                  aria-label="Width in mm"
                                  value={dimW}
                                  onChange={(e) => setDimW(e.target.value)}
                                />
                                <input
                                  className="adm-input"
                                  type="number"
                                  inputMode="numeric"
                                  placeholder="H (mm)"
                                  aria-label="Height in mm"
                                  value={dimH}
                                  onChange={(e) => setDimH(e.target.value)}
                                />
                                <button
                                  type="button"
                                  className="adm-btn sm"
                                  onClick={() => {
                                    if (dimL || dimW || dimH) {
                                      setPDimensions(
                                        `Overall Approx. Size: ${dimL || "—"}L x ${dimW || "—"}W x ${dimH || "—"}H mm`
                                      );
                                    }
                                  }}
                                >
                                  Fill
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className={`adm-acc${openAcc.highlights ? " open" : ""}`}>
                      <button
                        type="button"
                        className="adm-acc-head"
                        aria-expanded={openAcc.highlights}
                        onClick={() => setOpenAcc((p) => ({ ...p, highlights: !p.highlights }))}
                      >
                        <div className="adm-acc-head-txt">
                          <strong>Key highlights</strong>
                          <small>{cleanHighlights.length} / 4 bullets added</small>
                        </div>
                        <span className="adm-acc-chev" aria-hidden="true" />
                      </button>
                      <div className="adm-acc-body">
                        <div className="adm-acc-inner">
                          <div className="adm-acc-pad">
                            <div className="adm-label-row">
                              <span className="adm-label">Highlights (max 4)</span>
                              <span className="adm-count">{cleanHighlights.length} / 4</span>
                            </div>
                            <div className="adm-kv-list">
                              {pHighlights.map((val, idx) => (
                                <div key={idx} className="adm-hl-row">
                                  <input
                                    className="adm-input"
                                    type="text"
                                    placeholder={`Highlight ${idx + 1}`}
                                    aria-label={`Highlight ${idx + 1}`}
                                    value={val}
                                    onChange={(e) => {
                                      const v = e.target.value;
                                      setPHighlights((prev) => prev.map((x, i) => (i === idx ? v : x)));
                                    }}
                                  />
                                  <button
                                    type="button"
                                    className="adm-icon-btn"
                                    aria-label={`Remove highlight ${idx + 1}`}
                                    onClick={() =>
                                      setPHighlights((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : [""]))
                                    }
                                  >
                                    ×
                                  </button>
                                </div>
                              ))}
                            </div>
                            {pHighlights.length < 4 && (
                              <button
                                type="button"
                                className="adm-btn sm ghost"
                                style={{ marginTop: 10 }}
                                onClick={() => setPHighlights((prev) => [...prev, ""])}
                              >
                                + Add highlight
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className={`adm-acc${openAcc.image ? " open" : ""}`}>
                      <button
                        type="button"
                        className="adm-acc-head"
                        aria-expanded={openAcc.image}
                        onClick={() => setOpenAcc((p) => ({ ...p, image: !p.image }))}
                      >
                        <div className="adm-acc-head-txt">
                          <strong>
                            Image<span className="adm-req">*</span>
                          </strong>
                          <small>
                            {draftImageUpload?.origName || (pImagePath ? "Current product image" : "Required — PNG, JPG or WebP")}
                          </small>
                        </div>
                        <span className="adm-acc-chev" aria-hidden="true" />
                      </button>
                      <div className="adm-acc-body">
                        <div className="adm-acc-inner">
                          <div className="adm-acc-pad">
                            <div className="adm-upload-box">
                              <input
                                ref={fileInputRef}
                                id="pFileInput"
                                className="adm-hidden-input"
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    processImageFile(f, pWatermark, false);
                                    setFormErrors((prev) => ({ ...prev, pImage: "" }));
                                  }
                                }}
                              />
                              {(draftImageUpload || pImagePath) && (
                                <div className="adm-upload-preview">
                                  <img className="adm-upload-thumb" src={previewImgSrc} alt="Selected product" />
                                  <div className="adm-upload-meta">
                                    <strong>{draftImageUpload?.origName || "Existing image"}</strong>
                                    <small>
                                      {draftImageUpload
                                        ? `${draftImageUpload.origW}×${draftImageUpload.origH}px · ${formatBytes(draftImageUpload.origSize)}`
                                        : "Saved image path"}
                                    </small>
                                  </div>
                                </div>
                              )}
                              <div className="adm-upload-acts">
                                <button
                                  type="button"
                                  id="field-pImage"
                                  className="adm-btn sm"
                                  onClick={() => fileInputRef.current?.click()}
                                >
                                  Take photo or choose image
                                </button>
                                {(draftImageUpload || pImagePath) && (
                                  <button
                                    type="button"
                                    className="adm-btn sm ghost"
                                    onClick={() => {
                                      setDraftImageUpload(null);
                                      setPImagePath("");
                                      if (fileInputRef.current) fileInputRef.current.value = "";
                                    }}
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                              {draftImageUpload?.warn && <div className="adm-warn">{draftImageUpload.warn}</div>}
                            </div>
                            {formErrors.pImage && (
                              <span className="adm-err-txt" style={{ display: "block", marginTop: 8 }}>
                                {formErrors.pImage}
                              </span>
                            )}

                            <label className="adm-switch-row">
                              <span className="adm-switch-txt">
                                <strong>Apply PHIABLE watermark</strong>
                                <small>Add PHIABLE watermark; images that already have a watermark are left unchanged.</small>
                              </span>
                              <span className="adm-switch">
                                <input
                                  type="checkbox"
                                  checked={pWatermark}
                                  onChange={(e) => {
                                    const next = e.target.checked;
                                    setPWatermark(next);
                                    const f = fileInputRef.current?.files?.[0];
                                    if (f) processImageFile(f, next, false);
                                  }}
                                />
                                <span className="adm-switch-track" aria-hidden="true" />
                              </span>
                            </label>

                            <details className="adm-advanced">
                              <summary>Advanced</summary>
                              <div className="adm-field">
                                <label htmlFor="pImagePath" className="adm-label">
                                  Image path (auto-filled)
                                </label>
                                <input id="pImagePath" className="adm-input" type="text" readOnly value={pImagePath} />
                              </div>
                            </details>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className={`adm-acc${openAcc.tech ? " open" : ""}`}>
                      <button
                        type="button"
                        className="adm-acc-head"
                        aria-expanded={openAcc.tech}
                        onClick={() => setOpenAcc((p) => ({ ...p, tech: !p.tech }))}
                      >
                        <div className="adm-acc-head-txt">
                          <strong>Technical data</strong>
                          <small>
                            {cleanTechRows.length ? `${cleanTechRows.length} spec row(s)` : "Optional key / value rows"}
                          </small>
                        </div>
                        <span className="adm-acc-chev" aria-hidden="true" />
                      </button>
                      <div className="adm-acc-body">
                        <div className="adm-acc-inner">
                          <div className="adm-acc-pad">
                            <div className="adm-kv-list">
                              {pTechRows.map((row, idx) => (
                                <div key={idx} className="adm-kv-row">
                                  <input
                                    className="adm-input"
                                    type="text"
                                    placeholder={techPh.k}
                                    aria-label={`Spec label ${idx + 1}`}
                                    value={row.k}
                                    onChange={(e) => {
                                      const v = e.target.value;
                                      setPTechRows((prev) => prev.map((r, i) => (i === idx ? { ...r, k: v } : r)));
                                    }}
                                  />
                                  <input
                                    className="adm-input"
                                    type="text"
                                    placeholder={techPh.v}
                                    aria-label={`Spec value ${idx + 1}`}
                                    value={row.v}
                                    onChange={(e) => {
                                      const v = e.target.value;
                                      setPTechRows((prev) => prev.map((r, i) => (i === idx ? { ...r, v } : r)));
                                    }}
                                  />
                                  <button
                                    type="button"
                                    className="adm-icon-btn"
                                    aria-label={`Remove spec row ${idx + 1}`}
                                    onClick={() => setPTechRows((prev) => prev.filter((_, i) => i !== idx))}
                                  >
                                    ×
                                  </button>
                                </div>
                              ))}
                            </div>
                            <button
                              type="button"
                              className="adm-btn sm ghost"
                              style={{ marginTop: 10 }}
                              onClick={() => setPTechRows((prev) => [...prev, { k: "", v: "" }])}
                            >
                              + Add spec row
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="adm-sticky-bar">
                      <button type="submit" className="adm-btn solid">
                        {editProdSlug ? "Save changes" : "Save product"}
                      </button>
                      <button
                        ref={previewBtnRef}
                        type="button"
                        id="admPreviewBtn"
                        className="adm-btn adm-preview-trigger"
                        onClick={() => setPreviewOpen(true)}
                      >
                        Preview
                      </button>
                    </div>
                  </form>

                  <aside className="adm-preview-col" aria-label="Live product preview">
                    <div className="adm-card">
                      <h3 className="adm-preview-head">
                        Live preview. <span>Read only</span>
                      </h3>
                      <div className="adm-prev-seg">
                        <button
                          type="button"
                          className={previewMode === "card" ? "on" : ""}
                          onClick={() => setPreviewMode("card")}
                        >
                          Card
                        </button>
                        <button
                          type="button"
                          className={previewMode === "details" ? "on" : ""}
                          onClick={() => setPreviewMode("details")}
                        >
                          Details
                        </button>
                      </div>
                      {debouncedPreview && <PreviewContent mode={previewMode} {...debouncedPreview} />}
                    </div>
                  </aside>
                </div>
              </div>
            )}

            {activeTab === "categories" && (
              <div id="categoryTab" role="tabpanel" aria-labelledby="adm-tab-categories">
                <div className="adm-cat-split">
                  <form className="adm-card" noValidate onSubmit={handleCategorySubmit}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                      <h2 className="adm-card-title">
                        {editCatId ? `Edit Category: ${cName}` : "Add New Category"}
                      </h2>
                      <button type="button" className="adm-link-btn" onClick={resetCategoryForm}>
                        Clear
                      </button>
                    </div>

                    <div className="adm-field">
                      <label htmlFor="cName" className="adm-label">
                        Category Name<span className="adm-req">*</span>
                      </label>
                      <input
                        id="cName"
                        className="adm-input"
                        type="text"
                        aria-invalid={Boolean(catErrors.name)}
                        placeholder="e.g. Modular OT Equipment"
                        value={cName}
                        onChange={(e) => {
                          setCName(e.target.value);
                          if (!editCatId && cSlugLocked) setCId(slugify(e.target.value));
                          setCatErrors((p) => ({ ...p, name: "" }));
                        }}
                      />
                      {catErrors.name && <span className="adm-err-txt">{catErrors.name}</span>}
                    </div>

                    <div className="adm-field">
                      <div className="adm-label-row">
                        <label htmlFor="cId" className="adm-label">
                          URL Slug / ID<span className="adm-req">*</span>
                        </label>
                        <button
                          type="button"
                          className="adm-link-btn"
                          style={{ minHeight: 28, fontSize: 12.5 }}
                          onClick={() => setCSlugLocked((v) => !v)}
                        >
                          {cSlugLocked ? "Edit slug" : "Lock slug"}
                        </button>
                      </div>
                      <input
                        id="cId"
                        className="adm-input"
                        type="text"
                        readOnly={cSlugLocked}
                        aria-invalid={Boolean(catErrors.id)}
                        placeholder="e.g. modular-ot"
                        value={cId}
                        onChange={(e) => {
                          setCId(slugify(e.target.value));
                          setCatErrors((p) => ({ ...p, id: "" }));
                        }}
                      />
                      {editCatId && !cSlugLocked && (
                        <div className="adm-warn">Changing the slug of an existing category updates its URL.</div>
                      )}
                      {catErrors.id && <span className="adm-err-txt">{catErrors.id}</span>}
                    </div>

                    <div className="adm-field">
                      <div className="adm-label-row">
                        <label htmlFor="cDesc" className="adm-label">
                          Short Description<span className="adm-req">*</span>
                        </label>
                        <span className={`adm-count${cDesc.length > 100 ? " warn" : ""}`}>
                          {cDesc.length} / 100
                        </span>
                      </div>
                      <input
                        id="cDesc"
                        className="adm-input"
                        type="text"
                        aria-invalid={Boolean(catErrors.desc)}
                        placeholder="Brief description shown on the Product Range tile"
                        value={cDesc}
                        onChange={(e) => {
                          setCDesc(e.target.value);
                          setCatErrors((p) => ({ ...p, desc: "" }));
                        }}
                      />
                      {catErrors.desc && <span className="adm-err-txt">{catErrors.desc}</span>}
                    </div>

                    <div className="adm-field">
                      <label htmlFor="cSubDraft" className="adm-label">
                        Sub-categories
                      </label>
                      <div className="adm-chip-add-row">
                        <input
                          id="cSubDraft"
                          className="adm-input"
                          type="text"
                          placeholder="Type name, press Enter or Add"
                          value={cSubDraft}
                          onChange={(e) => {
                            if (e.target.value.includes(",")) {
                              setCSubDraft(e.target.value);
                              window.setTimeout(addSubChipFromDraft, 0);
                            } else {
                              setCSubDraft(e.target.value);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === ",") {
                              e.preventDefault();
                              addSubChipFromDraft();
                            }
                          }}
                        />
                        <button type="button" className="adm-btn sm" onClick={addSubChipFromDraft}>
                          Add
                        </button>
                      </div>
                      {cSubChips.length > 0 && (
                        <div className="adm-chips-edit">
                          {cSubChips.map((chip) => (
                            <span key={chip} className="adm-chip-tag">
                              <span>{chip}</span>
                              <button
                                type="button"
                                aria-label={`Remove ${chip}`}
                                onClick={() => setCSubChips((prev) => prev.filter((x) => x !== chip))}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="adm-field">
                      <span className="adm-label">
                        Category Image{editCatId ? " (optional to replace)" : ""}
                        {!editCatId && <span className="adm-req">*</span>}
                      </span>
                      <div className="adm-upload-box">
                        <input
                          ref={catFileInputRef}
                          className="adm-hidden-input"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) processImageFile(f, cWatermark, true);
                          }}
                        />
                        {(cImageUpload || cImagePath) && (
                          <div className="adm-upload-preview">
                            <img
                              className="adm-upload-thumb tile-crop"
                              src={cImageUpload?.objectUrl || resolveImg(cImagePath)}
                              alt="Category tile 4:3 preview"
                            />
                            <div className="adm-upload-meta">
                              <strong>{cImageUpload?.origName || "Current tile image"}</strong>
                              <small>4:3 home-page tile crop guide</small>
                            </div>
                          </div>
                        )}
                        <div className="adm-upload-acts">
                          <button
                            type="button"
                            className="adm-btn sm"
                            onClick={() => catFileInputRef.current?.click()}
                          >
                            Take photo or choose image
                          </button>
                          {(cImageUpload || cImagePath) && (
                            <button
                              type="button"
                              className="adm-btn sm ghost"
                              onClick={() => {
                                setCImageUpload(null);
                                setCImagePath("");
                                if (catFileInputRef.current) catFileInputRef.current.value = "";
                              }}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        {cImageUpload?.warn && <div className="adm-warn">{cImageUpload.warn}</div>}
                      </div>
                      {catErrors.image && <span className="adm-err-txt">{catErrors.image}</span>}
                    </div>

                    <label className="adm-switch-row">
                      <span className="adm-switch-txt">
                        <strong>Apply PHIABLE watermark</strong>
                        <small>Add PHIABLE watermark to the uploaded category image.</small>
                      </span>
                      <span className="adm-switch">
                        <input
                          type="checkbox"
                          checked={cWatermark}
                          onChange={(e) => {
                            const next = e.target.checked;
                            setCWatermark(next);
                            const f = catFileInputRef.current?.files?.[0];
                            if (f) processImageFile(f, next, true);
                          }}
                        />
                        <span className="adm-switch-track" aria-hidden="true" />
                      </span>
                    </label>

                    <button type="submit" className="adm-btn solid" style={{ width: "100%", marginTop: 16 }}>
                      {editCatId ? "Update category" : "Add category"}
                    </button>
                  </form>

                  <div style={{ marginTop: 16 }}>
                    <h2 className="adm-card-title" style={{ marginBottom: 12 }}>
                      Existing Categories ({seriesList.length})
                    </h2>
                    <div className="adm-cat-list">
                      {seriesList.map((s) => {
                        const isOpen = expandedCatId === s.id;
                        const count = (s.products || []).length;
                        return (
                          <div key={s.id} className="adm-cat-card">
                            <div className="adm-cat-row">
                              <button
                                type="button"
                                className="adm-cat-toggle"
                                aria-expanded={isOpen}
                                onClick={() => setExpandedCatId((v) => (v === s.id ? "" : s.id))}
                              >
                                <strong>{s.name}</strong>
                                <span className="adm-cat-meta">
                                  <span>{count} products</span>
                                  <span className="adm-id-chip">{s.id}</span>
                                </span>
                              </button>
                              <button
                                type="button"
                                className="adm-kebab"
                                aria-label={`Actions for ${s.name}`}
                                aria-expanded={openCatMenu === s.id}
                                onClick={() => setOpenCatMenu((v) => (v === s.id ? "" : s.id))}
                              >
                                ⋮
                              </button>
                            </div>

                            {openCatMenu === s.id && (
                              <div className="adm-row-menu" role="menu">
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenCatMenu("");
                                    setEditCatId(s.id);
                                    setCName(s.name);
                                    setCId(s.id);
                                    setCSlugLocked(true);
                                    setCDesc(s.description || "");
                                    setCSubChips(s.subgroups || []);
                                    setCImagePath(s.image || (s.products?.[0]?.image || ""));
                                    setCImageUpload(null);
                                    if (catFileInputRef.current) catFileInputRef.current.value = "";
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                  }}
                                >
                                  Edit category
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="danger"
                                  onClick={() => {
                                    setOpenCatMenu("");
                                    setDeleteCatTyped("");
                                    setDeleteCatTarget(s);
                                  }}
                                >
                                  Delete
                                </button>
                              </div>
                            )}

                            {isOpen && (
                              <div className="adm-cat-body">
                                <small>Sub-categories</small>
                                {s.subgroups?.length ? (
                                  <div className="adm-chips-edit" style={{ marginTop: 0 }}>
                                    {s.subgroups.map((sg) => (
                                      <span key={sg} className="adm-chip-tag" style={{ paddingRight: 12 }}>
                                        {sg}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="adm-muted">No sub-categories yet.</p>
                                )}
                                <div className="adm-chip-add-row" style={{ marginTop: 12 }}>
                                  <input
                                    className="adm-input"
                                    type="text"
                                    placeholder="Add sub-category…"
                                    aria-label={`Add sub-category to ${s.name}`}
                                    value={quickSubDraft[s.id] || ""}
                                    onChange={(e) =>
                                      setQuickSubDraft((prev) => ({ ...prev, [s.id]: e.target.value }))
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleQuickAddSub(s.id);
                                      }
                                    }}
                                  />
                                  <button
                                    type="button"
                                    className="adm-btn sm"
                                    onClick={() => handleQuickAddSub(s.id)}
                                  >
                                    Add
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {previewOpen && debouncedPreview && (
        <div
          className="adm-sheet-backdrop"
          onClick={(e) => e.target === e.currentTarget && setPreviewOpen(false)}
        >
          <div ref={sheetRef} className="adm-sheet full" role="dialog" aria-modal="true" aria-label="Product preview">
            <div className="adm-sheet-handle" aria-hidden="true" />
            <div className="adm-sheet-head">
              <h3>Live preview</h3>
              <button
                type="button"
                className="adm-sheet-close"
                aria-label="Close preview"
                onClick={() => setPreviewOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="adm-sheet-body">
              <div className="adm-prev-seg">
                <button
                  type="button"
                  className={previewMode === "card" ? "on" : ""}
                  onClick={() => setPreviewMode("card")}
                >
                  Card
                </button>
                <button
                  type="button"
                  className={previewMode === "details" ? "on" : ""}
                  onClick={() => setPreviewMode("details")}
                >
                  Details
                </button>
              </div>
              <PreviewContent mode={previewMode} {...debouncedPreview} />
            </div>
          </div>
        </div>
      )}

      {reviewOpen && (
        <div
          className="adm-sheet-backdrop"
          onClick={(e) => e.target === e.currentTarget && setReviewOpen(false)}
        >
          <div ref={sheetRef} className="adm-sheet" role="dialog" aria-modal="true" aria-label="Review unpublished changes">
            <div className="adm-sheet-handle" aria-hidden="true" />
            <div className="adm-sheet-head">
              <h3>Unpublished changes ({pendingChanges.length})</h3>
              <button type="button" className="adm-sheet-close" aria-label="Close" onClick={() => setReviewOpen(false)}>
                ×
              </button>
            </div>
            <div className="adm-sheet-body">
              <div className="adm-change-list">
                {pendingChanges.map((ch) => (
                  <div key={ch.id} className="adm-change-item">
                    <span className={`adm-change-tag${ch.type === "deleted" ? " deleted" : ""}`}>{ch.type}</span>
                    <span>{ch.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="adm-sheet-acts">
                <button type="button" className="adm-btn ghost adm-sheet-cancel" onClick={handleDiscardAll}>
                  Discard all
                </button>
                <button type="button" className="adm-btn solid" disabled={publishing} onClick={handlePublish}>
                  Publish now
                </button>
            </div>
          </div>
        </div>
      )}

      {publishConfirmOpen && (
        <div
          className="adm-sheet-backdrop"
          onClick={(e) => e.target === e.currentTarget && setPublishConfirmOpen(false)}
        >
          <div ref={sheetRef} className="adm-sheet" role="dialog" aria-modal="true" aria-label="Confirm publish">
            <div className="adm-sheet-handle" aria-hidden="true" />
            <div className="adm-sheet-head">
              <h3>Publish {pendingChanges.length} change(s)?</h3>
              <button
                type="button"
                className="adm-sheet-close"
                aria-label="Close"
                onClick={() => setPublishConfirmOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="adm-sheet-body">
              <p className="adm-muted">
                All staged additions, edits, and deletions will be saved live to the public PHIABLE catalogue.
              </p>
            </div>
            <div className="adm-sheet-acts">
              <button type="button" className="adm-btn ghost adm-sheet-cancel" onClick={() => setPublishConfirmOpen(false)}>
                Cancel
              </button>
              <button type="button" className="adm-btn solid" disabled={publishing} onClick={handlePublish}>
                {publishing ? "Publishing…" : "Publish now"}
              </button>
            </div>
          </div>
        </div>
      )}

      {signOutConfirmOpen && (
        <div
          className="adm-sheet-backdrop"
          onClick={(e) => e.target === e.currentTarget && setSignOutConfirmOpen(false)}
        >
          <div ref={sheetRef} className="adm-sheet" role="dialog" aria-modal="true" aria-label="Confirm sign out">
            <div className="adm-sheet-handle" aria-hidden="true" />
            <div className="adm-sheet-head">
              <h3>Unpublished changes</h3>
              <button
                type="button"
                className="adm-sheet-close"
                aria-label="Close"
                onClick={() => setSignOutConfirmOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="adm-sheet-body">
              <p className="adm-muted">
                You have {pendingChanges.length} unpublished change(s). Sign out anyway?
              </p>
            </div>
            <div className="adm-sheet-acts">
              <button type="button" className="adm-btn ghost adm-sheet-cancel" onClick={() => setSignOutConfirmOpen(false)}>
                Cancel
              </button>
              <button type="button" className="adm-btn solid" onClick={performSignOut}>
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {clearConfirmOpen && (
        <div
          className="adm-sheet-backdrop"
          onClick={(e) => e.target === e.currentTarget && setClearConfirmOpen(false)}
        >
          <div ref={sheetRef} className="adm-sheet" role="dialog" aria-modal="true" aria-label="Clear form">
            <div className="adm-sheet-handle" aria-hidden="true" />
            <div className="adm-sheet-head">
              <h3>Clear unsaved form?</h3>
              <button type="button" className="adm-sheet-close" aria-label="Close" onClick={() => setClearConfirmOpen(false)}>
                ×
              </button>
            </div>
            <div className="adm-sheet-body">
              <p className="adm-muted">
                This removes all entered product fields and discards any image that has not been saved yet.
              </p>
            </div>
            <div className="adm-sheet-acts">
              <button type="button" className="adm-btn ghost adm-sheet-cancel" onClick={() => setClearConfirmOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="adm-btn solid"
                onClick={() => {
                  resetProductForm();
                  setClearConfirmOpen(false);
                  notify("Cleared unsaved product details.", "ok");
                }}
              >
                Clear form
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteProdTarget && (
        <div
          className="adm-sheet-backdrop"
          onClick={(e) => e.target === e.currentTarget && setDeleteProdTarget(null)}
        >
          <div ref={sheetRef} className="adm-sheet" role="dialog" aria-modal="true" aria-label="Delete product">
            <div className="adm-sheet-handle" aria-hidden="true" />
            <div className="adm-sheet-head">
              <h3>Delete product?</h3>
              <button type="button" className="adm-sheet-close" aria-label="Close" onClick={() => setDeleteProdTarget(null)}>
                ×
              </button>
            </div>
            <div className="adm-sheet-body">
              <p className="adm-muted">
                <strong>
                  {deleteProdTarget.code ? `${deleteProdTarget.code} · ` : ""}
                  {deleteProdTarget.name}
                </strong>{" "}
                will be removed from your draft catalogue until you publish.
              </p>
            </div>
            <div className="adm-sheet-acts">
              <button type="button" className="adm-btn ghost adm-sheet-cancel" onClick={() => setDeleteProdTarget(null)}>
                Cancel
              </button>
              <button type="button" className="adm-btn danger" onClick={confirmDeleteProduct}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteCatTarget && (
        <div
          className="adm-sheet-backdrop"
          onClick={(e) => e.target === e.currentTarget && setDeleteCatTarget(null)}
        >
          <div ref={sheetRef} className="adm-sheet" role="dialog" aria-modal="true" aria-label="Delete category">
            <div className="adm-sheet-handle" aria-hidden="true" />
            <div className="adm-sheet-head">
              <h3>Delete category?</h3>
              <button type="button" className="adm-sheet-close" aria-label="Close" onClick={() => setDeleteCatTarget(null)}>
                ×
              </button>
            </div>
            <div className="adm-sheet-body">
              <p className="adm-muted" style={{ marginBottom: 12 }}>
                <strong>{deleteCatTarget.name}</strong> contains{" "}
                <strong>{(deleteCatTarget.products || []).length} product(s)</strong>. Deleting it removes those
                products from your draft catalogue until you publish.
              </p>
              {(deleteCatTarget.products || []).length > 0 && (
                <div className="adm-field">
                  <label htmlFor="delCatConfirm" className="adm-label">
                    Type <strong>{deleteCatTarget.name}</strong> to confirm
                  </label>
                  <input
                    id="delCatConfirm"
                    className="adm-input"
                    type="text"
                    placeholder={deleteCatTarget.name}
                    value={deleteCatTyped}
                    onChange={(e) => setDeleteCatTyped(e.target.value)}
                  />
                </div>
              )}
            </div>
            <div className="adm-sheet-acts">
              <button type="button" className="adm-btn ghost adm-sheet-cancel" onClick={() => setDeleteCatTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="adm-btn danger"
                disabled={
                  (deleteCatTarget.products || []).length > 0 && deleteCatTyped.trim() !== deleteCatTarget.name
                }
                onClick={confirmDeleteCategory}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
