import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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

const COLORS = [
  "#f08a4b",
  "#ffb26b",
  "#e05a6d",
  "#d77aa8",
  "#f2c879",
  "#b84f8a",
];

function FilmTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-amber-300/40 bg-[#0c0a14]/95 backdrop-blur-xl px-3.5 py-2.5 shadow-2xl">
      {label !== undefined && (
        <p className="font-mono text-[11px] text-slate-400 mb-1">{label}</p>
      )}
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-sm">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color || "#ffb26b" }}
          />
          <span className="text-slate-300">{entry.name}:</span>
          <span className="font-display text-base text-amber-100">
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
  darkMode = true,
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

  const activeXKey = allColumns.includes(selectedXKey) ? selectedXKey : xKey;

  const hasData = Array.isArray(tableData) && tableData.length > 0;

  if (!hasData) {
    return (
      <div className="mt-10 rounded-[24px] border border-white/10 bg-black/35 backdrop-blur-xl p-6 text-slate-400">
        No chart data available.
      </div>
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
    "rounded-2xl border border-white/10 bg-[#140e1c] text-[#f6e9dc] px-4 py-2.5 text-sm outline-none transition hover:border-amber-300/35";

  const axisStroke = "#bfae9f";
  const gridStroke = "rgba(255, 255, 255, 0.08)";

  const handlePointClick = (entry) => {
    const val = entry?.[activeXKey] ?? entry?.payload?.[activeXKey];
    if (val !== undefined && val !== null && onCategoryClick) {
      onCategoryClick(activeXKey, String(val));
    }
  };

  return (
    <SpotlightCard
      darkMode={darkMode}
      hoverLift={0}
      data-chart-capture="true"
      data-chart-title={yKey}
      className="p-6 md:p-8 mt-10"
    >
      {/* HEADER */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h3 className="font-display text-2xl font-light text-amber-50">
            {yKey} by {activeXKey}
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            {aggregation.toUpperCase()} · click a bar or slice to filter
          </p>
        </div>

        {/* CONTROLS */}
        <div className="flex flex-wrap items-center gap-3">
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
            <option value="bar">Bar Chart</option>
            <option value="line">Line Chart</option>
            <option value="area">Area Chart</option>
            <option value="pie">Pie Chart</option>
          </select>

          {(chartType === "line" || chartType === "area") && (
            <button
              type="button"
              onClick={() => setShowTrendline((v) => !v)}
              className={`rounded-2xl border px-4 py-2.5 text-sm font-medium transition ${
                showTrendline
                  ? "border-amber-300/50 bg-amber-500/15 text-amber-200"
                  : "border-white/10 bg-white/[0.04] text-slate-300"
              }`}
            >
              {showTrendline ? "Trendline On" : "Trendline"}
            </button>
          )}
        </div>
      </div>

      {/* CHART */}
      <div className="rounded-[20px] border border-white/10 bg-black/25 p-4 md:p-6 h-[440px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={chartType}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="h-full w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "bar" ? (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey={activeXKey} stroke={axisStroke} />
                  <YAxis stroke={axisStroke} />
                  <Tooltip content={<FilmTooltip />} />
                  <Legend />
                  <Bar
                    dataKey={yKey}
                    fill="#f08a4b"
                    radius={[8, 8, 0, 0]}
                    isAnimationActive
                    animationDuration={900}
                    animationEasing="ease-out"
                    className="cursor-pointer"
                    onClick={handlePointClick}
                  />
                </BarChart>
              ) : chartType === "line" ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey={activeXKey} stroke={axisStroke} />
                  <YAxis stroke={axisStroke} />
                  <Tooltip content={<FilmTooltip />} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey={yKey}
                    stroke="#ffb26b"
                    strokeWidth={3}
                    isAnimationActive
                    animationDuration={900}
                    animationEasing="ease-out"
                  />
                  {showTrendline && (
                    <Line
                      type="monotone"
                      dataKey="_trend"
                      name="Forecast Trend"
                      stroke="#f2c879"
                      strokeDasharray="6 4"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive
                      animationDuration={900}
                    />
                  )}
                </LineChart>
              ) : chartType === "area" ? (
                <ComposedChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey={activeXKey} stroke={axisStroke} />
                  <YAxis stroke={axisStroke} />
                  <Tooltip content={<FilmTooltip />} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey={yKey}
                    stroke="#e05a6d"
                    fill="#e05a6d"
                    fillOpacity={0.28}
                    isAnimationActive
                    animationDuration={900}
                    animationEasing="ease-out"
                  />
                  {showTrendline && (
                    <Line
                      type="monotone"
                      dataKey="_trend"
                      name="Forecast Trend"
                      stroke="#f2c879"
                      strokeDasharray="6 4"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive
                      animationDuration={900}
                    />
                  )}
                </ComposedChart>
              ) : (
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey={yKey}
                    nameKey={activeXKey}
                    cx="50%"
                    cy="50%"
                    outerRadius={160}
                    innerRadius={72}
                    paddingAngle={3}
                    isAnimationActive
                    animationDuration={900}
                    animationEasing="ease-out"
                    className="cursor-pointer"
                    onClick={handlePointClick}
                  >
                    {chartData.map((_, index) => (
                      <Cell
                        key={index}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<FilmTooltip />} />
                  <Legend />
                </PieChart>
              )}
            </ResponsiveContainer>
          </motion.div>
        </AnimatePresence>
      </div>
    </SpotlightCard>
  );
}

export default ChartSection;
