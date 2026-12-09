import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

function AnimatedBackground({ darkMode = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    let seed = 11;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const motes = Array.from({ length: 120 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.5 + rand() * 1.5,
      s: 0.3 + rand(),
      a: 0.16 + rand() * 0.45,
    }));

    let raf = 0;
    let lastTime = 0;

    const draw = (time) => {
      const dt = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 1 / 60;
      lastTime = time;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = canvas.width / Math.max(1, w);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = darkMode ? "#dfe6f2" : "#0284c7";

      const scrollShift =
        typeof window !== "undefined" ? (window.scrollY / Math.max(1, h)) * 0.08 : 0;

      for (const m of motes) {
        if (!reduced) {
          m.x += 0.008 * m.s * dt;
          m.y -= 0.005 * m.s * dt;
          if (m.x > 1) m.x -= 1;
          if (m.y < 0) m.y += 1;
        }
        const py = ((m.y - scrollShift * m.s) % 1 + 1) % 1;
        ctx.globalAlpha = darkMode ? m.a : m.a * 0.35;
        ctx.beginPath();
        ctx.arc(m.x * w, py * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [darkMode]);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* ORB 1 */}
      <motion.div
        animate={{
          x: [0, 45, -20, 0],
          y: [0, -30, 25, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute top-[6%] left-[4%] w-[440px] h-[440px] rounded-full blur-[120px] ${
          darkMode ? "bg-cyan-500/12" : "bg-sky-300/35"
        }`}
      />

      {/* ORB 2 */}
      <motion.div
        animate={{
          x: [0, -40, 30, 0],
          y: [0, 35, -25, 0],
          scale: [1, 0.94, 1.08, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute bottom-[4%] right-[6%] w-[400px] h-[400px] rounded-full blur-[120px] ${
          darkMode ? "bg-violet-500/12" : "bg-indigo-300/30"
        }`}
      />

      {/* ORB 3 */}
      <motion.div
        animate={{
          x: [0, 30, -35, 0],
          y: [0, -25, 30, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute top-[42%] left-[42%] w-[300px] h-[300px] rounded-full blur-[100px] ${
          darkMode ? "bg-blue-500/10" : "bg-cyan-200/35"
        }`}
      />

      {/* GRID */}
      <div
        className={`absolute inset-0 ${darkMode ? "opacity-[0.035]" : "opacity-[0.55]"}`}
        style={{
          backgroundImage: darkMode
            ? "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)"
            : "linear-gradient(rgba(15,23,42,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.035) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* DRIFTING PARTICLE CANVAS */}
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
    </div>
  );
}

export default AnimatedBackground;
