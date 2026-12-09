import { useState } from "react";
import { FiShield, FiCheckCircle, FiTrash2, FiTool, FiCheck } from "react-icons/fi";
import SpotlightCard from "./SpotlightCard";
import { Gauge } from "./MotionPrimitives";

function DataHealthSection({
  health,
  onFillMissing,
  onRemoveDuplicates,
}) {
  const [filledCheck, setFilledCheck] = useState(false);
  const [dedupedCheck, setDedupedCheck] = useState(false);

  if (!health) return null;

  const handleFill = () => {
    onFillMissing?.();
    setFilledCheck(true);
    setTimeout(() => setFilledCheck(false), 1800);
  };

  const handleDedup = () => {
    onRemoveDuplicates?.();
    setDedupedCheck(true);
    setTimeout(() => setDedupedCheck(false), 1800);
  };

  return (
    <SpotlightCard hoverLift={0} className="p-6">
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-4 flex-1">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-accent">
              <FiShield size={16} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-fg">
                Data health &amp; hygiene
              </h3>
              <p className="text-xs text-muted">
                Quality scan across {health.totalCells.toLocaleString()} cells
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-surface-2/60 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted">Missing values</p>
                <p className="font-mono text-lg font-semibold tabular-nums text-fg">
                  {health.missingCells}
                </p>
              </div>
              {filledCheck ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                  <FiCheck /> Fixed
                </span>
              ) : health.missingCells > 0 ? (
                <button
                  type="button"
                  onClick={handleFill}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 transition cursor-pointer"
                >
                  <FiTool size={12} /> Auto-fill
                </button>
              ) : (
                <FiCheckCircle className="text-success" size={18} />
              )}
            </div>

            <div className="rounded-xl border border-border bg-surface-2/60 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted">Duplicate rows</p>
                <p className="font-mono text-lg font-semibold tabular-nums text-fg">
                  {health.duplicateRows}
                </p>
              </div>
              {dedupedCheck ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                  <FiCheck /> Cleaned
                </span>
              ) : health.duplicateRows > 0 ? (
                <button
                  type="button"
                  onClick={handleDedup}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-danger/30 bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20 transition cursor-pointer"
                >
                  <FiTrash2 size={12} /> Deduplicate
                </button>
              ) : (
                <FiCheckCircle className="text-success" size={18} />
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center shrink-0">
          <Gauge value={health.score} />
          <span className="mt-1 text-[11px] font-medium text-muted">
            Health score
          </span>
        </div>
      </div>
    </SpotlightCard>
  );
}

export default DataHealthSection;
