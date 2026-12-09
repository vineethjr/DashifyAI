import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export function Reveal({ children, delay = 0, className = "", ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function TiltCard({ children, max = 6, className = "", ...props }) {
  const ref = useRef(null);

  const move = (e) => {
    if (!ref.current) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(1, r.width);
    const py = (e.clientY - r.top) / Math.max(1, r.height);
    ref.current.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg)`;
    ref.current.style.setProperty("--sx", `${px * 100}%`);
    ref.current.style.setProperty("--sy", `${py * 100}%`);
  };

  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`relative rounded-2xl border border-border bg-surface transition-[transform,border-color,box-shadow] duration-200 hover:border-accent/40 hover:shadow-lg
        before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:opacity-0 hover:before:opacity-100 before:transition-opacity
        before:[background:radial-gradient(260px_circle_at_var(--sx,50%)_var(--sy,50%),color-mix(in_oklab,var(--accent)_14%,transparent),transparent_70%)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Magnetic({ children, strength = 6, className = "" }) {
  const ref = useRef(null);

  const move = (e) => {
    if (!ref.current) return;
    if (window.matchMedia?.("(pointer: coarse)").matches) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(1, r.width);
    const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(1, r.height);
    ref.current.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
  };

  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <span
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`inline-block transition-transform duration-150 ${className}`}
    >
      {children}
    </span>
  );
}

export function Sparkline({ values = [12, 18, 15, 24, 21, 30, 36], w = 120, h = 36 }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map(
      (v, i) =>
        `${(i / Math.max(1, values.length - 1)) * w},${
          h - ((v - min) / span) * (h - 4) - 2
        }`
    )
    .join(" ");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <motion.polyline
        points={pts}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
    </svg>
  );
}

export function Gauge({ value = 0 }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        viewBox="0 0 100 100"
        className="size-28 -rotate-90"
        role="img"
        aria-label={`Data health ${clamped} out of 100`}
      >
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth="8"
        />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - clamped / 100) }}
          transition={{ type: "spring", stiffness: 60, damping: 18 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-xl font-semibold tabular-nums text-fg">
          {clamped}
        </span>
        <span className="text-[10px] font-medium text-muted">/ 100</span>
      </div>
    </div>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="export-hide absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-accent"
    />
  );
}

export function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);
  return active;
}

export function Tooltip({ label, children }) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef(null);

  const show = () => {
    timerRef.current = setTimeout(() => setOpen(true), 400);
  };
  const hide = () => {
    clearTimeout(timerRef.current);
    setOpen(false);
  };

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {open && (
        <span
          role="tooltip"
          className="pointer-events-none absolute -bottom-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-surface px-2 py-1 text-xs font-medium text-fg shadow-md z-50"
        >
          {label}
        </span>
      )}
    </span>
  );
}

export function EmptyStateIllustration({ className = "w-24 h-24" }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="18"
        y="22"
        width="68"
        height="76"
        rx="10"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <path
        d="M30 42h44M30 56h30M30 70h22"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle
        cx="78"
        cy="76"
        r="16"
        fill="var(--surface)"
        stroke="var(--accent)"
        strokeWidth="2.5"
      />
      <path
        d="M90 88l10 10"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
