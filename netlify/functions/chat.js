import fs from "fs";
import path from "path";
import { getStore } from "@netlify/blobs";

const STORE_NAME = "phiable-catalogue";
const DATA_KEY = "products-data";
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

const CONTACT_AND_COMPANY = `
COMPANY & CONTACT INFORMATION:
- Brand: PHIABLE (by Premier Healthcare Industries)
- Role: Indian manufacturer and exporter of hospital furniture, OT tables, and OT lights. GeM (Government e-Marketplace) Registered OEM serving hospitals, clinics, healthcare institutions, and government organizations.
- Factory: 154/592, Firni Road, Pooth Khurd Industrial Area, Bawana, Delhi-110039, India (20,000+ sq ft production unit)
- Sales Office: C-10, Sector-15, Rohini, Delhi-110089, India
- Domestic Division Phone: +91 88517 42371
- Export Division Phone: +91 89208 99328
- Factory Phone: +91 78384 22926
- Email: contact@premierhealthcare.co.in
- WhatsApp: https://wa.me/918851742371 (+91 88517 42371)
- Export markets: Nepal, Bhutan, South Africa (plus pan-India sales network)
- Featured GeM Categories (40+ Product Categories available on GeM):
  1. ICU Bed (V2)
  2. Patient Bed (Fowler)
  3. Patient Bed (Semi Fowler)
  4. Paediatric Patient Bed for ICU and HDU
  5. Treatment Couch (V2)
  6. Emergency Recovery Trolley (V2)
  7. Ceiling OT Light (V2)
  8. Delivery Bed (V2)
  9. Operating Table (V2)
  10. Blood Donor Couch (V2)
- Key Facts: 10+ years in research, design and production; 500+ successful projects delivered; 100+ healthcare organisations served; 20+ quality certifications and safety standards.
- Note on Pricing & Full Specs: Exact prices are not listed publicly — buyers can request a quote via WhatsApp (+91 88517 42371) or the Contact form. Full brochure PDF is not publicly downloadable; visitors can request it via WhatsApp.
`.trim();

  function buildCatalogueKnowledge(data, queryText = "") {
    if (!data || !Array.isArray(data.series)) return CONTACT_AND_COMPANY;

    const certs = (data.certificates || []).map((c) => c.title).filter(Boolean);
    const totalCount = data.series.reduce((n, s) => n + (s.products?.length || 0), 0);

    const lines = [
      CONTACT_AND_COMPANY,
      "",
      `CERTIFICATIONS (${certs.length}): ${certs.join(", ")}`,
      "",
      `CATALOGUE SERIES OVERVIEW (${totalCount} products across ${data.series.length} series):`,
    ];

    const allProds = [];
    for (const s of data.series) {
      lines.push(`- ${s.name} (${s.products?.length || 0} products): ${s.description || ""}`);
      for (const p of s.products || []) {
        allProds.push({ series: s.name, p });
      }
    }

    // Lightweight keyword scoring so we always stay well under Groq's 8,000 TPM limit
    const q = String(queryText || "").toLowerCase();
    const tokens = q
      .split(/[^a-z0-9-]+/)
      .filter((t) => t.length >= 2 && !["the", "and", "for", "you", "your", "have", "what", "which", "are", "can", "about", "tell", "me", "do", "is", "in", "of", "to", "with"].includes(t));

    const scored = allProds
      .map(({ series, p }) => {
        const code = String(p.code || "").toLowerCase();
        const hay = `${code} ${p.name || ""} ${series} ${p.subgroup || ""} ${p.summary || ""} ${(p.description || []).join(" ")}`.toLowerCase();
        let score = 0;
        for (const tok of tokens) {
          if (code && code === tok) score += 20;
          else if (code && code.includes(tok)) score += 10;
          if (String(p.name || "").toLowerCase().includes(tok)) score += 5;
          else if (hay.includes(tok)) score += 2;
        }
        return { series, p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 18);

    if (scored.length) {
      lines.push("\nRELEVANT PRODUCTS FROM CATALOGUE:");
      for (const { series, p } of scored) {
        const parts = [];
        if (p.code) parts.push(`[${p.code}]`);
        parts.push(p.name);
        parts.push(`(${series}${p.subgroup ? " / " + p.subgroup : ""})`);
        if (p.motors) parts.push(`| ${p.motors} Motors`);
        if (p.cranks) parts.push(`| ${p.cranks} Cranks`);
        if (p.functions) parts.push(`| ${p.functions} Functions`);
        if (p.summary) parts.push(`— ${p.summary}`);
        if (p.dimensions) parts.push(`| Dim: ${p.dimensions}`);
        if (Array.isArray(p.description) && p.description.length) {
          parts.push(`| Highlights: ${p.description.slice(0, 4).join("; ")}`);
        }
        if (Array.isArray(p.technical_data) && p.technical_data.length) {
          parts.push(
            `| Specs: ${p.technical_data
              .slice(0, 4)
              .map(([k, v]) => `${k}: ${v}`)
              .join(", ")}`
          );
        }
        lines.push(`- ${parts.join(" ")}`);
      }
    } else {
      // Provide a compact representative list for general queries
      lines.push("\nFEATURED CATALOGUE MODELS (sample across series):");
      for (const s of data.series) {
        const sample = (s.products || [])
          .slice(0, 3)
          .map((p) => (p.code ? `${p.code} ${p.name}` : p.name))
          .join("; ");
        if (sample) lines.push(`- ${s.name}: ${sample}`);
      }
    }

    return lines.join("\n");
  }

  async function loadCatalogueData() {
    try {
      const store = getStore(STORE_NAME);
      const live = await store.get(DATA_KEY, { type: "json" });
      if (live && Array.isArray(live.series)) return live;
    } catch {
      // Fall through to bundled JSON
    }

    const candidates = [
      path.join(process.cwd(), "public", "data", "products.json"),
      path.join(process.cwd(), "dist", "data", "products.json"),
    ];
    for (const p of candidates) {
      try {
        if (fs.existsSync(p)) {
          return JSON.parse(fs.readFileSync(p, "utf8"));
        }
      } catch {
        // try next
      }
    }
    return null;
  }

  function jsonRes(status, body) {
    return new Response(JSON.stringify(body), {
      status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
  }

  export default async (req) => {
    if (req.method !== "POST") {
      return jsonRes(405, { ok: false, error: "Method not allowed." });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return jsonRes(503, {
        ok: false,
        error: "Chatbot is not configured yet. Please add GROQ_API_KEY to your .env / Netlify environment variables.",
      });
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return jsonRes(400, { ok: false, error: "Invalid request body." });
    }

    const userMessages = Array.isArray(body.messages) ? body.messages : [];
    const cleaned = userMessages
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-8)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 600),
      }))
      .filter((m) => m.content.length > 0);

    if (!cleaned.length || cleaned[cleaned.length - 1].role !== "user") {
      return jsonRes(400, { ok: false, error: "Please enter a question." });
    }

    const catalogueData = await loadCatalogueData();
    const latestQuery = cleaned.map((m) => (m.role === "user" ? m.content : "")).join(" ");
    const knowledgeBase = buildCatalogueKnowledge(catalogueData, latestQuery);

    const systemPrompt = [
      "You are the official PHIABLE (Premier Healthcare Industries) website assistant.",
      "STRICT RULE: Answer ONLY using the PHIABLE knowledge base below (products, categories, dimensions, certifications, GeM details, and contact info). Do NOT use outside knowledge and do NOT invent prices, specifications, warranties, delivery times, or product codes.",
      "If the answer is not in the knowledge base below, politely state that you only have information from the PHIABLE catalogue and suggest contacting the team directly on WhatsApp (+91 88517 42371) or email (contact@premierhealthcare.co.in).",
      "Keep answers concise, clear, and helpful for hospital buyers, procurement teams, and distributors. Include exact model codes when referencing products.",
      "FORMATTING RULE: Never use Markdown tables (no '|' pipe columns). Use short plain bullet points ('- ') with **bold** labels so replies read cleanly inside a small chat bubble. Keep answers concise (under 140 words unless the user asks for full specs).",
      "",
      knowledgeBase,
    ].join("\n");

    const model = process.env.GROQ_MODEL || "openai/gpt-oss-20b";

    try {
      const groqRes = await fetch(GROQ_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_tokens: 1024,
          messages: [{ role: "system", content: systemPrompt }, ...cleaned],
        }),
      });

      const data = await groqRes.json();
      if (!groqRes.ok) {
        return jsonRes(groqRes.status, {
          ok: false,
          error: data?.error?.message || "Groq API request failed.",
        });
      }

      const reply = data?.choices?.[0]?.message?.content?.trim() || "";
      if (!reply) {
        return jsonRes(502, { ok: false, error: "No response received from assistant." });
      }

      return jsonRes(200, { ok: true, reply });
    } catch (err) {
      return jsonRes(500, { ok: false, error: err?.message || "Failed to contact Groq API." });
    }
  };

