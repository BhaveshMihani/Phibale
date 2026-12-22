import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/admin.css";
import { useCatalogue, resolveImg } from "../context/CatalogueContext.jsx";

const AUTH_ENDPOINT = "/.netlify/functions/admin-auth";
const SAVE_ENDPOINT = "/.netlify/functions/admin-save";
const TOKEN_KEY = "phiable_admin_token";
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

export default function AdminPage() {
  const { data: liveData, setCatalogueData } = useCatalogue();

  const [isAuth, setIsAuth] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loginErr, setLoginErr] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [draftCat, setDraftCat] = useState(null);
  const [activeTab, setActiveTab] = useState("productTab");
  const [globalMsg, setGlobalMsg] = useState({ text: "", type: "" });
  const [toast, setToast] = useState({ text: "", type: "" });
  const [hasUnpublished, setHasUnpublished] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const toastTimerRef = useRef(null);

  function notify(text, type = "ok") {
    setGlobalMsg({ text, type });
    setToast({ text, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    if (text) {
      toastTimerRef.current = setTimeout(() => setToast({ text: "", type: "" }), 5000);
    }
  }

  // Image uploads
  const [draftImageUpload, setDraftImageUpload] = useState(null); // { filename, path, base64, previewUrl }
  const [stagedImageUploads, setStagedImageUploads] = useState([]);
  const fileInputRef = useRef(null);

  // Product form state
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
  const [pHighlights, setPHighlights] = useState("");
  const [pDimensions, setPDimensions] = useState("");
  const [pImagePath, setPImagePath] = useState("");
  const [pWatermark, setPWatermark] = useState(true);
  const [pTech, setPTech] = useState("");

  // Category & sub-category forms
  const [editCatId, setEditCatId] = useState("");
  const [cName, setCName] = useState("");
  const [cId, setCId] = useState("");
  const [cDesc, setCDesc] = useState("");
  const [cSubgroups, setCSubgroups] = useState("");
  const [cImagePath, setCImagePath] = useState("");
  const [cImageUpload, setCImageUpload] = useState(null);
  const [cWatermark, setCWatermark] = useState(true);
  const catFileInputRef = useRef(null);
  const [scParent, setScParent] = useState("");
  const [scName, setScName] = useState("");

  // Browse tab
  const [browseFilter, setBrowseFilter] = useState("all");
  const [browseSearch, setBrowseSearch] = useState("");
  const [browsePage, setBrowsePage] = useState(1);

  // Ensure noindex meta on admin page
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

  // Verify session on mount and pageshow (back button)
  useEffect(() => {
    async function verify() {
      const token = sessionStorage.getItem(TOKEN_KEY);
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
          sessionStorage.removeItem(TOKEN_KEY);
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
    const onPageShow = (e) => {
      if (e.persisted) verify();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // Close clear modal on Escape
  useEffect(() => {
    if (!clearModalOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setClearModalOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [clearModalOpen]);

  // Seed draft catalogue when liveData loads
  useEffect(() => {
    if (liveData && !draftCat) {
      const cloned = JSON.parse(JSON.stringify(liveData));
      setDraftCat(cloned);
      const firstSeries = cloned.series?.[0];
      if (firstSeries) {
        setPSeries(firstSeries.id);
        setScParent(firstSeries.id);
        const subs = getSeriesSubgroups(firstSeries);
        setPSubgroup(subs[0] || "__new__");
      }
    }
  }, [liveData, draftCat]);

  const seriesList = draftCat?.series || [];
  const totalProducts = useMemo(
    () => seriesList.reduce((sum, s) => sum + (s.products ? s.products.length : 0), 0),
    [seriesList]
  );

  const selectedCatObj = useMemo(
    () => seriesList.find((s) => s.id === pSeries) || null,
    [seriesList, pSeries]
  );

  const currentSubgroups = useMemo(
    () => getSeriesSubgroups(selectedCatObj),
    [selectedCatObj]
  );

  const selectedSubgroupLabel =
    pSubgroup === "__new__" ? pSubgroupNew.trim() || "General" : pSubgroup || "General";

  const highlightLines = useMemo(
    () =>
      pHighlights
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .slice(0, 4),
    [pHighlights]
  );

  const techRows = useMemo(
    () =>
      pTech
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.includes(":"))
        .map((l) => {
          const idx = l.indexOf(":");
          return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
        })
        .filter(([k, v]) => k && v),
    [pTech]
  );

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

  const browsePageNumbers = useMemo(() => {
    const out = [];
    for (let i = 1; i <= browseTotalPages; i++) {
      if (i === 1 || i === browseTotalPages || (i >= safeBrowsePage - 1 && i <= safeBrowsePage + 1)) {
        out.push(i);
      } else if (out[out.length - 1] !== "...") {
        out.push("...");
      }
    }
    return out;
  }, [browseTotalPages, safeBrowsePage]);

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
        setLoginErr(json.error || "Sign-in failed.");
        return;
      }
      sessionStorage.setItem(TOKEN_KEY, json.token);
      setLoginPass("");
      setIsAuth(true);
    } catch {
      setLoginErr("Authentication server unavailable. Run 'npx netlify-cli dev' locally or deploy on Netlify.");
    } finally {
      setSigningIn(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setIsAuth(false);
  }

  function handleSeriesChange(newId) {
    setPSeries(newId);
    const cat = seriesList.find((s) => s.id === newId);
    const subs = getSeriesSubgroups(cat);
    setPSubgroup(subs[0] || "__new__");
    setPSubgroupNew("");
  }

  function handleHighlightsChange(val) {
    const lines = val.split(/\r?\n/);
    const nonEmpty = lines.filter((l) => l.trim().length > 0);
    if (nonEmpty.length > 4) {
      setPHighlights(nonEmpty.slice(0, 4).join("\n"));
    } else {
      setPHighlights(val);
    }
  }

  async function processImageFile(file, applyWatermark) {
    if (!file) {
      setDraftImageUpload(null);
      return;
    }
    const slug = slugify((pName || "product") + "-" + (pCode || Date.now()));
    const filename = `${slug}.webp`;
    // Served via Netlify Blobs image function (or local fallback in netlify dev)
    const targetUrl = `/.netlify/functions/catalogue-image?name=${filename}`;
    setPImagePath(targetUrl);

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.src = objectUrl;
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
    });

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
    URL.revokeObjectURL(objectUrl);
    setDraftImageUpload({ filename, path: filename, base64, previewUrl: dataUrl });
  }

  function resetProductForm() {
    setEditProdSlug("");
    setPCode("");
    setPName("");
    setPSummary("");
    setPMotors("");
    setPCranks("");
    setPFunctions("");
    setPHighlights("");
    setPDimensions("");
    setPImagePath("");
    setPTech("");
    setPSubgroupNew("");
    setDraftImageUpload(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    const cat = seriesList.find((s) => s.id === pSeries) || seriesList[0];
    if (cat) {
      const subs = getSeriesSubgroups(cat);
      setPSubgroup(subs[0] || "__new__");
    }
  }

  function applyFormProductToCatalogue(baseCat, baseUploads) {
    const next = JSON.parse(JSON.stringify(baseCat));
    const targetSeries = next.series.find((s) => s.id === pSeries);
    if (!targetSeries) return { nextCat: next, nextUploads: baseUploads, appliedProd: null };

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
      image:
        pImagePath.trim() ||
        existingProd?.image ||
        "assets/optimized/products/electric-icu-bed-with-embedded-controls-phi-101.webp",
      width: existingProd?.width || 800,
      height: existingProd?.height || 600,
      description: highlightLines,
      dimensions: pDimensions.trim() || null,
      technical_data: techRows,
      motors: pMotors ? Number(pMotors) : null,
      cranks: pCranks ? Number(pCranks) : null,
      functions: pFunctions ? Number(pFunctions) : null,
    };

    if (!Array.isArray(targetSeries.products)) targetSeries.products = [];
    if (sameSeriesIdx !== -1) {
      targetSeries.products[sameSeriesIdx] = prodObj;
    } else {
      targetSeries.products.push(prodObj);
    }
    if (!Array.isArray(targetSeries.subgroups)) targetSeries.subgroups = [];
    if (!targetSeries.subgroups.includes(subgroup)) targetSeries.subgroups.push(subgroup);

    let nextUploads = [...baseUploads];
    if (draftImageUpload) {
      nextUploads = [
        ...nextUploads.filter((u) => u.path !== draftImageUpload.path),
        { path: draftImageUpload.path, base64: draftImageUpload.base64 },
      ];
    }

    return { nextCat: next, nextUploads, appliedProd: prodObj, targetSeries };
  }

  function handleProductSubmit(e) {
    e.preventDefault();
    if (!draftCat) return;
    const { nextCat, nextUploads, appliedProd, targetSeries } = applyFormProductToCatalogue(
      draftCat,
      stagedImageUploads
    );
    if (!appliedProd) return;
    setDraftCat(nextCat);
    setStagedImageUploads(nextUploads);
    setHasUnpublished(true);
    notify(
      `Staged "${appliedProd.name}" in ${targetSeries.name} (${appliedProd.subgroup}). Click "Save & Publish Changes" to save it live.`,
      "ok"
    );
    resetProductForm();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function processCategoryImageFile(file, applyWatermark) {
    if (!file) {
      setCImageUpload(null);
      return;
    }
    const slug = slugify("cat-" + (cId || cName || Date.now()));
    const filename = `${slug}.webp`;
    const targetUrl = `/.netlify/functions/catalogue-image?name=${filename}`;
    setCImagePath(targetUrl);

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.src = objectUrl;
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
    });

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
    URL.revokeObjectURL(objectUrl);
    setCImageUpload({ filename, path: filename, base64, previewUrl: dataUrl });
  }

  function resetCategoryForm() {
    setEditCatId("");
    setCName("");
    setCId("");
    setCDesc("");
    setCSubgroups("");
    setCImagePath("");
    setCImageUpload(null);
    if (catFileInputRef.current) catFileInputRef.current.value = "";
  }

  function handleCategorySubmit(e) {
    e.preventDefault();
    if (!draftCat) return;
    const next = JSON.parse(JSON.stringify(draftCat));
    const id = editCatId || slugify(cId || cName);
    const subgroups = cSubgroups
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

    if (!editCatId && !cImageUpload && !cImagePath.trim()) {
      notify("Please upload an image for the new category (used on the home page).", "err");
      return;
    }

    if (editCatId) {
      const cat = next.series.find((s) => s.id === editCatId);
      if (cat) {
        cat.name = cName.trim();
        cat.description = cDesc.trim();
        cat.subgroups = subgroups;
        if (cImagePath.trim()) cat.image = cImagePath.trim();
      }
      notify(`Updated category "${cName.trim()}". Click "Save & Publish Changes" to save it live.`, "ok");
    } else {
      if (next.series.some((s) => s.id === id)) {
        notify(`Category ID "${id}" already exists.`, "err");
        return;
      }
      next.series.push({
        id,
        name: cName.trim(),
        slug: id,
        description: cDesc.trim(),
        subgroups,
        image: cImagePath.trim(),
        products: [],
      });
      notify(`Added category "${cName.trim()}". Click "Save & Publish Changes" to save it live.`, "ok");
    }

    if (cImageUpload) {
      setStagedImageUploads((prev) => [
        ...prev.filter((u) => u.path !== cImageUpload.path),
        { path: cImageUpload.path, base64: cImageUpload.base64 },
      ]);
    }

    setDraftCat(next);
    setHasUnpublished(true);
    resetCategoryForm();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAddSubcategory(e) {
    e.preventDefault();
    if (!draftCat || !scParent || !scName.trim()) return;
    const next = JSON.parse(JSON.stringify(draftCat));
    const cat = next.series.find((s) => s.id === scParent);
    if (!cat) return;
    if (!Array.isArray(cat.subgroups)) cat.subgroups = [];
    if (cat.subgroups.some((x) => x.toLowerCase() === scName.trim().toLowerCase())) {
      notify(`Sub-category "${scName.trim()}" already exists in ${cat.name}.`, "err");
      return;
    }
    cat.subgroups.push(scName.trim());
    setDraftCat(next);
    setHasUnpublished(true);
    setScName("");
    notify(`Added sub-category "${scName.trim()}" to ${cat.name}. Click "Save & Publish Changes" to save it live.`, "ok");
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
    setPHighlights((prod.description || []).slice(0, 4).join("\n"));
    setPDimensions(prod.dimensions || "");
    setPImagePath(prod.image || "");
    setPTech((prod.technical_data || []).map(([k, v]) => `${k}: ${v}`).join("\n"));
    setDraftImageUpload(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setActiveTab("productTab");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDeleteProduct(slug) {
    if (!draftCat || !window.confirm("Delete this product from the catalogue?")) return;
    const next = JSON.parse(JSON.stringify(draftCat));
    next.series.forEach((s) => {
      s.products = (s.products || []).filter((p) => p.slug !== slug);
    });
    setDraftCat(next);
    setHasUnpublished(true);
    notify('Deleted product. Click "Save & Publish Changes" to save it live.', "ok");
  }

  function handleDeleteCategory(id) {
    const cat = seriesList.find((s) => s.id === id);
    if (!cat || !window.confirm(`Delete category "${cat.name}" and its ${(cat.products || []).length} products?`)) return;
    const next = JSON.parse(JSON.stringify(draftCat));
    next.series = next.series.filter((s) => s.id !== id);
    setDraftCat(next);
    setHasUnpublished(true);
    notify(`Removed category "${cat.name}". Click "Save & Publish Changes" to save it live.`, "ok");
  }

  async function handlePublish() {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
      setIsAuth(false);
      return;
    }
    let payloadCat = draftCat;
    let payloadUploads = stagedImageUploads;
    let autoApplied = false;

    // Auto-apply unsaved product form edits if user clicked Save & Publish directly
    if (draftCat && (editProdSlug || (pName.trim() && pSummary.trim()))) {
      const res = applyFormProductToCatalogue(draftCat, stagedImageUploads);
      if (res.appliedProd) {
        payloadCat = res.nextCat;
        payloadUploads = res.nextUploads;
        autoApplied = true;
      }
    }

    setPublishing(true);
    setGlobalMsg({ text: "", type: "" });
    try {
      const res = await fetch(SAVE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productsData: payloadCat,
          imageUploads: payloadUploads,
        }),
      });
      const json = await res.json();
      if (res.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        setIsAuth(false);
        return;
      }
      if (!res.ok || !json.ok) {
        setGlobalMsg({ text: json.error || "Failed to publish.", type: "err" });
        return;
      }
      setDraftCat(payloadCat);
      setStagedImageUploads([]);
      setCatalogueData(JSON.parse(JSON.stringify(payloadCat)));
      setHasUnpublished(false);
      if (autoApplied) resetProductForm();
      notify(json.message || "Published successfully!", "ok");
    } catch {
      notify("Could not reach Netlify publish endpoint.", "err");
    } finally {
      setPublishing(false);
    }
  }

  const previewImgSrc =
    draftImageUpload?.previewUrl ||
    (pImagePath.trim() ? resolveImg(pImagePath.trim()) : DEFAULT_PREVIEW_IMG);

  const previewBadges = [];
  if (pMotors) previewBadges.push(`${pMotors} Motors`);
  if (pCranks) previewBadges.push(`${pCranks} Cranks`);
  if (pFunctions) previewBadges.push(`${pFunctions} Functions`);

  return (
    <>
      <header>
        <div className="hd">
          <Link to="/" className="logo" aria-label="PHIABLE home">
            <img
              src="/assets/optimized/brand/phiable-logo.webp"
              alt="PHIABLE"
              width="160"
              height="44"
              style={{ height: 40, width: "auto" }}
            />
          </Link>
          <div className="admin-hd-title">Catalogue Admin</div>
          <div className="hr" style={{ marginLeft: "auto" }}>
            <Link to="/catalogue?from=adminproductaddpage" className="pill sm">
              View Catalogue
            </Link>
            {isAuth && (
              <button type="button" className="pill sm" id="logoutBtn" onClick={handleLogout}>
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="wrap">
          {checkingAuth ? (
            <p className="admin-muted" style={{ textAlign: "center", padding: "60px 0" }}>
              Checking session…
            </p>
          ) : !isAuth ? (
            <section className="admin-login-wrap" id="loginView">
              <div className="admin-card admin-login-card">
                <span className="gem-badge">Protected Area</span>
                <h1>Sign in to Catalogue Admin</h1>
                <p className="admin-muted">
                  Enter your static administrator User ID and Password configured on the server.
                </p>
                <form id="loginForm" className="admin-form" autoComplete="off" onSubmit={handleLogin}>
                  <label className="admin-field">
                    <span>User ID</span>
                    <input
                      type="text"
                      id="loginUser"
                      required
                      autoComplete="username"
                      placeholder="Enter User ID"
                      value={loginUser}
                      onChange={(e) => setLoginUser(e.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span>Password</span>
                    <div className="admin-pass-wrap">
                      <input
                        type={showPass ? "text" : "password"}
                        id="loginPass"
                        required
                        autoComplete="current-password"
                        placeholder="Enter password"
                        value={loginPass}
                        onChange={(e) => setLoginPass(e.target.value)}
                      />
                      <button
                        type="button"
                        className="admin-pass-toggle"
                        aria-label={showPass ? "Hide password" : "Show password"}
                        aria-pressed={showPass}
                        onClick={() => setShowPass((v) => !v)}
                      >
                        {showPass ? (
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M17.94 17.94A10.9 10.9 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                            <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                            <path d="M1 1l22 22" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </label>
                  {loginErr && (
                    <div className="admin-msg err" role="alert">
                      {loginErr}
                    </div>
                  )}
                  <button type="submit" className="pill solid" disabled={signingIn}>
                    {signingIn ? "Signing in…" : "Sign in"}
                  </button>
                </form>
              </div>
            </section>
          ) : (
            <section id="dashboardView">
              <div className="admin-topbar">
                <div>
                  <h1>
                    Catalogue Manager. <span>Categories &amp; Products</span>
                  </h1>
                  <p className="admin-muted" id="statsLine">
                    {seriesList.length} categories · {totalProducts} products
                  </p>
                </div>
                <div className="admin-top-acts">
                  {hasUnpublished && (
                    <span className="admin-unsaved-badge">Unpublished changes</span>
                  )}
                  <button
                    type="button"
                    className="pill solid sm"
                    id="publishBtn"
                    disabled={publishing}
                    onClick={handlePublish}
                  >
                    {publishing ? "Publishing…" : "Save & Publish Changes"}
                  </button>
                </div>
              </div>

              {globalMsg.text && (
                <div className={`admin-msg ${globalMsg.type}`} role="status">
                  {globalMsg.text}
                </div>
              )}

              <div className="admin-tabs" role="tablist">
                <button
                  type="button"
                  className={`chip${activeTab === "productTab" ? " on" : ""}`}
                  role="tab"
                  aria-selected={activeTab === "productTab"}
                  onClick={() => setActiveTab("productTab")}
                >
                  Add / Edit Product
                </button>
                <button
                  type="button"
                  className={`chip${activeTab === "categoryTab" ? " on" : ""}`}
                  role="tab"
                  aria-selected={activeTab === "categoryTab"}
                  onClick={() => setActiveTab("categoryTab")}
                >
                  Add / Manage Categories
                </button>
                <button
                  type="button"
                  className={`chip${activeTab === "browseTab" ? " on" : ""}`}
                  role="tab"
                  aria-selected={activeTab === "browseTab"}
                  onClick={() => setActiveTab("browseTab")}
                >
                  Browse Existing Products
                </button>
              </div>

              {/* TAB 1: PRODUCT */}
              {activeTab === "productTab" && (
                <div className="admin-panel" id="productTab">
                  <div className="admin-split">
                    <form id="productForm" className="admin-card admin-form" onSubmit={handleProductSubmit}>
                      <div className="admin-card-h">
                        <h2>{editProdSlug ? `Edit Product: ${pCode || pName}` : "Add New Product"}</h2>
                        <button type="button" className="pill sm" onClick={() => setClearModalOpen(true)}>
                          Clear form
                        </button>
                      </div>

                      <div className="admin-row-2">
                        <label className="admin-field">
                          <span>Category (Series) *</span>
                          <select id="pSeries" required value={pSeries} onChange={(e) => handleSeriesChange(e.target.value)}>
                            {seriesList.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name} ({(s.products || []).length})
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="admin-field">
                          <span>Sub-category *</span>
                          <select id="pSubgroup" required value={pSubgroup} onChange={(e) => setPSubgroup(e.target.value)}>
                            {currentSubgroups.map((sg) => (
                              <option key={sg} value={sg}>
                                {sg}
                              </option>
                            ))}
                            <option value="__new__">+ Add new sub-category…</option>
                          </select>
                          {pSubgroup === "__new__" && (
                            <input
                              type="text"
                              id="pSubgroupNew"
                              required
                              placeholder="Enter new sub-category name"
                              style={{ marginTop: 6 }}
                              value={pSubgroupNew}
                              onChange={(e) => setPSubgroupNew(e.target.value)}
                            />
                          )}
                        </label>
                      </div>

                      <div className="admin-row-2">
                        <label className="admin-field">
                          <span>Product Code</span>
                          <input
                            type="text"
                            placeholder="e.g. PHI-102"
                            value={pCode}
                            onChange={(e) => setPCode(e.target.value)}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Product Name *</span>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Electric ICU Bed 5-Function"
                            value={pName}
                            onChange={(e) => setPName(e.target.value)}
                          />
                        </label>
                      </div>

                      <label className="admin-field">
                        <span>Short Summary *</span>
                        <input
                          type="text"
                          required
                          placeholder="One-line summary shown on product cards"
                          value={pSummary}
                          onChange={(e) => setPSummary(e.target.value)}
                        />
                      </label>

                      <div className="admin-row-3">
                        <label className="admin-field">
                          <span>Motors</span>
                          <input
                            type="number"
                            min="0"
                            placeholder="Optional"
                            value={pMotors}
                            onChange={(e) => setPMotors(e.target.value)}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Cranks</span>
                          <input
                            type="number"
                            min="0"
                            placeholder="Optional"
                            value={pCranks}
                            onChange={(e) => setPCranks(e.target.value)}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Functions</span>
                          <input
                            type="number"
                            min="0"
                            placeholder="Optional"
                            value={pFunctions}
                            onChange={(e) => setPFunctions(e.target.value)}
                          />
                        </label>
                      </div>

                      <label className="admin-field">
                        <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span>Key Highlights (max 4 bullets, one per line)</span>
                          <span
                            style={{
                              fontWeight: 400,
                              color: highlightLines.length >= 4 ? "var(--blue)" : "var(--mid)",
                            }}
                          >
                            {highlightLines.length} / 4
                          </span>
                        </span>
                        <textarea
                          rows={4}
                          placeholder="Enter up to 4 distinct highlights, one per line"
                          value={pHighlights}
                          onChange={(e) => handleHighlightsChange(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && highlightLines.length >= 4) e.preventDefault();
                          }}
                        />
                      </label>

                      <div className="admin-row-2">
                        <label className="admin-field">
                          <span>Dimensions</span>
                          <input
                            type="text"
                            placeholder="e.g. Overall Approx. Size: 2120L x 900W x 550-800H mm"
                            value={pDimensions}
                            onChange={(e) => setPDimensions(e.target.value)}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Image Path</span>
                          <input
                            type="text"
                            placeholder="Auto-filled on upload"
                            value={pImagePath}
                            onChange={(e) => setPImagePath(e.target.value)}
                          />
                        </label>
                      </div>

                      <label className="admin-field">
                        <span>Upload Product Image (optional — PNG/JPG/WebP)</span>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) processImageFile(f, pWatermark);
                            else setDraftImageUpload(null);
                          }}
                        />
                      </label>

                      <label className="admin-check">
                        <input
                          type="checkbox"
                          checked={pWatermark}
                          onChange={(e) => {
                            const next = e.target.checked;
                            setPWatermark(next);
                            const f = fileInputRef.current?.files?.[0];
                            if (f) processImageFile(f, next);
                          }}
                        />
                        <span>Apply permanent PREMIER HEALTHCARE INDUSTRIES watermark to uploaded image</span>
                      </label>

                      <label className="admin-field">
                        <span>Technical Data Rows (optional, one per line as Key: Value)</span>
                        <textarea
                          rows={3}
                          placeholder={"Light Intensity: 1,60,000 Lux\nColor Temperature: 4500 K"}
                          value={pTech}
                          onChange={(e) => setPTech(e.target.value)}
                        />
                      </label>

                      <div className="admin-form-acts">
                        <button type="submit" className="pill solid">
                          Add / Update in Catalogue
                        </button>
                      </div>
                    </form>

                    {/* STICKY REAL-TIME VIEW DETAILS PREVIEW */}
                    <div className="admin-preview-col">
                      <div className="admin-card">
                        <h3 style={{ marginBottom: 14 }}>Live View Details Preview</h3>
                        <article className="pc" id="prodPreviewCard">
                          <div className="ph">
                            <img src={previewImgSrc} alt="Preview" />
                          </div>
                          <div className="bd">
                            <div className="code">
                              {pCode.trim() ? `${pCode.trim()} · ${selectedSubgroupLabel}` : selectedSubgroupLabel}
                            </div>
                            <h4>{pName.trim() || "Product Name"}</h4>
                            <div className="sr" style={{ marginBottom: 12 }}>
                              {selectedCatObj ? selectedCatObj.name : "Category"}
                            </div>
                            <div id="prevSpecs">
                              {previewBadges.length > 0 && (
                                <div className="mbadges">
                                  {previewBadges.map((b) => (
                                    <span key={b} className="mbadge">
                                      {b}
                                    </span>
                                  ))}
                                </div>
                              )}
                              <p className="msummary">
                                {pSummary.trim() || "Short one-line product summary will appear here."}
                              </p>
                              {highlightLines.length > 0 && (
                                <div className="msec">
                                  <h5>Key Highlights</h5>
                                  <ul className="chk">
                                    {highlightLines.map((h, i) => (
                                      <li key={i}>{h}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {pDimensions.trim() && (
                                <div className="msec">
                                  <h5>Dimensions</h5>
                                  <div className="mdim">{pDimensions.trim()}</div>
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
                          </div>
                        </article>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: CATEGORIES & SUB-CATEGORIES */}
              {activeTab === "categoryTab" && (
                <div className="admin-panel" id="categoryTab">
                  <div className="admin-split">
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                      <form className="admin-card admin-form" onSubmit={handleCategorySubmit}>
                        <div className="admin-card-h">
                          <h2>{editCatId ? `Edit Category: ${cName}` : "Add New Category"}</h2>
                          <button
                            type="button"
                            className="pill sm"
                            onClick={resetCategoryForm}
                          >
                            Clear form
                          </button>
                        </div>
                        <label className="admin-field">
                          <span>Category Name *</span>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Modular OT Equipment"
                            value={cName}
                            onChange={(e) => {
                              setCName(e.target.value);
                              if (!editCatId) setCId(slugify(e.target.value));
                            }}
                          />
                        </label>
                        <label className="admin-field">
                          <span>URL Slug / ID *</span>
                          <input
                            type="text"
                            required
                            placeholder="e.g. modular-ot"
                            value={cId}
                            onChange={(e) => setCId(e.target.value)}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Short Description *</span>
                          <input
                            type="text"
                            required
                            placeholder="Brief description shown on the Product Range tile"
                            value={cDesc}
                            onChange={(e) => setCDesc(e.target.value)}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Sub-categories (comma-separated)</span>
                          <input
                            type="text"
                            placeholder="e.g. Pendants, Medical Gas Panels"
                            value={cSubgroups}
                            onChange={(e) => setCSubgroups(e.target.value)}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Category Image {editCatId ? "(optional to replace)" : "* (required for home page)"}</span>
                          <input
                            ref={catFileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            required={!editCatId && !cImagePath}
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) processCategoryImageFile(f, cWatermark);
                              else setCImageUpload(null);
                            }}
                          />
                        </label>
                        <label className="admin-check">
                          <input
                            type="checkbox"
                            checked={cWatermark}
                            onChange={(e) => {
                              const next = e.target.checked;
                              setCWatermark(next);
                              const f = catFileInputRef.current?.files?.[0];
                              if (f) processCategoryImageFile(f, next);
                            }}
                          />
                          <span>Apply permanent PREMIER HEALTHCARE INDUSTRIES watermark to category image</span>
                        </label>
                        {(cImageUpload?.previewUrl || cImagePath) && (
                          <div style={{ border: "1px solid var(--g2)", borderRadius: 8, padding: 10, background: "var(--g1)", display: "flex", alignItems: "center", gap: 12 }}>
                            <img
                              src={cImageUpload?.previewUrl || resolveImg(cImagePath)}
                              alt="Category preview"
                              style={{ width: 88, height: 64, objectFit: "contain", background: "#fff", borderRadius: 6, border: "1px solid var(--g2)" }}
                            />
                            <small style={{ color: "var(--txt)" }}>Home page Product Range tile image preview</small>
                          </div>
                        )}
                        <div className="admin-form-acts">
                          <button type="submit" className="pill solid">
                            Add / Update Category
                          </button>
                        </div>
                      </form>

                      <form className="admin-card admin-form" onSubmit={handleAddSubcategory}>
                        <div className="admin-card-h">
                          <h2>Add Sub-category to Existing Category</h2>
                        </div>
                        <label className="admin-field">
                          <span>Existing Category *</span>
                          <select required value={scParent} onChange={(e) => setScParent(e.target.value)}>
                            {seriesList.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name} ({(s.products || []).length})
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="admin-field">
                          <span>New Sub-category Name *</span>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Bariatric ICU Beds"
                            value={scName}
                            onChange={(e) => setScName(e.target.value)}
                          />
                        </label>
                        <div className="admin-form-acts">
                          <button type="submit" className="pill solid">
                            Add Sub-category
                          </button>
                        </div>
                      </form>
                    </div>

                    <div className="admin-card">
                      <h3 style={{ marginBottom: 14 }}>Existing Categories &amp; Sub-categories</h3>
                      <div className="admin-list">
                        {seriesList.map((s) => (
                          <div key={s.id} className="admin-item">
                            <div>
                              <strong>{s.name}</strong>
                              <small>
                                ID: {s.id} · {(s.products || []).length} products
                              </small>
                              <small>
                                Sub-categories: {s.subgroups?.length ? s.subgroups.join(", ") : "None"}
                              </small>
                            </div>
                            <div className="admin-item-acts">
                              <button
                                type="button"
                                className="pill sm"
                                onClick={() => {
                                  setEditCatId(s.id);
                                  setCName(s.name);
                                  setCId(s.id);
                                  setCDesc(s.description || "");
                                  setCSubgroups((s.subgroups || []).join(", "));
                                  setCImagePath(s.image || (s.products && s.products[0] ? s.products[0].image : ""));
                                  setCImageUpload(null);
                                  if (catFileInputRef.current) catFileInputRef.current.value = "";
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="pill sm"
                                onClick={() => handleDeleteCategory(s.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: BROWSE EXISTING PRODUCTS */}
              {activeTab === "browseTab" && (
                <div className="admin-panel" id="browseTab">
                  <div className="admin-card">
                    <div className="admin-browse-bar">
                      <select
                        className="admin-select-sm"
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
                      <input
                        type="search"
                        placeholder="Search by code or name…"
                        className="admin-input-sm"
                        value={browseSearch}
                        onChange={(e) => {
                          setBrowseSearch(e.target.value);
                          setBrowsePage(1);
                        }}
                      />
                    </div>
                    <div className="admin-browse-count">
                      {browseItems.length
                        ? `Showing ${browseStart + 1}–${browseStart + browsePageItems.length} of ${browseItems.length} products (Page ${safeBrowsePage} of ${browseTotalPages})`
                        : "0 products found"}
                    </div>
                    <div className="admin-list">
                      {browsePageItems.length ? (
                        browsePageItems.map(({ series, prod }) => (
                          <div key={prod.slug} className="admin-item">
                            <div>
                              <strong>
                                {prod.code ? `${prod.code} · ` : ""}
                                {prod.name}
                              </strong>
                              <small>
                                {series.name} → {prod.subgroup || "General"}
                              </small>
                            </div>
                            <div className="admin-item-acts">
                              <button type="button" className="pill sm" onClick={() => handleEditProduct(prod)}>
                                Edit
                              </button>
                              <button
                                type="button"
                                className="pill sm"
                                onClick={() => handleDeleteProduct(prod.slug)}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="admin-muted">No matching products found.</p>
                      )}
                    </div>

                    {browseTotalPages > 1 && (
                      <div className="pager" id="browsePager" aria-label="Product list pagination">
                        <button
                          type="button"
                          className="pg-btn"
                          disabled={safeBrowsePage === 1}
                          onClick={() => {
                            setBrowsePage((p) => Math.max(1, p - 1));
                            document.getElementById("browseTab")?.scrollIntoView({ behavior: "smooth" });
                          }}
                        >
                          ← Prev
                        </button>
                        {browsePageNumbers.map((num, idx) =>
                          num === "..." ? (
                            <span key={`e-${idx}`} className="pg-ellipsis" aria-hidden="true">
                              …
                            </span>
                          ) : (
                            <button
                              key={num}
                              type="button"
                              className={`pg-btn${num === safeBrowsePage ? " on" : ""}`}
                              aria-current={num === safeBrowsePage ? "page" : undefined}
                              onClick={() => {
                                setBrowsePage(num);
                                document.getElementById("browseTab")?.scrollIntoView({ behavior: "smooth" });
                              }}
                            >
                              {num}
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          className="pg-btn"
                          disabled={safeBrowsePage === browseTotalPages}
                          onClick={() => {
                            setBrowsePage((p) => Math.min(browseTotalPages, p + 1));
                            document.getElementById("browseTab")?.scrollIntoView({ behavior: "smooth" });
                          }}
                        >
                          Next →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {clearModalOpen && (
        <div
          className="admin-modal"
          id="clearConfirmModal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clearModalTitle"
          onClick={(e) => e.target === e.currentTarget && setClearModalOpen(false)}
        >
          <div className="admin-modal-box">
            <h3 id="clearModalTitle">Clear unsaved product details?</h3>
            <p className="admin-muted">
              This will clear all entered fields and discard any uploaded image that has not been saved and published
              yet.
            </p>
            <div className="admin-modal-acts">
              <button type="button" className="pill sm" onClick={() => setClearModalOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="pill solid sm"
                onClick={() => {
                  resetProductForm();
                  setClearModalOpen(false);
                  notify("Cleared unsaved product details and discarded uploaded image.", "ok");
                }}
              >
                Yes, clear form
              </button>
            </div>
          </div>
        </div>
      )}

      {toast.text && (
        <div
          className={`admin-toast ${toast.type}`}
          role="status"
          aria-live="polite"
          onClick={() => setToast({ text: "", type: "" })}
        >
          {toast.text}
        </div>
      )}
    </>
  );
}

