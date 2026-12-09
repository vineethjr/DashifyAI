import { AnimatePresence, motion } from "framer-motion";

function Toast({ toast }) {
  const accent =
    toast?.type === "error"
      ? "border-rose-400/40 text-rose-200"
      : toast?.type === "success"
      ? "border-amber-300/40 text-amber-100"
      : "border-white/20 text-[#f6e9dc]";

  return (
    <div
      aria-live="polite"
      className="film-overlay pointer-events-none fixed bottom-[9vh] inset-x-0 z-50 flex justify-center px-4"
    >
      <AnimatePresence>
        {toast?.visible && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto rounded-full border bg-black/80 backdrop-blur-xl px-6 py-2.5 shadow-2xl ${accent}`}
          >
            <p className="font-display italic text-sm md:text-base">
              {toast.message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Toast;
