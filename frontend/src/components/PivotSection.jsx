import React from "react";
import SpotlightCard from "./SpotlightCard";
import { EmptyStateIllustration } from "./MotionPrimitives";

function PivotSection({ pivotData, groupBy, numericKeys }) {
  if (!Array.isArray(pivotData) || pivotData.length === 0) {
    return (
      <SpotlightCard hoverLift={0} className="p-8 text-center">
        <EmptyStateIllustration className="mx-auto w-20 h-20 text-muted" />
        <p className="mt-3 text-sm font-medium text-fg">
          No pivot summary available
        </p>
        <p className="mt-1 text-xs text-muted">
          Pivot analytics require at least one categorical and one numeric column.
        </p>
      </SpotlightCard>
    );
  }

  return (
    <SpotlightCard hoverLift={0} className="p-6">
      <div className="relative z-10 mb-5">
        <h3 className="text-base font-semibold text-fg">
          Pivot summary by {groupBy}
        </h3>
        <p className="mt-0.5 text-xs text-muted">
          Aggregated totals and averages grouped by {groupBy}
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="bg-surface-2 border-b border-border">
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted">
                {groupBy}
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted">
                Rows
              </th>
              {numericKeys.map((numericKey) => (
                <React.Fragment key={numericKey}>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted">
                    {numericKey} Total
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted">
                    {numericKey} Avg
                  </th>
                </React.Fragment>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {pivotData.map((row, index) => (
              <tr
                key={row.group ?? index}
                className="transition-colors hover:bg-surface-2/60"
              >
                <td className="px-4 py-3 font-medium text-fg">
                  {row.group}
                </td>
                <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted">
                  {row.count}
                </td>
                {numericKeys.map((numericKey) => (
                  <React.Fragment key={`${row.group}-${numericKey}`}>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-fg">
                      {Number(row.totals?.[numericKey] ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted">
                      {Number(row.averages?.[numericKey] ?? 0).toFixed(2)}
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
