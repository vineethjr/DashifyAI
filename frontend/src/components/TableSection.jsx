import { useRef, useState } from "react";
import SpotlightCard from "./SpotlightCard";

function TableSection({ darkMode = true, tableData, handleCellChange }) {
  const [editedKey, setEditedKey] = useState(null);
  const timerRef = useRef(null);

  const hasData = Array.isArray(tableData) && tableData.length > 0;

  if (!hasData) {
    return (
      <div className="mt-10 rounded-[24px] border border-white/10 bg-black/35 backdrop-blur-xl p-6 text-slate-400">
        No table data available.
      </div>
    );
  }

  const columns = Object.keys(tableData[0]).filter((col) => col !== "_rowId");

  const onEdit = (rowKey, col, value) => {
    handleCellChange(rowKey, col, value);
    const key = `${rowKey}:${col}`;
    setEditedKey(key);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setEditedKey(null), 400);
  };

  return (
    <SpotlightCard
      darkMode={darkMode}
      hoverLift={0}
      className="mt-10 overflow-hidden"
    >
      {/* HEADER */}
      <div className="relative z-10 px-6 md:px-8 py-6 border-b border-white/10 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-semibold">Interactive Dataset Editor</h2>
          <p className="mt-1.5 text-slate-400">
            Edit values in realtime and watch dashboard analytics update instantly.
          </p>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-300/20 bg-amber-500/10 text-amber-200 px-4 py-2">
          <div className="w-2 h-2 rounded-full bg-amber-300" />
          <span className="text-xs font-medium">Live sync enabled</span>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto max-h-[650px]">
        <table className="w-full">
          <thead className="sticky top-0 backdrop-blur-xl z-20 bg-[#0c0a14]/90">
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  className="text-left px-6 py-4 text-sm font-semibold border-b border-white/10 text-slate-300 whitespace-nowrap"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {tableData.map((row, rowIndex) => {
              const rowKey = row._rowId ?? rowIndex;
              return (
                <tr
                  key={rowKey}
                  className={`border-b border-white/[0.04] transition-colors hover:bg-amber-500/[0.06] ${
                    rowIndex % 2 === 0 ? "bg-white/[0.015]" : "bg-transparent"
                  }`}
                >
                  {columns.map((col) => {
                    const isFlashing = editedKey === `${rowKey}:${col}`;
                    return (
                      <td key={col} className="px-4 py-2.5 min-w-[160px]">
                        <input
                          type="text"
                          value={row[col] ?? ""}
                          onChange={(e) => onEdit(rowKey, col, e.target.value)}
                          className={`
                            w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-all duration-200
                            border-transparent bg-white/[0.03] text-slate-200 hover:bg-white/[0.05]
                            focus:border-amber-300/45 focus:bg-amber-500/[0.06]
                            ${isFlashing ? "cell-edited" : ""}
                          `}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SpotlightCard>
  );
}

export default TableSection;
