import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";

export const WHATSAPP_NUMBER = "918851742371";
export const PAGE_SIZE = 12;

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function resolveImg(src) {
  if (!src) return "";
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("/") || src.startsWith("data:")) {
    return src;
  }
  return "/" + src.replace(/^\.?\//, "");
}

const CatalogueContext = createContext(null);

export function CatalogueProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCatalogue = useCallback(async () => {
    setLoading(true);
    try {
      // First try live Netlify Blobs endpoint
      const liveRes = await fetch("/.netlify/functions/catalogue-data", { cache: "no-store" });
      if (liveRes.status === 200) {
        const liveJson = await liveRes.json();
        if (liveJson && Array.isArray(liveJson.series)) {
          setData(liveJson);
          setLoading(false);
          return;
        }
      }
    } catch {
      // Ignore and fall back to bundled seed JSON
    }

    try {
      const seedRes = await fetch("/data/products.json", { cache: "no-store" });
      if (!seedRes.ok) throw new Error("Failed to load /data/products.json");
      const seedJson = await seedRes.json();
      setData(seedJson);
    } catch (err) {
      console.error("Catalogue load failed:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalogue();
  }, [loadCatalogue]);

  const allProducts = useMemo(() => {
    if (!data || !Array.isArray(data.series)) return [];
    const list = [];
    data.series.forEach((s) => {
      (s.products || []).forEach((p) => list.push(p));
    });
    return list;
  }, [data]);

  const value = useMemo(
    () => ({
      data,
      allProducts,
      loading,
      reloadCatalogue: loadCatalogue,
      setCatalogueData: setData,
    }),
    [data, allProducts, loading, loadCatalogue]
  );

  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() {
  return useContext(CatalogueContext);
}

