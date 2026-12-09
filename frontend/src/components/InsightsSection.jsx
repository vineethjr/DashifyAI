import { motion } from "framer-motion";
import {
  FiTrendingUp,
  FiAlertCircle,
  FiActivity,
  FiBarChart2,
} from "react-icons/fi";
import SpotlightCard from "./SpotlightCard";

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
    <SpotlightCard darkMode={darkMode} hoverLift={-2} className="mt-10 p-8">
      <div className="relative z-10 mb-8">
        <h2 className="text-2xl font-semibold tracking-tight">AI Insights</h2>
        <p className={`mt-2 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
          Intelligent observations generated from your uploaded dataset.
        </p>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((insight, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className={`relative overflow-hidden rounded-[24px] border p-6 ${
              darkMode
                ? "border-white/10 bg-black/20"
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
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <span className={`font-mono text-xs ${darkMode ? "text-cyan-400" : "text-cyan-600"}`}>
                    0{index + 1}
                  </span>
                  <span>Observation</span>
                </h3>
              </div>

              <p className={`leading-relaxed ${darkMode ? "text-slate-300" : "text-slate-700"}`}>
                {String(insight)}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </SpotlightCard>
  );
}

export default InsightsSection;
