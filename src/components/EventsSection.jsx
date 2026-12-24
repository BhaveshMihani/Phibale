import React, { useEffect, useRef, useState } from "react";

const AUTO_INTERVAL_MS = 3000;

export default function EventsSection() {
  const [slides, setSlides] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [videoActive, setVideoActive] = useState({});

  const trackRef = useRef(null);
  const lightboxCloseRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const programmaticScrollRef = useRef(false);
  const normalizeTimerRef = useRef(null);
  const virtIdxRef = useRef(0);
  const initializedRef = useRef(false);

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canLoop = slides.length > 1;
  const renderedSlides = canLoop
    ? [0, 1, 2].flatMap((copy) =>
        slides.map((s, origIdx) => ({ ...s, origIdx, copy, key: `${s.id}__c${copy}` }))
      )
    : slides.map((s, origIdx) => ({ ...s, origIdx, copy: 0, key: s.id }));

  useEffect(() => {
    fetch("/data/events-manifest.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json && Array.isArray(json.slides) && json.slides.length) {
          initializedRef.current = false;
          setSlides(json.slides);
        }
      })
      .catch(() => {});
  }, []);

  function getSetMetrics(track) {
    const cards = track.querySelectorAll(".ev-card");
    const n = slides.length;
    if (!canLoop || cards.length < n * 2) return null;
    const firstLeft = cards[0].offsetLeft;
    const midLeft = cards[n].offsetLeft;
    const setWidth = midLeft - firstLeft;
    return { cards, n, firstLeft, midLeft, setWidth };
  }

  function jumpScrollLeftInstant(track, left) {
    const prevBehavior = track.style.scrollBehavior;
    track.style.scrollBehavior = "auto";
    track.scrollLeft = left;
    void track.offsetWidth;
    track.style.scrollBehavior = prevBehavior;
  }

  function normalizeLoopPosition() {
    const track = trackRef.current;
    if (!track || !canLoop) return;
    const m = getSetMetrics(track);
    if (!m || m.setWidth <= 0) return;
    const offset = track.scrollLeft;
    const startThreshold = m.setWidth * 0.5;
    const endThreshold = m.setWidth * 1.5;
    if (offset < startThreshold) {
      jumpScrollLeftInstant(track, offset + m.setWidth);
      virtIdxRef.current = (virtIdxRef.current % m.n) + m.n;
    } else if (offset >= endThreshold) {
      jumpScrollLeftInstant(track, offset - m.setWidth);
      virtIdxRef.current = (virtIdxRef.current % m.n) + m.n;
    }
  }

  function getPadLeft(track) {
    return parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
  }

  function getActiveOffset() {
    if (typeof window === "undefined" || slides.length <= 1) return 0;
    if (window.innerWidth >= 768) return 1;
    return 0;
  }

  // Start positioned on the first card of the middle copy so both directions wrap seamlessly
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !canLoop || initializedRef.current) return;
    const raf = window.requestAnimationFrame(() => {
      const m = getSetMetrics(track);
      if (!m) return;
      const padLeft = getPadLeft(track);
      jumpScrollLeftInstant(track, m.midLeft - track.offsetLeft - padLeft);
      virtIdxRef.current = m.n;
      setActiveIdx(getActiveOffset() % m.n);
      initializedRef.current = true;
    });
    return () => window.cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides, canLoop]);

  function scrollToVirtual(nextVirtIdx) {
    const track = trackRef.current;
    if (!track || !slides.length) return;
    const n = slides.length;
    if (!canLoop) {
      setActiveIdx(0);
      return;
    }
    const cards = track.querySelectorAll(".ev-card");
    const target = cards[nextVirtIdx];
    if (!target) return;
    const nextOrig = (((nextVirtIdx + getActiveOffset()) % n) + n) % n;
    virtIdxRef.current = nextVirtIdx;
    setActiveIdx(nextOrig);
    programmaticScrollRef.current = true;
    if (normalizeTimerRef.current) window.clearTimeout(normalizeTimerRef.current);
    const padLeft = getPadLeft(track);
    const targetLeft = target.offsetLeft - track.offsetLeft - padLeft;
    track.scrollTo({ left: targetLeft, behavior: reducedMotion ? "auto" : "smooth" });
    normalizeTimerRef.current = window.setTimeout(() => {
      programmaticScrollRef.current = false;
      normalizeLoopPosition();
    }, reducedMotion ? 40 : 480);
  }

  function stepBy(delta) {
    if (!canLoop) return;
    const n = slides.length;
    const base = virtIdxRef.current || n;
    let next = base + delta;
    if (next < 0) next = n - 1;
    if (next >= n * 3) next = n * 2;
    scrollToVirtual(next);
  }

  function scrollToIndex(targetIdx) {
    const n = slides.length;
    if (!n) return;
    const clamped = ((targetIdx % n) + n) % n;
    if (!canLoop) {
      setActiveIdx(clamped);
      return;
    }
    // Position the track so targetIdx sits in the active slot (2nd/center on desktop & tablet, center on mobile)
    const leftOrig = ((clamped - getActiveOffset()) % n + n) % n;
    scrollToVirtual(n + leftOrig);
  }

  function handleTrackScroll() {
    const track = trackRef.current;
    if (!track || !slides.length) return;
    if (!programmaticScrollRef.current) {
      const cards = Array.from(track.querySelectorAll(".ev-card"));
      if (cards.length) {
        const padLeft = getPadLeft(track);
        const currentLeft = track.scrollLeft + padLeft;
        let nearest = 0;
        let bestDist = Infinity;
        cards.forEach((c, i) => {
          const dist = Math.abs(c.offsetLeft - track.offsetLeft - currentLeft);
          if (dist < bestDist) {
            bestDist = dist;
            nearest = i;
          }
        });
        virtIdxRef.current = nearest;
        const orig = (nearest + getActiveOffset()) % slides.length;
        if (orig !== activeIdx) setActiveIdx(orig);
      }
      if (normalizeTimerRef.current) window.clearTimeout(normalizeTimerRef.current);
      normalizeTimerRef.current = window.setTimeout(normalizeLoopPosition, 140);
    }
  }

  useEffect(() => {
    return () => {
      if (normalizeTimerRef.current) window.clearTimeout(normalizeTimerRef.current);
    };
  }, []);

  // Auto-advance every 3 seconds for image slides (loops seamlessly past the last slide into Medical Fair 2023)
  useEffect(() => {
    if (slides.length <= 1 || lightboxIdx !== null) return;
    const current = slides[activeIdx];
    if (current && current.type === "video") return;
    const timer = window.setInterval(() => {
      stepBy(1);
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides, activeIdx, lightboxIdx]);

  // Lightbox keyboard + scroll lock + focus restore
  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => lightboxCloseRef.current?.focus(), 20);
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") setLightboxIdx((i) => (i + 1) % slides.length);
      else if (e.key === "ArrowLeft") setLightboxIdx((i) => (i - 1 + slides.length) % slides.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      lastTriggerRef.current?.focus?.();
    };
  }, [lightboxIdx, slides.length]);

  if (!slides.length) return null;

  const lbSlide = lightboxIdx !== null ? slides[lightboxIdx] : null;
  const lbCaption = lbSlide ? [lbSlide.title, lbSlide.location].filter(Boolean).join(" · ") : "";

  return (
    <section
      className="events-sec"
      id="events"
      aria-label="Our Events"
    >
      <div className="wrap">
        <div className="events-head">
          <span className="ev-eyebrow">Our Events</span>
          <h2>
            Our Participation in <span>International Medical Fair</span>
          </h2>
        </div>
      </div>

      <div className="ev-carousel-wrap">
        {slides.length > 1 && (
          <button
            type="button"
            className="ev-arrow prev"
            aria-label="Previous event photos"
            onClick={() => stepBy(-1)}
          >
            &#8249;
          </button>
        )}

        <div
          className="ev-track"
          ref={trackRef}
          onScroll={handleTrackScroll}
          role="region"
          aria-label="Exhibition photos carousel"
        >
          {renderedSlides.map((s) => {
            const i = s.origIdx;
            const isClone = canLoop && s.copy !== 1;
            const caption = [s.title, s.location].filter(Boolean).join(" · ");
            return (
              <div
                key={s.key}
                className="ev-card"
                aria-hidden={isClone ? "true" : undefined}
              >
                {s.type === "video" ? (
                  <div className="ev-frame">
                    {videoActive[s.id] ? (
                      <video
                        className="ev-media"
                        src={s.videoSrc}
                        poster={s.poster}
                        controls
                        autoPlay
                        playsInline
                      />
                    ) : (
                      <button
                        type="button"
                        className="ev-video-poster"
                        tabIndex={isClone ? -1 : undefined}
                        aria-label={`Play video: ${s.alt}`}
                        onClick={() => setVideoActive((prev) => ({ ...prev, [s.id]: true }))}
                      >
                        <img
                          src={s.poster}
                          alt={s.alt}
                          style={{ objectPosition: s.objectPosition }}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="ev-play-badge" aria-hidden="true">
                          ▶
                        </span>
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="ev-frame ev-frame-btn"
                    tabIndex={isClone ? -1 : undefined}
                    aria-label={`Open event photo ${i + 1} of ${slides.length}`}
                    onClick={(e) => {
                      lastTriggerRef.current = e.currentTarget;
                      setLightboxIdx(i);
                    }}
                  >
                    <img
                      className="ev-media"
                      src={s.src}
                      srcSet={s.srcset}
                      sizes="(max-width: 767px) 85vw, (max-width: 1023px) 44vw, 30vw"
                      alt={s.alt}
                      width={s.width}
                      height={s.height}
                      style={{ objectPosition: s.objectPosition }}
                      loading={s.copy === 1 && i < 4 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  </button>
                )}
                {caption && <div className="ev-card-cap">{caption}</div>}
              </div>
            );
          })}
        </div>

        {slides.length > 1 && (
          <button
            type="button"
            className="ev-arrow next"
            aria-label="Next event photos"
            onClick={() => stepBy(1)}
          >
            &#8250;
          </button>
        )}
      </div>

      {lbSlide && (
        <div
          className="ev-lb"
          role="dialog"
          aria-modal="true"
          aria-label="Event photo viewer"
          onClick={(e) => e.target === e.currentTarget && setLightboxIdx(null)}
        >
          <button
            ref={lightboxCloseRef}
            type="button"
            className="ev-lb-close"
            aria-label="Close photo viewer"
            onClick={() => setLightboxIdx(null)}
          >
            ×
          </button>
          {slides.length > 1 && (
            <button
              type="button"
              className="ev-lb-nav prev"
              aria-label="Previous photo"
              onClick={() => setLightboxIdx((i) => (i - 1 + slides.length) % slides.length)}
            >
              &#8249;
            </button>
          )}
          <div className="ev-lb-body">
            <img src={lbSlide.fullSrc || lbSlide.src} alt={lbSlide.alt} />
            <div className="ev-lb-meta">
              <span>
                {lightboxIdx + 1} / {slides.length}
                {lbCaption ? ` · ${lbCaption}` : ""}
              </span>
            </div>
          </div>
          {slides.length > 1 && (
            <button
              type="button"
              className="ev-lb-nav next"
              aria-label="Next photo"
              onClick={() => setLightboxIdx((i) => (i + 1) % slides.length)}
            >
              &#8250;
            </button>
          )}
        </div>
      )}
    </section>
  );
}
