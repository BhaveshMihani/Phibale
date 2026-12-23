import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

function localNetlifyFunctionsPlugin(env) {
  return {
    name: "local-netlify-functions",
    apply: "serve",
    configureServer(server) {
      // Populate env vars from .env (dev server only; never bundled into dist/)
      if (env.ADMIN_USER && !process.env.ADMIN_USER) process.env.ADMIN_USER = env.ADMIN_USER;
      if (env.ADMIN_PASS && !process.env.ADMIN_PASS) process.env.ADMIN_PASS = env.ADMIN_PASS;
      if (env.ADMIN_SESSION_SECRET && !process.env.ADMIN_SESSION_SECRET) {
        process.env.ADMIN_SESSION_SECRET = env.ADMIN_SESSION_SECRET;
      }
      if (env.GROQ_API_KEY && !process.env.GROQ_API_KEY) {
        process.env.GROQ_API_KEY = env.GROQ_API_KEY;
      }
      if (env.GROQ_MODEL && !process.env.GROQ_MODEL) {
        process.env.GROQ_MODEL = env.GROQ_MODEL;
      }
      process.env.NETLIFY_DEV = "true";

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url || "";
        if (!rawUrl.startsWith("/.netlify/functions/")) return next();

        const fullUrl = new URL(rawUrl, `http://${req.headers.host || "localhost"}`);
        const fnName = fullUrl.pathname.replace("/.netlify/functions/", "").split("/")[0];

        // Serve locally saved uploaded images directly from public/assets/optimized/products/
        if (fnName === "catalogue-image") {
          const imgName = path.basename(fullUrl.searchParams.get("name") || "");
          const filePath = path.join(process.cwd(), "public", "assets", "optimized", "products", imgName);
          if (imgName && fs.existsSync(filePath)) {
            res.statusCode = 200;
            res.setHeader("Content-Type", "image/webp");
            fs.createReadStream(filePath).pipe(res);
            return;
          }
          res.statusCode = 404;
          res.end("Not found");
          return;
        }

        const allowed = {
          "admin-auth": "./netlify/functions/admin-auth.js",
          "admin-save": "./netlify/functions/admin-save.js",
          "catalogue-data": "./netlify/functions/catalogue-data.js",
          "chat": "./netlify/functions/chat.js",
        };
        if (!allowed[fnName]) {
          res.statusCode = 404;
          res.end("Function not found");
          return;
        }

        try {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const bodyBuf = Buffer.concat(chunks);

          const webHeaders = new Headers();
          Object.entries(req.headers).forEach(([k, v]) => {
            if (Array.isArray(v)) v.forEach((x) => webHeaders.append(k, x));
            else if (v !== undefined) webHeaders.set(k, String(v));
          });

          const webReq = new Request(fullUrl.toString(), {
            method: req.method,
            headers: webHeaders,
            body: ["GET", "HEAD"].includes(req.method) ? undefined : bodyBuf,
          });

          const fnFile = path.join(process.cwd(), allowed[fnName]);
          const mod = await import(pathToFileURL(fnFile).href);
          const webRes = await mod.default(webReq);

          res.statusCode = webRes.status;
          webRes.headers.forEach((v, k) => res.setHeader(k, v));
          const ab = await webRes.arrayBuffer();
          res.end(Buffer.from(ab));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ ok: false, error: err?.message || "Local function error" }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), localNetlifyFunctionsPlugin(env)],
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
    server: {
      port: 5173,
      allowedHosts: ["unruffled-overload-stress.ngrok-free.dev", ".ngrok-free.dev", ".ngrok-free.app"],
    },
  };
});
