import { useState } from "react";
import {
  FiMoon,
  FiSun,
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
  darkMode,
  setDarkMode,
  downloadPDF,
  handleAddRow,
  handleAddColumn,
  exportEditedExcel,
  hasData,
}) {
  const [addingCol, setAddingCol] = useState(false);
  const [colName, setColName] = useState("");

  const submitColumn = (e) => {
    e.preventDefault();
    const trimmed = colName.trim();
    if (!trimmed) return;
    handleAddColumn(trimmed);
    setColName("");
    setAddingCol(false);
  };

  const actionBtn = darkMode
    ? "border-white/10 bg-white/[0.04] text-white hover:border-cyan-400/30 hover:bg-cyan-500/10 hover:-translate-y-0.5 active:scale-95"
    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-500/50 hover:bg-cyan-50 hover:text-cyan-900 hover:-translate-y-0.5 active:scale-95";

  return (
    <SpotlightCard darkMode={darkMode} hoverLift={0} className="rounded-[34px] px-8 py-5">
      <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
        {/* LEFT */}
        <div className="flex items-center gap-4">
          <motion.div
            whileHover={{ rotate: 6, scale: 1.06 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className="relative w-16 h-16 rounded-[22px] bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-500 flex items-center justify-center shadow-[0_10px_30px_rgba(59,130,246,0.35)] cursor-pointer"
          >
            <div
              className={`absolute inset-[2px] rounded-[20px] ${
                darkMode ? "bg-[#0f172a]" : "bg-white"
              }`}
            />
            <span className="relative z-10 text-2xl font-black tracking-tight bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">
              D
            </span>
          </motion.div>

          <div>
            <h1 className="font-display text-3xl md:text-4xl tracking-[0.06em] bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
              DashifyAI
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <FiActivity className="text-cyan-400 animate-pulse" />
              <p className={`font-mono text-[0.7rem] uppercase tracking-[0.16em] ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
                Realtime AI Analytics Platform
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <div
            className={`hidden md:flex items-center gap-3 rounded-2xl border px-5 py-3 ${
              darkMode
                ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                : "border-emerald-300 bg-emerald-50 text-emerald-700"
            }`}
          >
            <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-sm font-medium">Live Analytics Active</span>
          </div>

          <button
            type="button"
            disabled={!hasData}
            onClick={handleAddRow}
            className={`flex items-center gap-2 rounded-2xl border px-5 py-3 text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${actionBtn}`}
          >
            <FiPlus />
            <span>Add Row</span>
          </button>

          {addingCol ? (
            <form onSubmit={submitColumn} className="flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={colName}
                onChange={(e) => setColName(e.target.value)}
                placeholder="Column name..."
                className={`rounded-xl border px-3 py-2.5 text-sm outline-none w-36 ${
                  darkMode
                    ? "border-cyan-400/30 bg-[#0f172a] text-white"
                    : "border-cyan-500 bg-white text-slate-900"
                }`}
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
              className={`flex items-center gap-2 rounded-2xl border px-5 py-3 text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${actionBtn}`}
            >
              <FiGrid />
              <span>Add Column</span>
            </button>
          )}

          <button
            type="button"
            disabled={!hasData}
            onClick={exportEditedExcel}
            className={`flex items-center gap-2 rounded-2xl border px-5 py-3 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${
              darkMode
                ? "border-white/10 bg-emerald-500/10 hover:bg-emerald-500/20 text-white"
                : "border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800"
            }`}
          >
            <FiFileText />
            <span>Export Excel</span>
          </button>

          {setDarkMode && (
            <motion.button
              type="button"
              whileHover={{ rotate: 18, scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle theme"
              className={`w-14 h-14 rounded-2xl border backdrop-blur-xl flex items-center justify-center text-xl transition-colors duration-200 ${actionBtn}`}
            >
              {darkMode ? <FiSun /> : <FiMoon />}
            </motion.button>
          )}

          <motion.button
            type="button"
            disabled={!hasData}
            whileHover={hasData ? { scale: 1.03, y: -1 } : undefined}
            whileTap={hasData ? { scale: 0.97 } : undefined}
            onClick={downloadPDF}
            className="group/btn relative overflow-hidden rounded-2xl px-7 py-4 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 text-white font-semibold shadow-[0_10px_40px_rgba(59,130,246,0.35)] transition-shadow duration-300 hover:shadow-[0_14px_45px_rgba(6,182,212,0.45)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <div className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <div className="relative z-10 flex items-center gap-3">
              <FiDownload />
              <span>Export Report</span>
            </div>
          </motion.button>
        </div>
      </div>
    </SpotlightCard>
  );
}

export default Header;
