import { useRef } from "react";

function SpotlightCard({
  children,
  className = "",
  hoverLift = -2,
  ...props
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    cardRef.current.style.setProperty("--sx", `${px}%`);
    cardRef.current.style.setProperty("--sy", `${py}%`);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handleMouseMove}
      className={`
        group relative overflow-hidden rounded-2xl border border-border bg-surface text-fg
        shadow-xs transition-[transform,border-color,box-shadow] duration-200
        hover:border-accent/40 hover:shadow-md
        ${hoverLift ? "hover:-translate-y-0.5" : ""}
        before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:opacity-0 hover:before:opacity-100 before:transition-opacity
        before:[background:radial-gradient(320px_circle_at_var(--sx,50%)_var(--sy,50%),color-mix(in_oklab,var(--accent)_10%,transparent),transparent_70%)]
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

export default SpotlightCard;
