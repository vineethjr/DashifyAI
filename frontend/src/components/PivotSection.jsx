import React from "react";
import SpotlightCard from "./SpotlightCard";

function PivotSection({ darkMode = true, pivotData, groupBy, numericKeys }) {
  if (!Array.isArray(pivotData) || pivotData.length === 0) {
    return (
      <SpotlightCard darkMode={darkMode} hoverLift={0} className="mt-10 p-6">
        <span className={darkMode ? "text-slate-400" : "text-slate-600"}>
          Pivot-style analytics are not available for this dataset.
        </span>
      </SpotlightCard>
    );
  }

  return (
    <SpotlightCard darkMode={darkMode} hoverLift={-2} className="mt-10 p-8">
      <h2 className="relative z-10 text-2xl font-semibold mb-6">
        Pivot Summary by {groupBy}
      </h2>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr>
              <th
                className={`border p-3 text-left text-sm font-semibold ${
                  darkMode
                    ? "border-white/10 bg-[#0f172a] text-slate-200"
                    : "border-slate-200 bg-slate-100 text-slate-700"
                }`}
              >
                {groupBy}
              </th>
              <th
                className={`border p-3 text-left text-sm font-semibold ${
                  darkMode
                    ? "border-white/10 bg-[#0f172a] text-slate-200"
                    : "border-slate-200 bg-slate-100 text-slate-700"
                }`}
              >
                Rows
              </th>
              {numericKeys.map((numericKey) => (
                <React.Fragment key={numericKey}>
                  <th
                    className={`border p-3 text-left text-sm font-semibold ${
                      darkMode
                        ? "border-white/10 bg-[#0f172a] text-slate-200"
                        : "border-slate-200 bg-slate-100 text-slate-700"
                    }`}
                  >
                    {numericKey} Total
                  </th>
                  <th
                    className={`border p-3 text-left text-sm font-semibold ${
                      darkMode
                        ? "border-white/10 bg-[#0f172a] text-slate-200"
                        : "border-slate-200 bg-slate-100 text-slate-700"
                    }`}
                  >
                    {numericKey} Avg
                  </th>
                </React.Fragment>
              ))}
            </tr>
          </thead>

          <tbody>
            {pivotData.map((row, index) => (
              <tr
                key={row.group ?? index}
                className={
                  darkMode
                    ? "hover:bg-white/[0.03]"
                    : "hover:bg-slate-50"
                }
              >
                <td
                  className={`border p-3 font-medium ${
                    darkMode ? "border-white/10" : "border-slate-200"
                  }`}
                >
                  {row.group}
                </td>
                <td
                  className={`border p-3 ${
                    darkMode ? "border-white/10" : "border-slate-200"
                  }`}
                >
                  {row.count}
                </td>
                {numericKeys.map((numericKey) => (
                  <React.Fragment key={`${row.group}-${numericKey}`}>
                    <td
                      className={`border p-3 ${
                        darkMode ? "border-white/10" : "border-slate-200"
                      }`}
                    >
                      {Number(row.totals?.[numericKey] ?? 0).toLocaleString()}
                    </td>
                    <td
                      className={`border p-3 ${
                        darkMode ? "border-white/10" : "border-slate-200"
                      }`}
                    >
                      {row.averages?.[numericKey] ?? 0}
                    </td>
                  </React.Fragment>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SpotlightCard>
  );
}

export default PivotSection;
