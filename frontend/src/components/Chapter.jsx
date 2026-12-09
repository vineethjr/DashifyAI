import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export const CHAPTERS = [
  {
    id: "overview",
    navLabel: "Overview",
    title: "Workspace Overview",
    line: "Upload a spreadsheet or load a sample dataset to generate your analytics workspace.",
  },
  {
    id: "metrics",
    navLabel: "Metrics",
    title: "Key Metrics & Data Health",
    line: "Core performance indicators, completeness checks, and one-click data hygiene.",
  },
  {
    id: "charts",
    navLabel: "Charts",
    title: "Visual Analytics",
    line: "Interactive charts across your numeric and categorical dimensions.",
  },
  {
    id: "insights",
    navLabel: "Insights",
    title: "Pivot Summary & Insights",
    line: "Grouped aggregations and automated pattern detection across your dataset.",
  },
  {
    id: "ask-ai",
    navLabel: "Ask AI",
    title: "Ask Your Data",
    line: "Ask questions in plain English and receive answers grounded in your active dataset.",
  },
  {
    id: "data",
    navLabel: "Data",
    title: "Data Editor",
    line: "Inspect and edit cells inline with instant updates across every chart and metric.",
  },
];

export default function Chapter({ index, onActive, darkMode = true, children }) {
  const ref = useRef(null);
  const meta = CHAPTERS[index];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && onActive?.(index),
      { rootMargin: "-30% 0px -55% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [index, onActive]);

  return (
    <motion.section
      id={`section-${index}`}
      ref={ref}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative scroll-mt-24 py-10 md:py-14"
    >
      {index > 0 && (
        <header className="mb-8 flex flex-col gap-1.5 border-b pb-5 border-white/[0.08] data-[light=true]:border-slate-200" data-light={!darkMode}>
          <div className="flex items-center gap-2.5">
            <span
              className={`font-mono text-xs font-medium tracking-wider ${
                darkMode ? "text-sky-400" : "text-sky-600"
              }`}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <h2
              className={`font-display text-2xl md:text-3xl font-semibold tracking-tight ${
                darkMode ? "text-slate-100" : "text-slate-900"
              }`}
            >
              {meta.title}
            </h2>
          </div>
          <p
            className={`text-sm md:text-base max-w-2xl ${
              darkMode ? "text-slate-400" : "text-slate-600"
            }`}
          >
            {meta.line}
          </p>
        </header>
      )}
      {children}
    </motion.section>
  );
}
