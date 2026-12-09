import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

function LoadingSkeleton({ darkMode = true }) {
  const [count, setCount] = useState(3);

  useEffect(() => {
    const t1 = setTimeout(() => setCount(2), 450);
    const t2 = setTimeout(() => setCount(1), 900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      aria-label="Loading dataset"
      className="my-12 flex flex-col items-center justify-center py-16"
    >
      <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-amber-200/30 bg-black/45 backdrop-blur-xl">
        {/* Concentric film leader rings */}
        <div className="absolute inset-3 rounded-full border border-amber-200/20" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-amber-200/20" />
        <div className="absolute inset-y-0 left-1/2 w-px bg-amber-200/20" />

        <AnimatePresence mode="wait">
          <motion.span
            key={count}
            initial={{ opacity: 0, scale: 1.25 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.22 }}
            className="font-display text-6xl font-light text-amber-100 tabular-nums"
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </div>

      <p className="mt-5 font-mono text-xs text-slate-300">
        Threading reel &amp; computing frames...
      </p>
    </div>
  );
}

export default LoadingSkeleton;
