import { useRef, useState } from "react";

function SpotlightCard({
  children,
  darkMode = true,
  className = "",
  hoverLift = 0,
  delay = 0,
  ...props
}) {
  const cardRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`
        group relative overflow-hidden rounded-[24px] border backdrop-blur-xl
        transition-[border-color,box-shadow,transform] duration-300
        ${hoverLift ? "hover:-translate-y-0.5" : ""}
        ${
          darkMode
            ? "border-white/10 bg-black/35 text-[#f6e9dc] shadow-[0_12px_40px_rgba(0,0,0,0.35)] hover:border-amber-300/25"
            : "border-slate-200/80 bg-white/95 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
        }
        ${className}
      `}
      {...props}
    >
      {/* Subtle warm amber surface spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(460px circle at ${pos.x}px ${pos.y}px, rgba(255,178,107,0.08), transparent 60%)`,
        }}
      />

      {children}
    </div>
  );
}

export default SpotlightCard;
