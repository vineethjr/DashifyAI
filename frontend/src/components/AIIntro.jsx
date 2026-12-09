import SpotlightCard from "./SpotlightCard";

function AIIntro({ darkMode = true }) {
  return (
    <SpotlightCard
      darkMode={darkMode}
      hoverLift={0}
      className="mb-6 px-6 py-6 md:px-8 md:py-7"
    >
      <div className="relative z-10 flex flex-col gap-2.5 max-w-3xl">
        <span
          className={`font-mono text-xs font-medium uppercase tracking-[0.16em] ${
            darkMode ? "text-sky-400" : "text-sky-600"
          }`}
        >
          Real-Time Spreadsheet Intelligence
        </span>

        <h1
          className={`font-display text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight leading-tight ${
            darkMode ? "text-white" : "text-slate-900"
          }`}
        >
          Turn raw spreadsheets into interactive dashboards and executive insights.
        </h1>

        <p
          className={`text-sm md:text-base leading-relaxed ${
            darkMode ? "text-slate-400" : "text-slate-600"
          }`}
        >
          Upload CSV or Excel files to inspect KPIs, clean anomalies, visualize trends, and query your data in plain English.
        </p>
      </div>
    </SpotlightCard>
  );
}

export default AIIntro;
