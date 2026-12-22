import { getStore } from "@netlify/blobs";

const STORE_NAME = "phiable-catalogue";

export default async (req) => {
  const url = new URL(req.url);
  const name = url.searchParams.get("name") || "";
  if (!name || name.includes("..") || name.includes("/") || !/^[a-z0-9._-]+$/i.test(name)) {
    return new Response("Invalid image name", { status: 400 });
  }

  try {
    const store = getStore(STORE_NAME);
    const data = await store.get(`images/${name}`, { type: "arrayBuffer" });
    if (!data) {
      return new Response("Not found", { status: 404 });
    }
    return new Response(data, {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Image unavailable", { status: 404 });
  }
};

