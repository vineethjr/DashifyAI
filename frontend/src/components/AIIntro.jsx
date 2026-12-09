import SpotlightCard from "./SpotlightCard";

function AIIntro({ darkMode = true }) {
  return (
    <SpotlightCard darkMode={darkMode} hoverLift={0} className="mb-6 px-6 py-6 md:px-8">
      <div className="relative z-10 flex flex-col gap-2 max-w-3xl">
        <p className="font-display italic text-base text-amber-300/90">
          Projector ready
        </p>
        <p className="font-display text-2xl md:text-3xl font-light tracking-tight text-amber-50 leading-snug">
          Drop in a spreadsheet and watch your numbers, charts, pivots, and answers unfold in sequence.
        </p>
      </div>
    </SpotlightCard>
  );
}

export default AIIntro;
