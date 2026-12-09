import { useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import SpotlightCard from "./SpotlightCard";
import { EmptyStateIllustration } from "./MotionPrimitives";

const PAGE_SIZE = 50;

function TableSection({ tableData, handleCellChange }) {
  const [editedKey, setEditedKey] = useState(null);
  const [page, setPage] = useState(0);
  const timerRef = useRef(null);

  const hasData = Array.isArray(tableData) && tableData.length > 0;

  if (!hasData) {
    return (
      <SpotlightCard hoverLift={0} className="p-8 text-center">
        <EmptyStateIllustration className="mx-auto w-20 h-20 text-muted" />
        <p className="mt-3 text-sm font-medium text-fg">No table rows</p>
        <p className="mt-1 text-xs text-muted">
          Upload a dataset or clear your search filter to inspect rows.
        </p>
      </SpotlightCard>
    );
  }

  const columns = Object.keys(tableData[0]).filter((col) => col !== "_rowId");
  const isPaginated = tableData.length > 200;
  const totalPages = isPaginated ? Math.ceil(tableData.length / PAGE_SIZE) : 1;
  const safePage = Math.min(page, totalPages - 1);
  const startIdx = isPaginated ? safePage * PAGE_SIZE : 0;
  const visibleRows = isPaginated
    ? tableData.slice(startIdx, startIdx + PAGE_SIZE)
    : tableData;

  const onEdit = (rowKey, col, value) => {
    handleCellChange(rowKey, col, value);
    const key = `${rowKey}:${col}`;
    setEditedKey(key);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setEditedKey(null), 400);
  };

  return (
    <SpotlightCard hoverLift={0} className="overflow-hidden">
      <div className="relative z-10 px-6 py-4 border-b border-border flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="text-base font-semibold text-fg">
            Dataset editor
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            Click any cell to edit inline — charts and KPIs update immediately
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs tabular-nums text-muted">
            {tableData.length.toLocaleString()} rows
          </span>
          {isPaginated && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                aria-label="Previous page"
                className="flex size-7 items-center justify-center rounded-lg border border-border bg-surface-2 text-fg disabled:opacity-40 cursor-pointer"
              >
                <FiChevronLeft size={14} />
              </button>
              <span className="font-mono text-xs tabular-nums text-muted px-1">
                {safePage + 1}/{totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                aria-label="Next page"
                className="flex size-7 items-center justify-center rounded-lg border border-border bg-surface-2 text-fg disabled:opacity-40 cursor-pointer"
              >
                <FiChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto max-h-[560px]">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-20 bg-surface/95 backdrop-blur-md border-b border-border">
            <tr>
              {columns.map((col, colIdx) => (
                <th
                  key={col}
                  className={`text-left px-4 py-3 text-xs font-semibold text-muted whitespace-nowrap ${
                    colIdx === 0
                      ? "sticky left-0 z-30 bg-surface/95 backdrop-blur-md border-r border-border"
                      : ""
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {visibleRows.map((row, idx) => {
              const absoluteIdx = startIdx + idx;
              const rowKey = row._rowId ?? absoluteIdx;
              return (
                <tr
                  key={rowKey}
                  className="transition-colors hover:bg-surface-2/60"
                >
                  {columns.map((col, colIdx) => {
                    const isFlashing = editedKey === `${rowKey}:${col}`;
                    return (
                      <td
                        key={col}
                        className={`px-3 py-2 min-w-[150px] ${
                          colIdx === 0
                            ? "sticky left-0 z-10 bg-surface border-r border-border"
                            : ""
                        }`}
                      >
                        <input
                          type="text"
                          value={row[col] ?? ""}
                          onChange={(e) => onEdit(rowKey, col, e.target.value)}
                          className={`
                            w-full rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 font-mono text-xs tabular-nums text-fg outline-none transition-colors
                            hover:bg-surface-2 focus:border-accent focus:bg-surface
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
