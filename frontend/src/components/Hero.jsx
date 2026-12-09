import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FiArrowRight, FiPlay } from "react-icons/fi";
import { Magnetic, Sparkline, Gauge } from "./MotionPrimitives";

const FORMATS = ["CSV", "XLSX", "XLS", "XLSM"];

export default function Hero({ onUploadClick, onTrySample }) {
  const sectionRef = useRef(null);
  const frameRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const yParallax = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const scaleParallax = useTransform(scrollYProgress, [0, 0.5], [1, 0.97]);

  const handlePointerMove = (e) => {
    if (!frameRef.current) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = frameRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(1, r.width);
    const py = (e.clientY - r.top) / Math.max(1, r.height);
    frameRef.current.style.transform = `perspective(1100px) rotateX(${(0.5 - py) * 5}deg) rotateY(${(px - 0.5) * 5}deg)`;
  };

  const handlePointerLeave = () => {
    if (frameRef.current) frameRef.current.style.transform = "";
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative overflow-x-clip pt-14 pb-16 md:pt-20 md:pb-24"
    >
      {/* Subtle single accent radial glow behind hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[760px] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left copy */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
            <span className="size-1.5 rounded-full bg-accent" />
            Real-time spreadsheet analytics
          </div>

          <h1 className="text-[44px] sm:text-[56px] lg:text-[64px] font-semibold tracking-[-0.02em] leading-[1.04] text-fg">
            Turn spreadsheets into dashboards.
          </h1>

          <p className="text-base sm:text-lg text-muted max-w-xl leading-relaxed">
            Upload any CSV or Excel workbook to generate interactive KPIs, cross-filtered charts, data-health fixes, and AI answers in seconds.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Magnetic>
              <button
                type="button"
                onClick={onUploadClick}
                className="group relative overflow-hidden inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] cursor-pointer"
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <span className="relative z-10 flex items-center gap-2">
                  Upload your data
                  <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            </Magnetic>

            <button
              type="button"
              onClick={onTrySample}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-sm font-medium text-fg transition-all duration-200 hover:border-accent/40 hover:bg-surface-2 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
            >
              <FiPlay size={14} className="text-accent" />
              Try a sample
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs text-muted mr-1">Supported:</span>
            {FORMATS.map((fmt) => (
              <span
                key={fmt}
                className="rounded-md border border-border bg-surface-2 px-2 py-0.5 font-mono text-[11px] font-medium text-muted"
              >
                {fmt}
              </span>
            ))}
          </div>
        </div>

        {/* Right product frame with parallax & pointer tilt */}
        <motion.div
          style={{ y: yParallax, scale: scaleParallax }}
          className="lg:col-span-6"
        >
          <div
            ref={frameRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="rounded-2xl border border-border bg-surface shadow-2xl overflow-hidden transition-transform duration-200"
          >
            {/* Browser chrome */}
            <div
              className="flex items-center justify-between px-4 h-9 border-b border-border bg-surface-2"
              aria-hidden="true"
            >
              <div className="flex items-center gap-1.5">
                <i className="size-2.5 rounded-full bg-[#ff5f57]" />
                <i className="size-2.5 rounded-full bg-[#febc2e]" />
                <i className="size-2.5 rounded-full bg-[#28c840]" />
              </div>
              <span className="font-mono text-[11px] text-muted">
                dashify.app/workspace
              </span>
              <span className="w-8" />
            </div>

            {/* Animated Dashboard Preview */}
            <div className="p-4 sm:p-5 space-y-4 bg-bg/60">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <p className="text-[11px] font-medium text-muted">Revenue</p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-fg">
                    $128,450
                  </p>
                  <div className="mt-2">
                    <Sparkline values={[18, 22, 19, 28, 32, 30, 42]} w={96} h={24} />
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3.5">
                  <p className="text-[11px] font-medium text-muted">Orders</p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-fg">
                    1,482
                  </p>
                  <div className="mt-2">
                    <Sparkline values={[12, 14, 18, 17, 23, 27, 31]} w={96} h={24} />
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-surface p-3 flex flex-col items-center justify-center">
                  <Gauge value={94} />
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-fg">
                    Monthly Performance
                  </span>
                  <span className="font-mono text-[11px] text-accent">
                    +18.4%
                  </span>
                </div>
                <div className="flex items-end gap-2 h-24 pt-2" aria-hidden="true">
                  {[42, 58, 51, 74, 66, 88, 95].map((pct, i) => (
                    <motion.div
                      key={i}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{
                        duration: 0.6,
                        delay: 0.1 + i * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{
                        height: `${pct}%`,
                        backgroundColor: "var(--accent)",
                        opacity: 0.35 + (i / 6) * 0.65,
                      }}
                      className="flex-1 origin-bottom rounded-t-md"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
