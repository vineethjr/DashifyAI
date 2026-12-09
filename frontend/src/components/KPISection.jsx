import CountUp from "react-countup";
import { FiTrendingUp, FiBarChart2, FiActivity } from "react-icons/fi";
import SpotlightCard from "./SpotlightCard";
import { Sparkline } from "./MotionPrimitives";

function KPISection({ tableData = [], numericMetrics }) {
  if (!Array.isArray(numericMetrics) || numericMetrics.length === 0) {
    return null;
  }

  const icons = [FiTrendingUp, FiBarChart2, FiActivity];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {numericMetrics.map((metric, index) => {
        const Icon = icons[index % icons.length];
        const series = (tableData || [])
          .slice(0, 12)
          .map((r) => Number(String(r[metric.yKey] ?? "0").replace(/[^0-9.-]/g, "")))
          .filter((n) => !Number.isNaN(n));
        const sparkValues = series.length >= 2 ? series : [10, 16, 14, 22, 28];

        return (
          <SpotlightCard
            key={metric.yKey || index}
            hoverLift={-2}
            className="p-5 flex flex-col justify-between gap-4"
          >
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-medium text-muted">
                  {metric.yKey}
                </p>
                <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-fg">
                  <CountUp
                    end={Number(metric.total || 0)}
                    duration={1.1}
                    separator=","
                    enableScrollSpy
                    scrollSpyOnce
                  />
                </p>
              </div>

              <div className="flex size-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-accent">
                <Icon size={16} />
              </div>
            </div>

            <div className="relative z-10 flex items-end justify-between gap-4 pt-2 border-t border-border">
              <div className="flex gap-5">
                <div>
                  <p className="text-[11px] text-muted">Average</p>
                  <p className="font-mono text-sm font-medium tabular-nums text-fg">
                    <CountUp
                      end={Number(metric.average || 0)}
                      duration={1.1}
                      decimals={2}
                      enableScrollSpy
                      scrollSpyOnce
                    />
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-muted">Peak</p>
                  <p className="font-mono text-sm font-medium tabular-nums text-fg">
                    <CountUp
                      end={Number(metric.max || 0)}
                      duration={1.1}
                      separator=","
                      enableScrollSpy
                      scrollSpyOnce
                    />
                  </p>
                </div>
              </div>

              <Sparkline values={sparkValues} w={84} h={28} />
            </div>
          </SpotlightCard>
        );
      })}
    </div>
  );
}

export default KPISection;
