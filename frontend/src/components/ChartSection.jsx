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
import { motion } from "framer-motion";
import { aggregateChartData, computeTrendline } from "../utils/analytics";

const COLORS = [
  "#3B82F6",
  "#06B6D4",
  "#8B5CF6",
  "#14B8A6",
  "#F59E0B",
  "#EF4444",
];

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

  const activeXKey =
    allColumns.includes(selectedXKey) ? selectedXKey : xKey;

  const hasData = Array.isArray(tableData) && tableData.length > 0;

  if (!hasData) {
    return (
      <div
        className={`mt-10 rounded-[28px] border backdrop-blur-xl p-6 ${
          darkMode
            ? "border-white/10 bg-white/[0.03] text-slate-400"
            : "border-slate-200 bg-white/90 text-slate-600"
        }`}
      >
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

  const selectClass = darkMode
    ? "rounded-2xl border border-white/10 bg-[#0f172a] text-white px-4 py-2.5 text-sm outline-none transition hover:border-cyan-400/30"
    : "rounded-2xl border border-slate-300 bg-white text-slate-900 px-4 py-2.5 text-sm outline-none transition hover:border-cyan-500";

  const axisStroke = darkMode ? "#94A3B8" : "#475569";
  const gridStroke = darkMode ? "#334155" : "#E2E8F0";

  const handlePointClick = (entry) => {
    const val = entry?.[activeXKey] ?? entry?.payload?.[activeXKey];
    if (val !== undefined && val !== null && onCategoryClick) {
      onCategoryClick(activeXKey, String(val));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      data-chart-capture="true"
      data-chart-title={yKey}
      className={`
        relative overflow-hidden rounded-[32px] border backdrop-blur-2xl p-8 mt-10
        ${
          darkMode
            ? "border-white/10 bg-white/[0.03] text-white shadow-[0_10px_50px_rgba(0,0,0,0.25)]"
            : "border-slate-200/80 bg-white/95 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
        }
      `}
    >
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-semibold">Smart Dashboard Chart</h2>
          <p className={`mt-2 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
            {aggregation.toUpperCase()} of {yKey} by {activeXKey} (click a bar/slice to filter)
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
                  ? "border-amber-400/50 bg-amber-500/15 text-amber-400"
                  : darkMode
                  ? "border-white/10 bg-white/[0.04] text-slate-300"
                  : "border-slate-300 bg-slate-100 text-slate-700"
              }`}
            >
              {showTrendline ? "Trendline On" : "Trendline"}
            </button>
          )}
        </div>
      </div>

      {/* CHART */}
      <div
        className={`rounded-[24px] border p-6 h-[460px] ${
          darkMode
            ? "border-white/5 bg-black/10"
            : "border-slate-200 bg-slate-50/70"
        }`}
      >
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey={activeXKey} stroke={axisStroke} />
              <YAxis stroke={axisStroke} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey={yKey}
                fill="#3B82F6"
                radius={[8, 8, 0, 0]}
                className="cursor-pointer"
                onClick={handlePointClick}
              />
            </BarChart>
          ) : chartType === "line" ? (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey={activeXKey} stroke={axisStroke} />
              <YAxis stroke={axisStroke} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey={yKey}
                stroke="#06B6D4"
                strokeWidth={3}
              />
              {showTrendline && (
                <Line
                  type="monotone"
                  dataKey="_trend"
                  name="Forecast Trend"
                  stroke="#F59E0B"
                  strokeDasharray="6 4"
                  strokeWidth={2}
                  dot={false}
                />
              )}
            </LineChart>
          ) : chartType === "area" ? (
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey={activeXKey} stroke={axisStroke} />
              <YAxis stroke={axisStroke} />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey={yKey}
                stroke="#8B5CF6"
                fill="#8B5CF6"
                fillOpacity={0.3}
              />
              {showTrendline && (
                <Line
                  type="monotone"
                  dataKey="_trend"
                  name="Forecast Trend"
                  stroke="#F59E0B"
                  strokeDasharray="6 4"
                  strokeWidth={2}
                  dot={false}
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
                outerRadius={165}
                innerRadius={75}
                paddingAngle={3}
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
              <Tooltip />
              <Legend />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

export default ChartSection;
