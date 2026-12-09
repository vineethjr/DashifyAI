import { useState } from "react";
import {
  FiDownload,
  FiPlus,
  FiGrid,
  FiFileText,
  FiCheck,
  FiX,
} from "react-icons/fi";
import SpotlightCard from "./SpotlightCard";

function Header({
  darkMode,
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
    ? "border-white/10 bg-white/[0.04] text-slate-200 hover:border-white/20 hover:bg-white/[0.08] hover:text-white hover:-translate-y-0.5 active:scale-95"
    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 hover:-translate-y-0.5 active:scale-95";

  return (
    <SpotlightCard darkMode={darkMode} hoverLift={0} className="px-6 py-4">
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* LEFT */}
        <div className="flex items-center gap-3">
          <div
            className={`h-2 w-2 rounded-full ${
              hasData ? "bg-emerald-400" : "bg-slate-500"
            }`}
          />
          <div>
            <p
              className={`font-display text-sm font-semibold tracking-tight ${
                darkMode ? "text-slate-100" : "text-slate-900"
              }`}
            >
              Workspace Controls
            </p>
            <p
              className={`text-xs ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {hasData
                ? "Live analytics active — edits update all charts"
                : "Load a dataset to unlock row, column, and export actions"}
            </p>
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!hasData}
            onClick={handleAddRow}
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${actionBtn}`}
          >
            <FiPlus size={15} />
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
                className={`rounded-xl border px-3 py-2 text-sm outline-none w-36 ${
                  darkMode
                    ? "border-sky-400/40 bg-[#090d16] text-white placeholder:text-slate-500"
                    : "border-sky-500 bg-white text-slate-900 placeholder:text-slate-400"
                }`}
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-sky-500 text-white hover:bg-sky-600 transition active:scale-95"
                title="Confirm column"
              >
                <FiCheck size={15} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingCol(false);
                  setColName("");
                }}
                className={`p-2 rounded-xl border transition ${actionBtn}`}
                title="Cancel"
              >
                <FiX size={15} />
              </button>
            </form>
          ) : (
            <button
              type="button"
              disabled={!hasData}
              onClick={() => setAddingCol(true)}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${actionBtn}`}
            >
              <FiGrid size={15} />
              <span>Add Column</span>
            </button>
          )}

          <button
            type="button"
            disabled={!hasData}
            onClick={exportEditedExcel}
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 ${actionBtn}`}
          >
            <FiFileText size={15} />
            <span>Export Excel</span>
          </button>

          <button
            type="button"
            disabled={!hasData}
            onClick={downloadPDF}
            className="flex items-center gap-2 rounded-xl px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <FiDownload size={15} />
            <span>Export PDF</span>
          </button>
        </div>
      </div>
    </SpotlightCard>
  );
}

export default Header;
