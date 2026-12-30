"use client";

import { useEffect, useRef } from "react";

// Keep the newest work first. Add future projects at the top with the next index.
const works = [
  {
    index: "09",
    title: "LIVE FAB",
    type: "SEMICONDUCTOR SIMULATION · DEVELOPMENT JOURNAL",
    year: "2026.12",
    href: "./live-fab/",
  },
  { index: "08", title: "소수의 파동, 기계가 쓴 증명", type: "RIEMANN HYPOTHESIS · LEAN FORMAL VERIFICATION", year: "2026.11", href: "./riemann-lean/" },
  {
    index: "07",
    title: "The Evolution of the Web",
    type: "WEB HISTORY · INTERACTIVE EXHIBIT",
    year: "2026.11",
    href: "./web-evolution/",
    inProgress: false,
  },
  {
    index: "06",
    title: "FAB FLOW",
    type: "SEMICONDUCTOR LOGISTICS · INTERACTIVE DOCUMENTARY",
    year: "2026.10",
    href: "./fab-flow-preview/",
  },
  {
    index: "05",
    title: "KotoMachi를 만들며",
    type: "DEVELOPMENT JOURNAL",
    year: "2026.10",
    href: "./kotomachi/",
  },
  {
    index: "04",
    title: "컴퓨터가 기억하는 방식",
    type: "NAND FLASH · INTERACTIVE EXPLAINER",
    year: "2026.09",
    href: "./nand-flash/",
  },
  {
    index: "03",
    title: "LLM to AGENT",
    type: "AI · INTERACTIVE EXPLAINER",
    year: "2026.08",
    href: "./transformer-to-agent/",
  },
  {
    index: "02",
    title: "World Models × ORCA",
    type: "AI · INTERACTIVE STORY",
    year: "2026.07",
    href: "./orca/",
  },
  {
    index: "01",
    title: "TEXAS TRACE",
    type: "TRAVEL · MAP EXPERIENCE",
    year: "2026.05",
    href: "./texas-trace/",
  },
];

