import { useRef, useState } from "react";
import { motion } from "framer-motion";

function SpotlightCard({
  children,
  darkMode = true,
  className = "",
  hoverLift = -4,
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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      whileHover={hoverLift ? { y: hoverLift } : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`
        group relative overflow-hidden rounded-[32px] border backdrop-blur-2xl
        transition-[border-color,box-shadow,background-color] duration-300
        ${
          darkMode
            ? "border-white/10 bg-white/[0.03] text-white shadow-[0_10px_50px_rgba(0,0,0,0.25)] hover:border-cyan-400/30 hover:shadow-[0_20px_70px_rgba(6,182,212,0.12)]"
            : "border-slate-200/80 bg-white/95 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)] hover:border-cyan-500/40 hover:shadow-[0_18px_45px_rgba(14,165,233,0.12)]"
        }
        ${className}
      `}
      {...props}
    >
      {/* Dynamic cursor-tracking surface spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: darkMode
            ? `radial-gradient(480px circle at ${pos.x}px ${pos.y}px, rgba(34,211,238,0.10), transparent 60%)`
            : `radial-gradient(480px circle at ${pos.x}px ${pos.y}px, rgba(14,165,233,0.09), transparent 60%)`,
        }}
      />

      {children}
    </motion.div>
  );
}

export default SpotlightCard;
