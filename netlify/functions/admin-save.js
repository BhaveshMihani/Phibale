import fs from "fs";
import path from "path";
import { getStore } from "@netlify/blobs";
import { verifyToken, jsonRes } from "./admin-auth.js";

const STORE_NAME = "phiable-catalogue";
const DATA_KEY = "products-data";

export default async (req) => {
  if (req.method !== "POST") {
    return jsonRes(405, { ok: false, error: "Method not allowed." });
  }

  const adminPass = process.env.ADMIN_PASS;
  const secret = process.env.ADMIN_SESSION_SECRET || adminPass;
  if (!secret) {
    return jsonRes(503, { ok: false, error: "Server authentication is not configured." });
  }

  const auth = req.headers.get("authorization") || "";
  const sessionToken = auth.replace(/^Bearer\s+/i, "").trim();
  const payload = verifyToken(sessionToken, secret);
  if (!payload) {
    return jsonRes(401, { ok: false, error: "Unauthorized. Please sign in again." });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return jsonRes(400, { ok: false, error: "Invalid JSON payload." });
  }

  const productsData = body.productsData;
  if (!productsData || !Array.isArray(productsData.series)) {
    return jsonRes(400, { ok: false, error: "Invalid catalogue data: missing series array." });
  }

  const uploads = Array.isArray(body.imageUploads)
    ? body.imageUploads
    : body.imageUpload
    ? [body.imageUpload]
    : [];

  // Prefer Netlify Blobs (works seamlessly on Netlify Free tier & Netlify Dev)
  try {
    const store = getStore(STORE_NAME);

    for (const img of uploads) {
      if (!img || !img.path || !img.base64) continue;
      const filename = path.basename(String(img.path));
      if (!filename || filename.includes("..") || !/^[a-z0-9._-]+$/i.test(filename)) {
        return jsonRes(400, { ok: false, error: "Invalid image filename." });
      }
      const buffer = Buffer.from(img.base64, "base64");
      await store.set(`images/${filename}`, buffer, {
        metadata: { contentType: "image/webp" },
      });
    }

    await store.setJSON(DATA_KEY, productsData);

    return jsonRes(200, {
      ok: true,
      storage: "netlify-blobs",
      message: "Published live via Netlify Blobs! Changes are now visible across the site.",
    });
  } catch (blobErr) {
    // Fallback to local filesystem only when running locally under `netlify dev`
    if (process.env.NETLIFY_DEV === "true") {
      try {
        const rootDir = process.cwd();
        for (const img of uploads) {
          if (!img || !img.path || !img.base64) continue;
          const filename = path.basename(String(img.path));
          const fullImgPath = path.join(rootDir, "public", "assets", "optimized", "products", filename);
          fs.mkdirSync(path.dirname(fullImgPath), { recursive: true });
          fs.writeFileSync(fullImgPath, Buffer.from(img.base64, "base64"));
        }
        const jsonStr = JSON.stringify(productsData, null, 2) + "\n";
        fs.writeFileSync(path.join(rootDir, "public", "data", "products.json"), jsonStr, "utf8");
        return jsonRes(200, {
          ok: true,
          storage: "local-dev",
          message: "Saved locally to public/data/products.json.",
        });
      } catch (fsErr) {
        return jsonRes(500, { ok: false, error: fsErr.message || "Failed to save locally." });
      }
    }
    return jsonRes(500, {
      ok: false,
      error: blobErr.message || "Failed to save to Netlify Blobs.",
    });
  }
};
