import {
  FiTrendingUp,
  FiAlertCircle,
  FiActivity,
  FiBarChart2,
} from "react-icons/fi";
import SpotlightCard from "./SpotlightCard";
import { EmptyStateIllustration } from "./MotionPrimitives";

function InsightsSection({ insights }) {
  const hasInsights = Array.isArray(insights) && insights.length > 0;

  if (!hasInsights) {
    return (
      <SpotlightCard hoverLift={0} className="p-8 text-center">
        <EmptyStateIllustration className="mx-auto w-20 h-20 text-muted" />
        <p className="mt-3 text-sm font-medium text-fg">
          No automated insights yet
        </p>
        <p className="mt-1 text-xs text-muted">
          Load a dataset with numeric and categorical columns to generate observations.
        </p>
      </SpotlightCard>
    );
  }

  const icons = [FiTrendingUp, FiActivity, FiBarChart2, FiAlertCircle];

  return (
    <SpotlightCard hoverLift={0} className="p-6">
      <div className="relative z-10 mb-5">
        <h3 className="text-base font-semibold text-fg">AI insights</h3>
        <p className="mt-0.5 text-xs text-muted">
          Key observations extracted from your active dataset
        </p>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight, index) => {
          const Icon = icons[index % icons.length];
          return (
            <div
              key={index}
              className="rounded-xl border border-border bg-surface-2/60 p-4 transition-colors hover:border-accent/40"
            >
              <div className="flex items-center gap-3 mb-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-accent">
                  <Icon size={15} />
                </div>
                <span className="font-mono text-xs font-medium text-muted">
                  Observation 0{index + 1}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-fg">
                {String(insight)}
              </p>
            </div>
          );
        })}
      </div>
    </SpotlightCard>
  );
}

export default InsightsSection;
