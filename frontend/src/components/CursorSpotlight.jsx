import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

function CursorSpotlight({ darkMode = true }) {
  const [enabled, setEnabled] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const auraX = useSpring(mouseX, { stiffness: 140, damping: 22, mass: 0.4 });
  const auraY = useSpring(mouseY, { stiffness: 140, damping: 22, mass: 0.4 });

  const ringX = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.2 });
  const ringY = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.2 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (coarse || reduced) return;

    setEnabled(true);

    const handleMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      const target = e.target;
      if (target instanceof Element) {
        const interactive = target.closest(
          'button, a, select, input, label, [role="button"], .cursor-pointer'
        );
        setIsHoveringInteractive(Boolean(interactive));
      }
    };

    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);
    const handleLeave = () => {
      mouseX.set(-400);
      mouseY.set(-400);
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mousedown", handleDown);
    window.addEventListener("mouseup", handleUp);
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <>
      {/* Ambient cursor aura */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-0 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          x: auraX,
          y: auraY,
          width: 460,
          height: 460,
          background: darkMode
            ? "radial-gradient(circle, rgba(6,182,212,0.14) 0%, rgba(139,92,246,0.08) 40%, transparent 72%)"
            : "radial-gradient(circle, rgba(14,165,233,0.14) 0%, rgba(99,102,241,0.08) 42%, transparent 72%)",
          filter: "blur(12px)",
        }}
      />

      {/* Precision cursor follower ring */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[60] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,border-color,background-color] duration-200"
        style={{
          x: ringX,
          y: ringY,
          width: isPressed ? 24 : isHoveringInteractive ? 42 : 28,
          height: isPressed ? 24 : isHoveringInteractive ? 42 : 28,
          borderColor: darkMode
            ? isHoveringInteractive
              ? "rgba(34,211,238,0.75)"
              : "rgba(34,211,238,0.35)"
            : isHoveringInteractive
            ? "rgba(2,132,199,0.75)"
            : "rgba(15,23,42,0.28)",
          backgroundColor: isHoveringInteractive
            ? darkMode
              ? "rgba(34,211,238,0.08)"
              : "rgba(14,165,233,0.08)"
            : "transparent",
        }}
      />
    </>
  );
}

export default CursorSpotlight;
