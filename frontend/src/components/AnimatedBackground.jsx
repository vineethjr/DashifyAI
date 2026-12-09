function AnimatedBackground({ darkMode = true }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* ORB 1 */}
      <div
        className={`absolute top-[8%] left-[5%] w-[420px] h-[420px] rounded-full blur-[120px] animate-pulse ${
          darkMode ? "bg-cyan-500/10" : "bg-sky-300/30"
        }`}
      />

      {/* ORB 2 */}
      <div
        className={`absolute bottom-[5%] right-[8%] w-[380px] h-[380px] rounded-full blur-[120px] animate-pulse ${
          darkMode ? "bg-violet-500/10" : "bg-indigo-300/25"
        }`}
        style={{ animationDelay: "1s" }}
      />

      {/* ORB 3 */}
      <div
        className={`absolute top-[45%] left-[42%] w-[280px] h-[280px] rounded-full blur-[100px] animate-pulse ${
          darkMode ? "bg-blue-500/10" : "bg-cyan-200/30"
        }`}
        style={{ animationDelay: "2s" }}
      />

      {/* GRID */}
      <div
        className={`absolute inset-0 ${darkMode ? "opacity-[0.03]" : "opacity-[0.5]"}`}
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
