import { motion } from "framer-motion";
import { useScrollSpy } from "./MotionPrimitives";

const TABS = [
  { id: "dash-overview", label: "Overview" },
  { id: "dash-charts", label: "Charts" },
  { id: "dash-insights", label: "Insights" },
  { id: "dash-ask", label: "Ask" },
  { id: "dash-data", label: "Data" },
];

export default function SectionTabs() {
  const ids = TABS.map((t) => t.id);
  const active = useScrollSpy(ids);

  return (
    <div className="export-hide sticky top-16 z-30 -mx-4 px-4 sm:mx-0 sm:px-0 mb-8 border-b border-border bg-bg/85 backdrop-blur-md">
      <nav
        aria-label="Dashboard sections"
        className="flex items-center gap-1 overflow-x-auto no-scrollbar"
      >
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          return (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              className={`relative whitespace-nowrap px-3.5 py-3 text-sm font-medium transition-colors ${
                isActive ? "text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId="dashboard-tab-underline"
                  className="absolute inset-x-2 -bottom-px h-0.5 bg-accent"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </a>
          );
        })}
      </nav>
    </div>
  );
}
