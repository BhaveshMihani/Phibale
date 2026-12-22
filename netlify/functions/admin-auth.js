import crypto from "crypto";

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000; // 5 minutes
const failedAttempts = new Map();

function getClientIp(req) {
  const fwd = req.headers.get("x-forwarded-for") || req.headers.get("client-ip") || "unknown";
  return String(fwd).split(",")[0].trim();
}

export function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(payload, secret) {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifyToken(token, secret) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  if (!safeEqual(sig, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function jsonRes(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export default async (req) => {
  const adminUser = process.env.ADMIN_USER;
  const adminPass = process.env.ADMIN_PASS;
  const secret = process.env.ADMIN_SESSION_SECRET || adminPass;

  if (!adminUser || !adminPass || !secret) {
    return jsonRes(503, {
      ok: false,
      error: "Admin credentials are not configured. Set ADMIN_USER, ADMIN_PASS, and ADMIN_SESSION_SECRET in Netlify environment variables.",
    });
  }

  if (req.method === "GET") {
    const auth = req.headers.get("authorization") || "";
    const token = auth.replace(/^Bearer\s+/i, "").trim();
    const payload = verifyToken(token, secret);
    if (!payload) return jsonRes(401, { ok: false, error: "Session expired or invalid." });
    return jsonRes(200, { ok: true, user: payload.sub, exp: payload.exp });
  }

  if (req.method !== "POST") {
    return jsonRes(405, { ok: false, error: "Method not allowed." });
  }

  const ip = getClientIp(req);
  const now = Date.now();
  const record = failedAttempts.get(ip);
  if (record && record.lockedUntil && now < record.lockedUntil) {
    const secs = Math.ceil((record.lockedUntil - now) / 1000);
    return jsonRes(429, {
      ok: false,
      error: `Too many failed login attempts. Try again in ${secs} seconds.`,
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return jsonRes(400, { ok: false, error: "Invalid request body." });
  }

  const userId = String(body.userId || "").trim();
  const password = String(body.password || "");

  if (!userId || !password) {
    return jsonRes(400, { ok: false, error: "User ID and password are required." });
  }

  const validUser = safeEqual(userId, adminUser);
  const validPass = safeEqual(password, adminPass);

  if (!validUser || !validPass) {
    const count = (record ? record.count : 0) + 1;
    if (count >= MAX_ATTEMPTS) {
      failedAttempts.set(ip, { count, lockedUntil: now + LOCKOUT_MS });
      return jsonRes(429, {
        ok: false,
        error: "Too many failed login attempts. Locked for 5 minutes.",
      });
    }
    failedAttempts.set(ip, { count, lockedUntil: 0 });
    return jsonRes(401, { ok: false, error: "Invalid User ID or password." });
  }

  failedAttempts.delete(ip);
  const exp = now + TOKEN_TTL_MS;
  const token = signToken({ sub: adminUser, iat: now, exp }, secret);

  return jsonRes(200, {
    ok: true,
    token,
    user: adminUser,
    exp,
  });
};
