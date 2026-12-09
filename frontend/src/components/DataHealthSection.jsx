import { motion } from "framer-motion";
import { FiShield, FiAlertTriangle, FiCheckCircle, FiTrash2, FiTool } from "react-icons/fi";

function DataHealthSection({
  darkMode = true,
  health,
  onFillMissing,
  onRemoveDuplicates,
}) {
  if (!health) return null;

  const scoreColor =
    health.score >= 85
      ? darkMode ? "text-emerald-400" : "text-emerald-600"
      : health.score >= 60
      ? darkMode ? "text-amber-400" : "text-amber-600"
      : darkMode ? "text-rose-400" : "text-rose-600";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mt-10 rounded-[32px] border backdrop-blur-2xl p-8 ${
        darkMode
          ? "border-white/10 bg-white/[0.03] text-white shadow-[0_10px_50px_rgba(0,0,0,0.25)]"
          : "border-slate-200/80 bg-white/95 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-2xl ${
              darkMode
                ? "bg-cyan-500/10 border-cyan-400/20 text-cyan-300"
                : "bg-cyan-50 border-cyan-200 text-cyan-600"
            }`}
          >
            <FiShield />
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Data Health & Anomaly Check</h2>
            <p className={darkMode ? "text-slate-400" : "text-slate-600"}>
              Automated quality scan across {health.totalCells} cells
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className={`text-xs uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
              Health Score
            </p>
            <p className={`text-3xl font-bold ${scoreColor}`}>
              {health.score}/100
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div
          className={`rounded-2xl border p-4 flex items-center justify-between ${
            darkMode ? "border-white/10 bg-black/15" : "border-slate-200 bg-slate-50"
          }`}
        >
          <div>
            <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
              Missing Values
            </p>
            <p className="text-2xl font-semibold mt-1">{health.missingCells}</p>
          </div>
          {health.missingCells > 0 ? (
            <button
              type="button"
              onClick={onFillMissing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-400 text-xs font-medium hover:bg-cyan-500/25 transition"
            >
              <FiTool /> Auto-Fill
            </button>
          ) : (
            <FiCheckCircle className="text-emerald-400 text-xl" />
          )}
        </div>

        <div
          className={`rounded-2xl border p-4 flex items-center justify-between ${
            darkMode ? "border-white/10 bg-black/15" : "border-slate-200 bg-slate-50"
          }`}
        >
          <div>
            <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
              Duplicate Rows
            </p>
            <p className="text-2xl font-semibold mt-1">{health.duplicateRows}</p>
          </div>
          {health.duplicateRows > 0 ? (
            <button
              type="button"
              onClick={onRemoveDuplicates}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-400 text-xs font-medium hover:bg-rose-500/25 transition"
            >
              <FiTrash2 /> Deduplicate
            </button>
          ) : (
            <FiCheckCircle className="text-emerald-400 text-xl" />
          )}
        </div>

        <div
          className={`rounded-2xl border p-4 flex items-center justify-between ${
            darkMode ? "border-white/10 bg-black/15" : "border-slate-200 bg-slate-50"
          }`}
        >
          <div>
            <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
              Statistical Outliers
            </p>
            <p className="text-2xl font-semibold mt-1">{health.outlierCount}</p>
          </div>
          {health.outlierCount > 0 ? (
            <FiAlertTriangle className="text-amber-400 text-xl" />
          ) : (
            <FiCheckCircle className="text-emerald-400 text-xl" />
          )}
        </div>
      </div>

      {health.outlierDetails?.length > 0 && (
        <div className={`mt-4 text-xs ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
          Outlier columns:{" "}
          {health.outlierDetails
            .map((d) => `${d.column} (${d.count} outside [${d.bounds[0]}, ${d.bounds[1]}])`)
            .join(" • ")}
        </div>
      )}
    </motion.div>
  );
}

export default DataHealthSection;
