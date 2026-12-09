import { TypeAnimation } from "react-type-animation";
import SpotlightCard from "./SpotlightCard";

function AIIntro({ darkMode = true }) {
  return (
    <SpotlightCard
      darkMode={darkMode}
      hoverLift={-2}
      className="mb-5 rounded-[30px] px-8 py-6"
    >
      {/* HUD corner brackets */}
      <div
        aria-hidden="true"
        className={`brackets pointer-events-none absolute inset-3 ${
          darkMode ? "text-cyan-400/25" : "text-cyan-600/25"
        }`}
      />

      <div className="relative z-10 flex items-center gap-3 mb-4">
        <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
        <span
          className={`font-mono text-xs tracking-[0.2em] uppercase ${
            darkMode ? "text-cyan-300" : "text-cyan-700 font-medium"
          }`}
        >
          AI Core Online
        </span>
      </div>

      <TypeAnimation
        sequence={[
          "AI Analytics Engine Initialized...",
          1500,
          "Waiting for dataset upload...",
          1500,
          "Generating intelligent business insights...",
          1500,
          "Visualizing data patterns in real time...",
          1500,
        ]}
        wrapper="div"
        speed={50}
        repeat={Infinity}
        className={`relative z-10 text-xl md:text-2xl font-semibold tracking-tight ${
          darkMode ? "text-white" : "text-slate-900"
        }`}
      />
    </SpotlightCard>
  );
}

export default AIIntro;
