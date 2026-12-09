import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiUploadCloud, FiBarChart2, FiShare2 } from "react-icons/fi";
import { Reveal, Sparkline, Gauge } from "./MotionPrimitives";

const STEPS = [
  {
    num: "01",
    title: "Upload",
    heading: "Drop any CSV or Excel workbook",
    body: "Client-side parsing handles multi-sheet Excel and CSV files immediately, with automatic type detection and zero setup.",
    icon: FiUploadCloud,
  },
  {
    num: "02",
    title: "Analyze",
    heading: "Inspect KPIs, health & interactive charts",
    body: "Cross-filter charts with a click, auto-fill missing cells, deduplicate rows, and ask natural-language questions.",
    icon: FiBarChart2,
  },
  {
    num: "03",
    title: "Share",
    heading: "Export polished PDF & Excel reports",
    body: "Edit values inline and export clean Excel workbooks or executive PDF reports with embedded chart snapshots.",
    icon: FiShare2,
  },
];

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section id="how-it-works" className="py-16 md:py-24 border-t border-border">
      <Reveal>
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs font-medium text-accent mb-2">
            How it works
          </p>
          <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.02em] text-fg">
            From raw spreadsheet to executive report in three steps
          </h2>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left pinned step list */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = activeStep === idx;
            return (
              <button
                key={step.num}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`w-full text-left rounded-2xl border p-5 transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "border-accent/50 bg-surface shadow-md"
                    : "border-border bg-surface/50 hover:border-border hover:bg-surface"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-9 items-center justify-center rounded-xl border text-sm transition-colors ${
                      isActive
                        ? "border-accent/30 bg-accent/10 text-accent"
                        : "border-border bg-surface-2 text-muted"
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <div>
                    <span className="font-mono text-[11px] text-muted">
                      {step.num} · {step.title}
                    </span>
                    <h3 className="text-base font-semibold text-fg">
                      {step.heading}
                    </h3>
                  </div>
                </div>
                {isActive && (
                  <p className="mt-3 text-sm text-muted leading-relaxed pl-12">
                    {step.body}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Right cross-fading visual */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-sm min-h-[320px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {activeStep === 0 && (
                <motion.div
                  key="step-0"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="w-full space-y-4"
                >
                  <div className="rounded-xl border-2 border-dashed border-accent/40 bg-accent/5 p-8 text-center">
                    <FiUploadCloud className="mx-auto text-accent mb-3" size={28} />
                    <p className="text-sm font-medium text-fg">
                      Q4_Revenue_Report.xlsx
                    </p>
                    <p className="text-xs text-muted mt-1 font-mono">
                      3 sheets · 420 rows · parsed in 38ms
                    </p>
                  </div>
                  <div className="flex gap-2 justify-center">
                    {["Sales", "Marketing", "Cohort"].map((sheet, i) => (
                      <span
                        key={sheet}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                          i === 0
                            ? "border-accent bg-accent/10 text-accent"
                            : "border-border bg-surface-2 text-muted"
                        }`}
                      >
                        {sheet}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeStep === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div className="rounded-xl border border-border bg-surface-2 p-4 space-y-3">
                    <span className="text-xs font-medium text-muted">
                      Data Health Score
                    </span>
                    <div className="flex items-center gap-4">
                      <Gauge value={96} />
                      <div className="text-xs space-y-1 text-muted">
                        <p className="text-fg font-medium">0 missing cells</p>
                        <p>0 duplicate rows</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-surface-2 p-4 space-y-3">
                    <span className="text-xs font-medium text-muted">
                      Revenue Trend
                    </span>
                    <p className="font-mono text-2xl font-semibold tabular-nums text-fg">
                      $482,910
                    </p>
                    <Sparkline values={[20, 26, 24, 35, 38, 46, 52]} w={180} h={42} />
                  </div>
                </motion.div>
              )}

              {activeStep === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="w-full space-y-4"
                >
                  <div className="rounded-xl border border-border bg-surface-2 p-5 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-fg">
                        DashifyAI_Report.pdf
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        Executive summary, KPIs, insights &amp; chart snapshots
                      </p>
                    </div>
                    <span className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white">
                      Exported
                    </span>
                  </div>
                  <div className="rounded-xl border border-border bg-surface-2 p-5 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-fg">
                        DashifyAI_Edited.xlsx
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        Cleaned &amp; inline-edited workbook ready to share
                      </p>
                    </div>
                    <span className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-fg">
                      XLSX
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
