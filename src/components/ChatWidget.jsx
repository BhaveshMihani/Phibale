import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { buildWhatsAppUrl } from "../context/CatalogueContext.jsx";

const STARTERS = [
  "Which ICU beds do you offer?",
  "GeM categories available?",
  "How can I contact sales?",
];

const INITIAL_MSG = {
  role: "assistant",
  content:
    "Hi! I'm the PHIABLE catalogue assistant. Ask me about our hospital furniture, model codes, specifications, certifications, or contact details.",
};

function renderInline(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a key={idx} href={part} target="_blank" rel="noopener noreferrer" className="chat-link">
          {part}
        </a>
      );
    }
    return part;
  });
}

function renderMessageContent(content) {
  const lines = String(content || "").split(/\r?\n/);
  const blocks = [];
  let bullets = [];

  function flushBullets() {
    if (bullets.length) {
      blocks.push(
        <ul key={`ul-${blocks.length}`} className="chat-list">
          {bullets.map((b, i) => (
            <li key={i}>{renderInline(b)}</li>
          ))}
        </ul>
      );
      bullets = [];
    }
  }

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flushBullets();
      return;
    }
    // Skip raw markdown table separator rows
    if (/^\|?[\s:-]+\|[\s|:-]*$/.test(line)) return;
    // Convert any accidental markdown table row into a readable bullet
    if (line.startsWith("|") && line.includes("|")) {
      const cells = line.split("|").map((c) => c.trim()).filter(Boolean);
      if (cells.length) bullets.push(cells.join(" — "));
      return;
    }
    if (/^[-•*]\s+/.test(line)) {
      bullets.push(line.replace(/^[-•*]\s+/, ""));
      return;
    }
    flushBullets();
    const cleaned = line.replace(/^#{1,4}\s+/, "");
    blocks.push(
      <p key={`p-${idx}`} className="chat-p">
        {renderInline(cleaned)}
      </p>
    );
  });
  flushBullets();
  return blocks;
}

export default function ChatWidget() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MSG]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [kbdOpen, setKbdOpen] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 60);
    if (!open) return;
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const prevOverflow = document.body.style.overflow;
    if (isMobile) document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      if (isMobile) document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    const isFormEl = (el) =>
      el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !el.closest(".chat-panel");
    const onFocusIn = (e) => {
      if (isFormEl(e.target)) setKbdOpen(true);
    };
    const onFocusOut = () => {
      window.setTimeout(() => {
        if (!isFormEl(document.activeElement)) setKbdOpen(false);
      }, 120);
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  if (pathname.startsWith("/adminproductaddpage")) return null;

  async function sendMessage(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const apiMessages = nextMessages
        .slice(1) // skip static welcome message
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              json.error ||
              "Sorry, I couldn't answer that right now. Please message us on WhatsApp at +91 88517 42371.",
          },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: json.reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Connection error. Please try again or reach us on WhatsApp at +91 88517 42371.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  const waHref = buildWhatsAppUrl("Hello PHIABLE team, I have a question about your hospital furniture catalogue.");

  return (
    <div className={`chat-widget${kbdOpen && !open ? " kbd-hidden" : ""}`}>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="PHIABLE Catalogue Assistant">
          <div className="chat-head">
            <div>
              <strong>PHIABLE Assistant</strong>
              <small>Answers from our catalogue</small>
            </div>
            <button
              type="button"
              className="chat-close"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="chat-msgs" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role}`}>
                {m.role === "assistant" ? renderMessageContent(m.content) : m.content}
              </div>
            ))}
            {messages.length === 1 && (
              <div className="chat-starters">
                {STARTERS.map((s) => (
                  <button key={s} type="button" onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            {loading && <div className="chat-msg assistant chat-typing">Thinking…</div>}
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask about a product or contact…"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              aria-label="Ask a question"
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 2L11 13" />
                <path d="M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </button>
          </form>

          <div className="chat-foot">
            Need a quote?{" "}
            <a href={waHref} target="_blank" rel="noopener noreferrer">
              Chat on WhatsApp →
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        className={`chat-fab${open ? " open" : ""}`}
        aria-label={open ? "Close catalogue assistant" : "Ask PHIABLE Assistant"}
        aria-expanded={open}
        title="Ask PHIABLE Assistant"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <path d="M8 9h8M8 13h5" />
          </svg>
        )}
      </button>
    </div>
  );
}

