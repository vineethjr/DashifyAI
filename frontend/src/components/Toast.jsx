import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheckCircle, FiAlertCircle, FiInfo } from "react-icons/fi";

function Toast({ toast }) {
  const [paused, setPaused] = useState(false);

  const Icon =
    toast?.type === "error"
      ? FiAlertCircle
      : toast?.type === "success"
      ? FiCheckCircle
      : FiInfo;

  const iconColor =
    toast?.type === "error"
      ? "text-danger"
      : toast?.type === "success"
      ? "text-success"
      : "text-accent";

  return (
    <div
      aria-live="polite"
      className="export-hide pointer-events-none fixed bottom-5 right-5 z-50 flex justify-end"
    >
      <AnimatePresence>
        {toast?.visible && (
          <motion.div
            key={toast.message}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="pointer-events-auto relative overflow-hidden min-w-[260px] max-w-sm rounded-xl border border-border bg-surface px-4 py-3 shadow-xl"
          >
            <div className="flex items-center gap-2.5">
              <Icon className={iconColor} size={16} />
              <p className="text-sm font-medium text-fg">{toast.message}</p>
            </div>
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 1 }}
              animate={paused ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 3, ease: "linear" }}
              className="absolute bottom-0 left-0 right-0 h-0.5 origin-left bg-accent"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Toast;
