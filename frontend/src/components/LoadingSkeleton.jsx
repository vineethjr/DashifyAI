function LoadingSkeleton({ darkMode = true }) {
  const card = darkMode
    ? "bg-[#1e293b] border border-white/10"
    : "bg-white border border-slate-200 shadow-[0_8px_30px_rgba(15,23,42,0.06)]";
  const bar = darkMode ? "bg-slate-600" : "bg-slate-200";
  const block = darkMode ? "bg-slate-700" : "bg-slate-100";

  return (
    <div className="space-y-6 mb-10 mt-8">
      <div className={`${card} p-6 rounded-3xl animate-pulse`}>
        <div className={`h-6 w-48 rounded-full ${bar} mb-6`} />
        <div className="grid gap-4 md:grid-cols-3">
          <div className={`h-32 rounded-2xl ${block}`} />
          <div className={`h-32 rounded-2xl ${block}`} />
          <div className={`h-32 rounded-2xl ${block}`} />
        </div>
      </div>

      <div className={`${card} p-6 rounded-3xl animate-pulse`}>
        <div className={`h-6 w-40 rounded-full ${bar} mb-6`} />
        <div className="grid gap-4 md:grid-cols-2">
          <div className={`h-64 rounded-2xl ${block}`} />
          <div className={`h-64 rounded-2xl ${block}`} />
        </div>
      </div>
    </div>
  );
}

export default LoadingSkeleton;
