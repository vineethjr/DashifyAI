import CountUp from "react-countup";
import { FiTrendingUp, FiBarChart2, FiActivity } from "react-icons/fi";
import SpotlightCard from "./SpotlightCard";

function KPISection({ darkMode = true, numericMetrics }) {
  if (!Array.isArray(numericMetrics) || numericMetrics.length === 0) {
    return null;
  }

  const icons = [<FiTrendingUp />, <FiBarChart2 />, <FiActivity />];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-10">
      {numericMetrics.map((metric, index) => (
        <SpotlightCard
          key={metric.yKey || index}
          darkMode={darkMode}
          hoverLift={-6}
          delay={index * 0.08}
          className="p-7"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

          {/* Orbit rings — rotating on card hover */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            className={`pointer-events-none absolute -top-10 -right-10 size-44 transition-transform duration-[1.2s] group-hover:rotate-45 ${
              darkMode ? "text-cyan-300/10" : "text-cyan-600/10"
            }`}
          >
            {[0, 1, 2].map((k) => (
              <ellipse
                key={k}
                cx="100"
                cy="100"
                rx={42 + k * 18}
                ry={18 + k * 8}
                fill="none"
                stroke="currentColor"
                transform={`rotate(${-20 + k * 14} 100 100)`}
              />
            ))}
            <circle cx="100" cy="100" r="7" fill="currentColor" />
          </svg>

          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] font-medium text-slate-500">
                {metric.yKey}
              </p>

              <h2 className="mt-5 text-5xl font-bold tracking-tight">
                <CountUp
                  end={Number(metric.total || 0)}
                  duration={1.5}
                  separator=","
                />
              </h2>
            </div>

            <div
              className={`w-16 h-16 rounded-3xl border flex items-center justify-center text-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 ${
                darkMode
                  ? "bg-cyan-500/10 border-cyan-400/20 text-cyan-300"
                  : "bg-cyan-50 border-cyan-200 text-cyan-600"
              }`}
            >
              {icons[index % icons.length]}
            </div>
          </div>

          <div className="relative z-10 mt-8 flex items-center justify-between">
            <div>
              <p className="text-slate-500 text-sm">Average</p>
              <h3 className="mt-1 text-xl font-semibold">
                <CountUp
                  end={Number(metric.average || 0)}
                  duration={1.5}
                  decimals={2}
                />
              </h3>
            </div>

            <div>
              <p className="text-slate-500 text-sm">Peak</p>
              <h3 className="mt-1 text-xl font-semibold">
                <CountUp
                  end={Number(metric.max || 0)}
                  duration={1.5}
                  separator=","
                />
              </h3>
            </div>
          </div>

          {/* Animated bottom accent bar on hover */}
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
        </SpotlightCard>
      ))}
    </div>
  );
}

export default KPISection;