export default function Home() {
  const posterRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const poster = posterRef.current;
    const viewport = viewportRef.current;
    const image = imageRef.current;
    if (!poster || !viewport || !image) return;
    let scale = 1, x = 0, y = 0;
    const points = new Map<number, { x: number; y: number }>();
    const clamp = (n: number, max: number) => Math.max(-max, Math.min(max, n));
    const draw = () => {
      const ratio = image.naturalWidth / image.naturalHeight || 1;
      const w = Math.min(viewport.clientWidth, viewport.clientHeight * ratio);
      const h = w / ratio;
      // Allow panning even when the enlarged poster is narrower than the viewport.
      x = scale === 1 ? 0 : clamp(x, Math.max(0, (w * scale + viewport.clientWidth) / 2 - Math.min(64, w * scale / 2)));
      y = scale === 1 ? 0 : clamp(y, Math.max(0, (h * scale + viewport.clientHeight) / 2 - Math.min(64, h * scale / 2)));
      image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      viewport.style.cursor = points.size && scale > 1 ? "grabbing" : scale > 1 ? "grab" : "zoom-in";
    };
    const zoom = (next: number, cx: number, cy: number, dx = 0, dy = 0) => {
      const rect = viewport.getBoundingClientRect();
      const px = cx - rect.left - rect.width / 2;
      const py = cy - rect.top - rect.height / 2;
      next = Math.max(1, Math.min(5, next));
      x = px - (px - x) * next / scale + dx;
      y = py - (py - y) * next / scale + dy;
      scale = next;
      draw();
    };
    const reset = () => { scale = 1; x = y = 0; points.clear(); draw(); };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom(scale * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewport.clientHeight : 1) * 0.002), e.clientX, e.clientY);
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || points.size >= 2) return;
      e.preventDefault();
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      viewport.setPointerCapture(e.pointerId);
      draw();
    };
    const move = (e: PointerEvent) => {
      const old = points.get(e.pointerId);
      if (!old) return;
      const other = [...points.entries()].find(([id]) => id !== e.pointerId)?.[1];
      points.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (other) {
        const before = Math.hypot(old.x - other.x, old.y - other.y);
        const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
        if (before > 0) zoom(scale * after / before, (old.x + other.x) / 2, (old.y + other.y) / 2, (e.clientX - old.x) / 2, (e.clientY - old.y) / 2);
      } else {
        x += e.clientX - old.x; y += e.clientY - old.y; draw();
      }
    };
    const up = (e: PointerEvent) => { points.delete(e.pointerId); draw(); };
    const double = (e: MouseEvent) => { if (scale > 1) reset(); else zoom(2.5, e.clientX, e.clientY); };
    const observer = new ResizeObserver(draw);
    observer.observe(viewport);
    poster.addEventListener("toggle", reset);
    image.addEventListener("load", draw);
    viewport.addEventListener("wheel", wheel, { passive: false });
    viewport.addEventListener("pointerdown", down);
    viewport.addEventListener("pointermove", move);
    viewport.addEventListener("pointerup", up);
    viewport.addEventListener("pointercancel", up);
    viewport.addEventListener("lostpointercapture", up);
    viewport.addEventListener("dblclick", double);
    return () => {
      observer.disconnect();
      poster.removeEventListener("toggle", reset);
      image.removeEventListener("load", draw);
      viewport.removeEventListener("wheel", wheel);
      viewport.removeEventListener("pointerdown", down);
      viewport.removeEventListener("pointermove", move);
      viewport.removeEventListener("pointerup", up);
      viewport.removeEventListener("pointercancel", up);
      viewport.removeEventListener("lostpointercapture", up);
      viewport.removeEventListener("dblclick", double);
    };
  }, []);

  return (
    <main className="canvas-page">
      <section className="identity" aria-labelledby="site-title">
        <h1 id="site-title" className="wordmark">
          <button
            className="wordmark-trigger"
            type="button"
            popoverTarget="nz-poster"
            popoverTargetAction="show"
            aria-label="Open New Zealand South Island travel poster"
          >
            build <span className="cursor-mark" aria-hidden="true">_</span> canvas
          </button>
        </h1>
        <div
          id="nz-poster"
          ref={posterRef}
          className="poster-popover"
          popover="auto"
          role="dialog"
          aria-label="New Zealand South Island travel poster"
        >
          <div className="poster-popover-header">
            <p>NEW ZEALAND · SOUTH ISLAND ROAD TRIP</p>
            <button
              className="poster-close"
              type="button"
              popoverTarget="nz-poster"
              popoverTargetAction="hide"
              aria-label="Close travel poster"
            >
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
          <div ref={viewportRef} style={{ display: "grid", gridTemplate: "minmax(0, 1fr) / minmax(0, 1fr)", placeItems: "center", overflow: "hidden", touchAction: "none", userSelect: "none", flex: "1 1 0", minHeight: 0 }}>
          <img
            ref={imageRef}
            draggable={false}
            style={{ width: "100%", height: "100%", maxHeight: "none", pointerEvents: "none" }}
            className="poster-image"
            src="./nz-south-island-poster.webp"
            alt="New Zealand South Island road trip poster for December 9–19, 2026, with photos of Aoraki, Lake Tekapo, Tasman Glacier, Wanaka, Queenstown, Milford Sound, a route map, and the night sky."
            loading="lazy"
            decoding="async"
          />
          </div>
        </div>
        <p className="statement">
          <a className="identity-link" href="./elsewhere/">by heeyoon. ✦</a>
        </p>
      </section>

      <section className="works" aria-labelledby="works-title">
        <h2 id="works-title">works</h2>
        <ol className="work-list">
          {works.map((work) => (
            <li key={work.index}>
              <a className="work-row" href={work.href}>
                <span className="work-index-group">
                  <span className="work-index">{work.index}</span>
                  {work.inProgress && (
                    <span className="work-status">
                      작업 중
                    </span>
                  )}
                </span>
                <strong>{work.title}</strong>
                <span className="work-type">{work.type}</span>
                <span className="work-year">{work.year}</span>
                <span className="work-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
