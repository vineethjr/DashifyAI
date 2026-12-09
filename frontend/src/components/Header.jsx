import { useRef, useState } from "react";
import {
  FiDownload,
  FiActivity,
  FiPlus,
  FiGrid,
  FiFileText,
  FiCheck,
  FiX,
} from "react-icons/fi";
import { motion } from "framer-motion";
import SpotlightCard from "./SpotlightCard";

function Header({
  darkMode = true,
  downloadPDF,
  handleAddRow,
  handleAddColumn,
  exportEditedExcel,
  hasData,
}) {
  const [addingCol, setAddingCol] = useState(false);
  const [colName, setColName] = useState("");
  const titleRef = useRef(null);

  const handleTitlePointerMove = (e) => {
    const el = titleRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mx = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    el.style.setProperty("--mx", mx.toFixed(3));
  };

  const handleTitlePointerLeave = () => {
    titleRef.current?.style.setProperty("--mx", "0.5");
  };

  const submitColumn = (e) => {
    e.preventDefault();
    const trimmed = colName.trim();
    if (!trimmed) return;
    handleAddColumn(trimmed);
    setColName("");
    setAddingCol(false);
  };

  const actionBtn =
    "border-white/10 bg-white/[0.04] text-[#f6e9dc] hover:border-cyan-400/35 hover:bg-cyan-500/10 hover:-translate-y-0.5 active:scale-95";

  return (
    <SpotlightCard darkMode={darkMode} hoverLift={0} className="rounded-[28px] px-6 py-5 md:px-8">
      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
        {/* LEFT */}
        <div
          className="flex items-center gap-4"
          onPointerMove={handleTitlePointerMove}
          onPointerLeave={handleTitlePointerLeave}
        >
          <motion.div
            whileHover={{ rotate: 6, scale: 1.05 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-500 flex items-center justify-center shadow-[0_8px_24px_rgba(240,138,75,0.28)] cursor-pointer shrink-0"
          >
            <div className="absolute inset-[2px] rounded-[14px] bg-[#0c0a14]" />
            <span className="relative z-10 font-display text-2xl font-semibold text-amber-200">
              D
            </span>
          </motion.div>

          <div>
            <h1
              ref={titleRef}
              className="font-display text-4xl md:text-6xl font-light text-amber-50 transition-[letter-spacing] duration-150 select-none"
              style={{
                fontVariationSettings:
                  "'wght' calc(300 + var(--mx, .5) * 400), 'opsz' 144",
                letterSpacing: "calc(-0.02em + var(--mx, .5) * 0.03em)",
              }}
            >
              DashifyAI
            </h1>
            <div className="flex items-center gap-2 mt-1.5">
              <FiActivity className="text-amber-300" />
              <p className="font-mono text-xs text-slate-300">
                A film about your data · Realtime analytics studio
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <div className="hidden md:flex items-center gap-2.5 rounded-2xl border border-amber-300/20 bg-amber-500/10 text-amber-200 px-4 py-2.5">
            <div className="w-2 h-2 rounded-full bg-amber-300" />
            <span className="text-xs font-medium">
              {hasData ? "Reel active" : "Standby"}
            </span>
          </div>

          <button
            type="button"
            disabled={!hasData}
            onClick={handleAddRow}
            className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${actionBtn}`}
          >
            <FiPlus />
            <span>Add row</span>
          </button>

          {addingCol ? (
            <form onSubmit={submitColumn} className="flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={colName}
                onChange={(e) => setColName(e.target.value)}
                placeholder="Column name..."
                className="rounded-xl border border-cyan-400/35 bg-[#0c0a14] text-white px-3 py-2 text-sm outline-none w-36"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-cyan-500 text-white hover:bg-cyan-600 transition active:scale-95"
                title="Confirm column"
              >
                <FiCheck size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingCol(false);
                  setColName("");
                }}
                className={`p-2.5 rounded-xl border transition ${actionBtn}`}
                title="Cancel"
              >
                <FiX size={16} />
              </button>
            </form>
          ) : (
            <button
              type="button"
              disabled={!hasData}
              onClick={() => setAddingCol(true)}
              className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${actionBtn}`}
            >
              <FiGrid />
              <span>Add column</span>
            </button>
          )}

          <button
            type="button"
            disabled={!hasData}
            onClick={exportEditedExcel}
            className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${actionBtn}`}
          >
            <FiFileText />
            <span>Export Excel</span>
          </button>

          <motion.button
            type="button"
            disabled={!hasData}
            whileHover={hasData ? { scale: 1.02, y: -1 } : undefined}
            whileTap={hasData ? { scale: 0.98 } : undefined}
            onClick={downloadPDF}
            className="group/btn relative overflow-hidden rounded-2xl px-5 py-2.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 text-white text-sm font-semibold shadow-[0_8px_30px_rgba(240,138,75,0.28)] transition-shadow duration-300 hover:shadow-[0_12px_36px_rgba(240,138,75,0.4)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <div className="relative z-10 flex items-center gap-2">
              <FiDownload />
              <span>Export report</span>
            </div>
          </motion.button>
        </div>
      </div>
    </SpotlightCard>
  );
}

export default Header;
