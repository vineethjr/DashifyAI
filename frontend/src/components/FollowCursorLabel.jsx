import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/** A caption that trails the cursor and always names the current chapter. */
export default function FollowCursorLabel({ label }) {
  const [enabled, setEnabled] = useState(false);
  const [hot, setHot] = useState(false);
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const sx = useSpring(x, { stiffness: 180, damping: 22, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 180, damping: 22, mass: 0.5 });

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (coarse || reduced) return;
    setEnabled(true);

    const move = (e) => {
      x.set(e.clientX + 18);
      y.set(e.clientY + 20);
      setHot(
        Boolean(
          e.target instanceof Element &&
            e.target.closest("button, a, select, input, label, .cursor-pointer")
        )
      );
    };
    const leave = () => {
      x.set(-300);
      y.set(-300);
    };
    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      className="film-overlay pointer-events-none fixed left-0 top-0 z-[60] flex items-center gap-2 font-display italic text-sm text-amber-100 mix-blend-difference"
    >
      <span
        className={`block rounded-full bg-amber-300 transition-all duration-200 ${
          hot ? "size-3" : "size-1.5"
        }`}
      />
      <span key={label} className="chapter-swap whitespace-nowrap">
        {label}
      </span>
    </motion.div>
  );
}
