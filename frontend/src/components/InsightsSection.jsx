import { motion } from "framer-motion";
import {
  FiTrendingUp,
  FiAlertCircle,
  FiActivity,
  FiBarChart2,
} from "react-icons/fi";

function InsightsSection({ darkMode = true, insights }) {
  const hasInsights = Array.isArray(insights) && insights.length > 0;

  if (!hasInsights) {
    return (
      <div
        className={`mt-10 rounded-[28px] border backdrop-blur-xl p-6 ${
          darkMode
            ? "border-white/10 bg-white/[0.03] text-slate-400"
            : "border-slate-200 bg-white/90 text-slate-600"
        }`}
      >
        No AI insights available.
      </div>
    );
  }

  const icons = [
    <FiTrendingUp />,
    <FiActivity />,
    <FiBarChart2 />,
    <FiAlertCircle />,
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`
        mt-10 rounded-[32px] border backdrop-blur-2xl p-8
        transition-all duration-300
        ${
          darkMode
            ? "border-white/10 hover:border-cyan-400/20 bg-white/[0.03] text-white shadow-[0_10px_50px_rgba(0,0,0,0.25)] hover:shadow-[0_20px_70px_rgba(0,0,0,0.35)]"
            : "border-slate-200/80 hover:border-cyan-500/40 bg-white/95 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)] hover:shadow-[0_16px_40px_rgba(15,23,42,0.09)]"
        }
      `}
    >
      <div className="mb-8">
        <h2 className="text-2xl font-semibold tracking-tight">AI Insights</h2>
        <p className={`mt-2 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
          Intelligent observations generated from your uploaded dataset.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((insight, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            whileHover={{ y: -5 }}
            className={`relative overflow-hidden rounded-[24px] border p-6 ${
              darkMode
                ? "border-white/10 bg-black/10"
                : "border-slate-200 bg-slate-50/80"
            }`}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-5">
                <div
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-xl ${
                    darkMode
                      ? "bg-cyan-500/10 border-cyan-400/20 text-cyan-300"
                      : "bg-cyan-50 border-cyan-200 text-cyan-600"
                  }`}
                >
                  {icons[index % icons.length]}
                </div>
                <h3 className="text-lg font-medium">Insight {index + 1}</h3>
              </div>

              <p className={`leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-700"}`}>
                {String(insight)}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export default InsightsSection;
