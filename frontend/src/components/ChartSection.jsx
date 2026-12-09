import { useState } from "react";
import {
  BarChart,
  Bar,
  ComposedChart,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Area,
} from "recharts";
import { aggregateChartData, computeTrendline } from "../utils/analytics";
import SpotlightCard from "./SpotlightCard";
import { EmptyStateIllustration } from "./MotionPrimitives";

const SERIES_COLORS = [
  "var(--accent)",
  "color-mix(in oklab, var(--accent) 75%, #06b6d4)",
  "color-mix(in oklab, var(--accent) 65%, #10b981)",
  "color-mix(in oklab, var(--accent) 55%, #f59e0b)",
  "color-mix(in oklab, var(--accent) 60%, #ec4899)",
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-surface/95 backdrop-blur-md px-3.5 py-2.5 shadow-lg">
      {label !== undefined && (
        <p className="font-mono text-[11px] text-muted mb-1">{label}</p>
      )}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-xs">
          <span
            className="size-2 rounded-full shrink-0"
            style={{ backgroundColor: entry.color || "var(--accent)" }}
          />
          <span className="text-muted">{entry.name}:</span>
          <span className="font-mono font-semibold tabular-nums text-fg">
            {typeof entry.value === "number"
              ? entry.value.toLocaleString()
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function ChartSection({
  tableData,
  chartType,
  xKey,
  yKey,
  allColumns = [],
  handleChartTypeChange,
  onCategoryClick,
}) {
  const [selectedXKey, setSelectedXKey] = useState(xKey);
  const [aggregation, setAggregation] = useState("sum");
  const [showTrendline, setShowTrendline] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const activeXKey = allColumns.includes(selectedXKey) ? selectedXKey : xKey;
  const hasData = Array.isArray(tableData) && tableData.length > 0;

  if (!hasData) {
    return (
      <SpotlightCard hoverLift={0} className="p-8 text-center">
        <EmptyStateIllustration className="mx-auto w-20 h-20 text-muted" />
        <p className="mt-3 text-sm font-medium text-fg">No chart data available</p>
        <p className="mt-1 text-xs text-muted">
          Adjust your search or active filter to view chart metrics.
        </p>
      </SpotlightCard>
    );
  }

  const aggregated = aggregateChartData(
    tableData,
    activeXKey,
    yKey,
    aggregation
  );
  const chartData =
    showTrendline && (chartType === "line" || chartType === "area")
      ? computeTrendline(aggregated, yKey)
      : aggregated;

  const selectClass =
    "rounded-lg border border-border bg-surface-2 text-fg px-3 py-1.5 text-xs font-medium outline-none transition hover:border-accent/40 cursor-pointer";

  const handlePointClick = (entry) => {
    const val = entry?.[activeXKey] ?? entry?.payload?.[activeXKey];
    if (val !== undefined && val !== null && onCategoryClick) {
      onCategoryClick(activeXKey, String(val));
    }
  };

  return (
    <SpotlightCard
      hoverLift={0}
      data-chart-capture="true"
      data-chart-title={yKey}
      className="p-6"
    >
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base font-semibold text-fg">
            {yKey} by {activeXKey}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            {aggregation.toUpperCase()} · Click any bar or slice to cross-filter
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allColumns.length > 0 && (
            <select
              aria-label="X-Axis column"
              value={activeXKey}
              onChange={(e) => setSelectedXKey(e.target.value)}
              className={selectClass}
            >
              {allColumns.map((col) => (
                <option key={col} value={col}>
                  X: {col}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Aggregation"
            value={aggregation}
            onChange={(e) => setAggregation(e.target.value)}
            className={selectClass}
          >
            <option value="sum">Sum</option>
            <option value="avg">Average</option>
            <option value="count">Count</option>
            <option value="max">Max</option>
            <option value="min">Min</option>
          </select>

          <select
            aria-label="Chart type"
            value={chartType}
            onChange={(e) => handleChartTypeChange(yKey, e.target.value)}
            className={selectClass}
          >
            <option value="bar">Bar</option>
            <option value="line">Line</option>
            <option value="area">Area</option>
            <option value="pie">Pie</option>
          </select>

          {(chartType === "line" || chartType === "area") && (
            <button
              type="button"
              onClick={() => setShowTrendline((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                showTrendline
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-border bg-surface-2 text-muted hover:text-fg"
              }`}
            >
              {showTrendline ? "Trendline On" : "Trendline"}
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-bg/40 p-4 h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart
              data={chartData}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey={activeXKey} stroke="var(--muted)" fontSize={12} />
              <YAxis stroke="var(--muted)" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar
                dataKey={yKey}
                radius={[6, 6, 0, 0]}
                isAnimationActive
                animationDuration={800}
                animationEasing="ease-out"
                className="cursor-pointer"
                onClick={handlePointClick}
                onMouseEnter={(_, idx) => setHoveredIdx(idx)}
              >
                {chartData.map((_, idx) => (
                  <Cell
                    key={idx}
                    fill="var(--accent)"
                    fillOpacity={
                      hoveredIdx === null || hoveredIdx === idx ? 0.92 : 0.45
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          ) : chartType === "line" ? (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey={activeXKey} stroke="var(--muted)" fontSize={12} />
              <YAxis stroke="var(--muted)" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey={yKey}
                stroke="var(--accent)"
                strokeWidth={2.5}
                isAnimationActive
                animationDuration={800}
                animationEasing="ease-out"
              />
              {showTrendline && (
                <Line
                  type="monotone"
                  dataKey="_trend"
                  name="Forecast Trend"
                  stroke="var(--warn)"
                  strokeDasharray="6 4"
                  strokeWidth={2}
                  dot={false}
                />
              )}
            </LineChart>
          ) : chartType === "area" ? (
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey={activeXKey} stroke="var(--muted)" fontSize={12} />
              <YAxis stroke="var(--muted)" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area
                type="monotone"
                dataKey={yKey}
                stroke="var(--accent)"
                fill="var(--accent)"
                fillOpacity={0.18}
                isAnimationActive
                animationDuration={800}
                animationEasing="ease-out"
              />
              {showTrendline && (
                <Line
                  type="monotone"
                  dataKey="_trend"
                  name="Forecast Trend"
                  stroke="var(--warn)"
                  strokeDasharray="6 4"
                  strokeWidth={2}
                  dot={false}
                />
              )}
            </ComposedChart>
          ) : (
            <PieChart onMouseLeave={() => setHoveredIdx(null)}>
              <Pie
                data={chartData}
                dataKey={yKey}
                nameKey={activeXKey}
                cx="50%"
                cy="50%"
                outerRadius={140}
                innerRadius={64}
                paddingAngle={3}
                isAnimationActive
                animationDuration={800}
                animationEasing="ease-out"
                className="cursor-pointer"
                onClick={handlePointClick}
                onMouseEnter={(_, idx) => setHoveredIdx(idx)}
              >
                {chartData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={SERIES_COLORS[index % SERIES_COLORS.length]}
                    fillOpacity={
                      hoveredIdx === null || hoveredIdx === index ? 1 : 0.45
                    }
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </SpotlightCard>
  );
}

export default ChartSection;
