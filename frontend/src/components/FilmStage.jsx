import { useEffect, useRef } from "react";

const lerp = (a, b, t) => a + (b - a) * t;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const A = rgb(a), B = rgb(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(",")})`;
};

// [top, middle, horizon] for golden hour -> sunset -> afterglow -> night
const SKY = [
  ["#2a1a3d", "#8a3d5c", "#f2a65a"],
  ["#1c1030", "#7a2f5a", "#e8603c"],
  ["#0e0a22", "#3a1c4d", "#a8372f"],
  ["#05070c", "#0b1230", "#1b2252"],
];

function sampleSky(p) {
  const seg = Math.min(SKY.length - 1.0001, p * (SKY.length - 1));
  const i = Math.floor(seg);
  const t = seg - i;
  return SKY[i].map((c, k) => mix(c, SKY[i + 1][k], t));
}

/**
 * Locked cinema frame: scroll-driven sunset sky, sun, horizon, film grain,
 * vignette, letterbox bars and a chapter readout. Everything is fixed, so the
 * page content scrolls through a stationary "screen".
 */
export default function FilmStage({ chapter, chapters, rowCount = 0 }) {
  const skyRef = useRef(null);
  const sunRef = useRef(null);
  const barRef = useRef(null);
  const clockRef = useRef(null);
  const grainRef = useRef(null);

  useEffect(() => {
    const start = performance.now();
    let cur = 0;
    let raf = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = (now) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const target = Math.min(1, Math.max(0, window.scrollY / max));
      cur = reduced ? target : cur + (target - cur) * 0.07;

      const [top, mid, hor] = sampleSky(cur);
      if (skyRef.current) {
        skyRef.current.style.background = `linear-gradient(180deg, ${top} 0%, ${mid} 55%, ${hor} 100%)`;
      }
      if (sunRef.current) {
        const y = lerp(24, 90, Math.min(1, cur * 1.1));
        sunRef.current.style.transform = `translate3d(-50%, ${y}vh, 0) scale(${lerp(1, 1.4, cur)})`;
        sunRef.current.style.opacity = String(Math.max(0, 1 - Math.max(0, cur - 0.72) / 0.28));
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${cur})`;
      if (clockRef.current) {
        const s = Math.floor((now - start) / 1000);
        const f = (n) => String(n).padStart(2, "0");
        clockRef.current.textContent = `${f(Math.floor(s / 3600))}:${f(Math.floor((s % 3600) / 60))}:${f(s % 60)}`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Film grain: small noise tile re-rolled ~14x/sec, scaled up for a coarse look
  useEffect(() => {
    const canvas = grainRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    const SIZE = 220;
    canvas.width = canvas.height = SIZE;
    const img = ctx.createImageData(SIZE, SIZE);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = 0;
    let raf = 0;

    const paint = () => {
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = d[i + 1] = d[i + 2] = Math.random() * 255;
        d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };
    const loop = (t) => {
      if (t - last > 70) {
        last = t;
        paint();
      }
      raf = requestAnimationFrame(loop);
    };
    paint();
    if (!reduced) raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const current = chapters[chapter] || chapters[0];

  return (
    <>
      {/* SKY + SUN + HORIZON */}
      <div aria-hidden="true" className="fixed inset-0 z-0 overflow-hidden pointer-events-none film-weave">
        <div ref={skyRef} className="absolute inset-0" />
        <div
          ref={sunRef}
          className="absolute top-0 left-1/2 rounded-full"
          style={{
            width: "26vmin",
            height: "26vmin",
            marginTop: "-13vmin",
            background: "radial-gradient(circle, #fff3d1 0%, #ffc27a 45%, #ee6a3c 100%)",
            boxShadow: "0 0 12vmin 4vmin rgba(255,150,80,0.45)",
          }}
        />
        <svg className="absolute bottom-0 w-full h-[30vh]" viewBox="0 0 1440 300" preserveAspectRatio="none">
          <path d="M0 300V210l140-50 120 40 170-80 140 70 150-50 160 70 150-90 160 80 120-40 130 50V300Z" fill="rgba(30,12,36,0.55)" />
          <path d="M0 300V240l120-40 140 50 160-90 150 80 130-60 170 70 150-100 160 90 120-50 140 60V300Z" fill="#05070c" fillOpacity="0.92" />
        </svg>
      </div>

      {/* VIGNETTE */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[40] pointer-events-none film-flicker"
        style={{ background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.65) 100%)" }}
      />

      {/* GRAIN */}
      <canvas
        ref={grainRef}
        aria-hidden="true"
        className="fixed inset-0 z-[45] size-full pointer-events-none opacity-[0.2] mix-blend-overlay"
        style={{ imageRendering: "pixelated" }}
      />

      {/* LOCKED CENTER FRAME */}
      <div
        aria-hidden="true"
        className="fixed z-30 pointer-events-none left-3 right-3 md:left-10 md:right-10 top-[7vh] bottom-[7vh] border border-white/10 rounded-[6px]"
      >
        <div className="brackets absolute inset-2 text-amber-200/40" />
      </div>

      {/* LETTERBOX: top */}
      <div className="fixed top-0 inset-x-0 z-50 h-[7vh] min-h-10 bg-black flex items-center justify-between px-4 md:px-10 pointer-events-none">
        <span key={current.title} className="chapter-swap font-display italic text-sm md:text-base text-amber-100">
          Chapter {current.roman}: {current.title}
        </span>
        <span className="hidden sm:inline font-mono text-xs text-slate-400">Dashify · reel 1 of 1</span>
      </div>

      {/* LETTERBOX: bottom */}
      <div className="fixed bottom-0 inset-x-0 z-50 h-[7vh] min-h-10 bg-black flex items-center justify-between px-4 md:px-10 pointer-events-none">
        <span ref={clockRef} className="font-mono text-xs text-slate-400 tabular-nums">00:00:00</span>
        <span className="font-mono text-xs text-slate-400">{rowCount > 0 ? `${rowCount} frames` : "no film loaded"}</span>
        <div className="absolute top-0 inset-x-0 h-px bg-white/10">
          <div ref={barRef} className="h-full origin-left bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>

      {/* CHAPTER DOTS */}
      <ol aria-hidden="true" className="fixed z-[46] right-3 md:right-5 top-1/2 -translate-y-1/2 hidden md:flex flex-col gap-3 pointer-events-none">
        {chapters.map((c, i) => (
          <li
            key={c.title}
            className={`rounded-full transition-all duration-500 ${
              i === chapter ? "h-6 w-1.5 bg-amber-300" : "h-1.5 w-1.5 bg-white/25"
            }`}
          />
        ))}
      </ol>
    </>
  );
}
