import { getStore } from "@netlify/blobs";

const STORE_NAME = "phiable-catalogue";
const DATA_KEY = "products-data";

export default async () => {
  try {
    const store = getStore(STORE_NAME);
    const data = await store.get(DATA_KEY, { type: "json" });
    if (data && Array.isArray(data.series)) {
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      });
    }
  } catch {
    // Fall through to 204 so client falls back cleanly to bundled /data/products.json
  }
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
};

