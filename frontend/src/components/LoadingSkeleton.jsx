function LoadingSkeleton() {
  return (
    <div
      aria-live="polite"
      aria-label="Loading analytics dashboard"
      className="space-y-6 mt-8 animate-pulse"
    >
      {/* KPI Shimmer Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-border bg-surface p-5 space-y-4"
          >
            <div className="h-3 w-24 rounded bg-surface-2" />
            <div className="h-8 w-36 rounded bg-surface-2" />
            <div className="h-6 w-full rounded bg-surface-2" />
          </div>
        ))}
      </div>

      {/* Chart Shimmer */}
      <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
        <div className="flex justify-between">
          <div className="h-5 w-48 rounded bg-surface-2" />
          <div className="h-8 w-40 rounded-lg bg-surface-2" />
        </div>
        <div className="h-72 w-full rounded-xl bg-surface-2" />
      </div>

      {/* Table Shimmer */}
      <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
        <div className="h-5 w-40 rounded bg-surface-2 mb-4" />
        {[0, 1, 2, 3].map((r) => (
          <div key={r} className="h-10 w-full rounded-lg bg-surface-2" />
        ))}
      </div>
    </div>
  );
}

export default LoadingSkeleton;
