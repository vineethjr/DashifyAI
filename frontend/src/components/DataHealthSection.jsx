import { motion } from "framer-motion";
import CountUp from "react-countup";
import { FiShield, FiAlertTriangle, FiCheckCircle, FiTrash2, FiTool } from "react-icons/fi";
import SpotlightCard from "./SpotlightCard";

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

  const barGradient =
    health.score >= 85
      ? "from-emerald-400 to-cyan-400"
      : health.score >= 60
      ? "from-amber-400 to-orange-400"
      : "from-rose-500 to-amber-500";

  return (
    <SpotlightCard darkMode={darkMode} hoverLift={-3} className="mt-10 p-8">
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-2xl transition-transform duration-300 group-hover:scale-110 ${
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

        <div className="min-w-[160px] text-right">
          <p className={`text-xs uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
            Health Score
          </p>
          <p className={`text-3xl font-bold ${scoreColor}`}>
            <CountUp end={Number(health.score || 0)} duration={1.0} />/100
          </p>
          <div className={`mt-2 h-2 w-full rounded-full overflow-hidden ${darkMode ? "bg-white/10" : "bg-slate-200"}`}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${health.score}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
              className={`h-full rounded-full bg-gradient-to-r ${barGradient}`}
            />
          </div>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div
          className={`rounded-2xl border p-4 flex items-center justify-between transition-all duration-200 hover:-translate-y-0.5 ${
            darkMode ? "border-white/10 bg-black/15 hover:border-cyan-400/30" : "border-slate-200 bg-slate-50 hover:border-cyan-400/50"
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
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-500 text-xs font-medium hover:bg-cyan-500/25 transition active:scale-95"
            >
              <FiTool /> Auto-Fill
            </button>
          ) : (
            <FiCheckCircle className="text-emerald-500 text-xl" />
          )}
        </div>

        <div
          className={`rounded-2xl border p-4 flex items-center justify-between transition-all duration-200 hover:-translate-y-0.5 ${
            darkMode ? "border-white/10 bg-black/15 hover:border-cyan-400/30" : "border-slate-200 bg-slate-50 hover:border-cyan-400/50"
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
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-500 text-xs font-medium hover:bg-rose-500/25 transition active:scale-95"
            >
              <FiTrash2 /> Deduplicate
            </button>
          ) : (
            <FiCheckCircle className="text-emerald-500 text-xl" />
          )}
        </div>

        <div
          className={`rounded-2xl border p-4 flex items-center justify-between transition-all duration-200 hover:-translate-y-0.5 ${
            darkMode ? "border-white/10 bg-black/15 hover:border-cyan-400/30" : "border-slate-200 bg-slate-50 hover:border-cyan-400/50"
          }`}
        >
          <div>
            <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
              Statistical Outliers
            </p>
            <p className="text-2xl font-semibold mt-1">{health.outlierCount}</p>
          </div>
          {health.outlierCount > 0 ? (
            <FiAlertTriangle className="text-amber-500 text-xl" />
          ) : (
            <FiCheckCircle className="text-emerald-500 text-xl" />
          )}
        </div>
      </div>

      {health.outlierDetails?.length > 0 && (
        <div className={`relative z-10 mt-4 text-xs ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
          Outlier columns:{" "}
          {health.outlierDetails
            .map((d) => `${d.column} (${d.count} outside [${d.bounds[0]}, ${d.bounds[1]}])`)
            .join(" • ")}
        </div>
      )}
    </SpotlightCard>
  );
}

export default DataHealthSection;
