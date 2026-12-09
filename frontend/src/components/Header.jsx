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

  const surface = darkMode
    ? "border-white/10 bg-white/[0.03] text-white shadow-[0_10px_50px_rgba(0,0,0,0.25)]"
    : "border-slate-200/80 bg-white/95 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)]";

  const actionBtn = darkMode
    ? "border-white/10 bg-white/[0.04] text-white hover:border-cyan-400/20 hover:bg-cyan-500/10"
    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-500/40 hover:bg-cyan-50 hover:text-cyan-900";

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        relative overflow-hidden
        rounded-[34px]
        border backdrop-blur-2xl
        px-8 py-5
        ${surface}
      `}
    >
      <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
        {/* LEFT */}
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 rounded-[22px] bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-500 flex items-center justify-center shadow-[0_10px_30px_rgba(59,130,246,0.35)]">
            <div
              className={`absolute inset-[2px] rounded-[20px] ${
                darkMode ? "bg-[#0f172a]" : "bg-white"
              }`}
            />
            <span className="relative z-10 text-2xl font-black tracking-tight bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">
              D
            </span>
          </div>

          <div>
            <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
              DashifyAI
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <FiActivity className="text-cyan-400" />
              <p className={`text-sm tracking-wide ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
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
            className={`flex items-center gap-2 rounded-2xl border px-5 py-3 text-sm font-medium transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed ${actionBtn}`}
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
                className="p-2.5 rounded-xl bg-cyan-500 text-white hover:bg-cyan-600 transition"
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
              className={`flex items-center gap-2 rounded-2xl border px-5 py-3 text-sm font-medium transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed ${actionBtn}`}
            >
              <FiGrid />
              <span>Add Column</span>
            </button>
          )}

          <button
            type="button"
            disabled={!hasData}
            onClick={exportEditedExcel}
            className={`flex items-center gap-2 rounded-2xl border px-5 py-3 text-sm font-medium transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed ${
              darkMode
                ? "border-white/10 bg-emerald-500/10 hover:bg-emerald-500/20 text-white"
                : "border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800"
            }`}
          >
            <FiFileText />
            <span>Export Excel</span>
          </button>

          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
            className={`w-14 h-14 rounded-2xl border backdrop-blur-xl flex items-center justify-center text-xl transition-all duration-300 ${actionBtn}`}
          >
            {darkMode ? <FiSun /> : <FiMoon />}
          </button>

          <button
            type="button"
            disabled={!hasData}
            onClick={downloadPDF}
            className="group relative overflow-hidden rounded-2xl px-7 py-4 bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-500 text-white font-semibold shadow-[0_10px_40px_rgba(59,130,246,0.35)] transition-all duration-300 hover:scale-[1.03] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-white/10" />
            <div className="relative z-10 flex items-center gap-3">
              <FiDownload />
              <span>Export Report</span>
            </div>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default Header;
