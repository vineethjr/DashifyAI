import { useEffect, useRef } from "react";

/**
 * Single rAF telemetry strip inspired by aerospace HUDs:
 * updates scroll progress bar, depth %, and mission clock directly on DOM refs
 * without triggering React re-renders.
 */
function MissionTelemetryHUD({ darkMode = true, rowCount = 0 }) {
  const barRef = useRef(null);
  const depthRef = useRef(null);
  const clockRef = useRef(null);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;

    const tick = (now) => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p})`;
      }
      if (depthRef.current) {
        depthRef.current.textContent = `${String(Math.round(p * 100)).padStart(2, "0")}%`;
      }
      if (clockRef.current) {
        const secs = Math.floor((now - start) / 1000);
        const hh = String(Math.floor(secs / 3600)).padStart(2, "0");
        const mm = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
        const ss = String(secs % 60).padStart(2, "0");
        clockRef.current.textContent = `T+ ${hh}:${mm}:${ss}`;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      {/* Top hairline scroll progress */}
      <div
        aria-hidden="true"
        className={`fixed top-0 inset-x-0 z-50 h-[2px] pointer-events-none ${
          darkMode ? "bg-white/5" : "bg-slate-900/5"
        }`}
      >
        <div
          ref={barRef}
          className="h-full origin-left bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Bottom-left aerospace telemetry readout */}
      <div
        aria-hidden="true"
        className={`fixed bottom-4 left-4 z-40 hidden sm:flex items-center gap-4 px-3.5 py-2 rounded-xl border backdrop-blur-xl font-mono text-[0.6875rem] tracking-[0.14em] uppercase pointer-events-none ${
          darkMode
            ? "border-white/10 bg-[#05070c]/80 text-slate-300"
            : "border-slate-200/90 bg-white/85 text-slate-700 shadow-sm"
        }`}
      >
        <span ref={clockRef} className="tabular-nums">
          T+ 00:00:00
        </span>
        <span className={darkMode ? "text-white/20" : "text-slate-300"}>|</span>
        <span>
          Depth <span ref={depthRef} className="text-cyan-400 tabular-nums">00%</span>
        </span>
        {rowCount > 0 && (
          <>
            <span className={darkMode ? "text-white/20" : "text-slate-300"}>|</span>
            <span>{rowCount} rows</span>
          </>
        )}
      </div>
    </>
  );
}

export default MissionTelemetryHUD;
