import { motion } from "framer-motion";

function TableSection({ darkMode, tableData, handleCellChange }) {
  const hasData = Array.isArray(tableData) && tableData.length > 0;

  if (!hasData) {
    return (
      <div
        className={`mt-10 rounded-[28px] border backdrop-blur-xl p-6 ${
          darkMode
            ? "border-white/10 bg-white/[0.03] text-slate-400"
            : "border-slate-200 bg-white/90 text-slate-600"
        }`}
      >
        No table data available.
      </div>
    );
  }

  const columns = Object.keys(tableData[0]).filter((col) => col !== "_rowId");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`
        mt-10 rounded-[32px] border backdrop-blur-2xl overflow-hidden
        transition-all duration-300
        ${
          darkMode
            ? "border-white/10 hover:border-cyan-400/20 bg-white/[0.03] text-white shadow-[0_10px_50px_rgba(0,0,0,0.25)] hover:shadow-[0_20px_70px_rgba(0,0,0,0.35)]"
            : "border-slate-200/80 hover:border-cyan-500/40 bg-white/95 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)] hover:shadow-[0_16px_40px_rgba(15,23,42,0.09)]"
        }
      `}
    >
      {/* HEADER */}
      <div
        className={`px-8 py-6 border-b flex items-center justify-between gap-4 flex-wrap ${
          darkMode ? "border-white/5" : "border-slate-200"
        }`}
      >
        <div>
          <h2 className="text-2xl font-semibold">Interactive Dataset Editor</h2>
          <p className={`mt-2 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
            Edit values in realtime and watch dashboard analytics update instantly.
          </p>
        </div>

        <div
          className={`flex items-center gap-3 rounded-2xl border px-4 py-2 ${
            darkMode
              ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
              : "border-emerald-300 bg-emerald-50 text-emerald-700"
          }`}
        >
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm font-medium">Live Sync Enabled</span>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto max-h-[650px]">
        <table className="w-full">
          <thead
            className={`sticky top-0 backdrop-blur-xl z-20 ${
              darkMode ? "bg-[#0f172a]/95" : "bg-slate-100/95"
            }`}
          >
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className={`text-left px-6 py-4 text-sm font-semibold border-b whitespace-nowrap ${
                    darkMode
                      ? "text-slate-300 border-white/5"
                      : "text-slate-700 border-slate-200"
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {tableData.map((row, rowIndex) => (
              <tr
                key={row._rowId ?? rowIndex}
                className={`border-b transition ${
                  darkMode
                    ? `border-white/[0.03] hover:bg-cyan-500/[0.05] ${
                        rowIndex % 2 === 0 ? "bg-white/[0.01]" : "bg-transparent"
                      }`
                    : `border-slate-100 hover:bg-cyan-50/70 ${
                        rowIndex % 2 === 0 ? "bg-slate-50/50" : "bg-white"
                      }`
                }`}
              >
                {columns.map((col) => (
                  <td key={col} className="px-4 py-3 min-w-[160px]">
                    <input
                      type="text"
                      value={row[col] ?? ""}
                      onChange={(e) =>
                        handleCellChange(
                          row._rowId ?? rowIndex,
                          col,
                          e.target.value
                        )
                      }
                      className={`
                        w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200
                        focus:border-cyan-400/40 focus:shadow-[0_0_0_4px_rgba(6,182,212,0.08)]
                        ${
                          darkMode
                            ? "border-transparent bg-white/[0.03] text-slate-200 hover:bg-white/[0.05] focus:bg-cyan-500/[0.05]"
                            : "border-slate-200/70 bg-slate-50 text-slate-900 hover:bg-white focus:bg-white"
                        }
                      `}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

export default TableSection;
