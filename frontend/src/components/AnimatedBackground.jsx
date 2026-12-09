import { motion } from "framer-motion";

function AnimatedBackground({ darkMode = true }) {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* ORB 1 */}
      <motion.div
        animate={{
          x: [0, 45, -20, 0],
          y: [0, -30, 25, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute top-[6%] left-[4%] w-[440px] h-[440px] rounded-full blur-[120px] ${
          darkMode ? "bg-cyan-500/12" : "bg-sky-300/35"
        }`}
      />

      {/* ORB 2 */}
      <motion.div
        animate={{
          x: [0, -40, 30, 0],
          y: [0, 35, -25, 0],
          scale: [1, 0.94, 1.08, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute bottom-[4%] right-[6%] w-[400px] h-[400px] rounded-full blur-[120px] ${
          darkMode ? "bg-violet-500/12" : "bg-indigo-300/30"
        }`}
      />

      {/* ORB 3 */}
      <motion.div
        animate={{
          x: [0, 30, -35, 0],
          y: [0, -25, 30, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute top-[42%] left-[42%] w-[300px] h-[300px] rounded-full blur-[100px] ${
          darkMode ? "bg-blue-500/10" : "bg-cyan-200/35"
        }`}
      />

      {/* GRID */}
      <div
        className={`absolute inset-0 ${darkMode ? "opacity-[0.035]" : "opacity-[0.55]"}`}
        style={{
          backgroundImage: darkMode
            ? "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)"
            : "linear-gradient(rgba(15,23,42,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.035) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
    </div>
  );
}

export default AnimatedBackground;
