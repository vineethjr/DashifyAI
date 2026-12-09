import { useRef, useState } from "react";
import { motion } from "framer-motion";

function SpotlightCard({
  children,
  darkMode = true,
  className = "",
  hoverLift = -2,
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
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hoverLift ? { y: hoverLift } : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`
        group relative overflow-hidden rounded-2xl border backdrop-blur-xl
        transition-[border-color,box-shadow,background-color] duration-200
        ${
          darkMode
            ? "border-white/[0.08] bg-[#0f1623]/80 text-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.2)] hover:border-white/[0.16] hover:shadow-[0_10px_32px_rgba(0,0,0,0.28)]"
            : "border-slate-200/90 bg-white text-slate-900 shadow-[0_2px_16px_rgba(15,23,42,0.05)] hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
        }
        ${className}
      `}
      {...props}
    >
      {/* Subtle cursor-tracking surface highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: darkMode
            ? `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, rgba(56,189,248,0.06), transparent 60%)`
            : `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, rgba(14,165,233,0.05), transparent 60%)`,
        }}
      />

      {children}
    </motion.div>
  );
}

export default SpotlightCard;
