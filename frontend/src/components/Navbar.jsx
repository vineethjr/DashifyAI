import { motion, useScroll, useSpring } from "framer-motion";
import { FiMoon, FiSun } from "react-icons/fi";

export default function Navbar({
  darkMode,
  setDarkMode,
  sections,
  activeSection,
  hasData,
  rowCount = 0,
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  const visibleSections = hasData ? sections : sections.slice(0, 1);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 h-16 border-b backdrop-blur-xl transition-colors duration-300 ${
        darkMode
          ? "bg-[#090d16]/80 border-white/[0.08] text-slate-100"
          : "bg-white/85 border-slate-200/80 text-slate-900"
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#section-0"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-sm font-bold text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            D
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-display text-base font-semibold tracking-tight">
              DashifyAI
            </span>
            <span
              className={`hidden sm:inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                rowCount > 0
                  ? darkMode
                    ? "border-sky-400/25 bg-sky-500/10 text-sky-300"
                    : "border-sky-200 bg-sky-50 text-sky-700"
                  : darkMode
                  ? "border-white/10 bg-white/[0.04] text-slate-400"
                  : "border-slate-200 bg-slate-100 text-slate-600"
              }`}
            >
              {rowCount > 0 ? `${rowCount.toLocaleString()} rows` : "Workspace"}
            </span>
          </div>
        </a>

        {/* Section Navigation */}
        <nav aria-label="Dashboard sections" className="hidden md:flex items-center gap-1">
          {visibleSections.map((sec, idx) => {
            const isActive = activeSection === idx;
            return (
              <a
                key={sec.id}
                href={`#section-${idx}`}
                className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? darkMode
                      ? "text-white bg-white/[0.08]"
                      : "text-slate-900 bg-slate-100"
                    : darkMode
                    ? "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                }`}
              >
                {sec.navLabel}
              </a>
            );
          })}
        </nav>

        {/* Theme Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border text-base transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${
              darkMode
                ? "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20 hover:text-white"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            {darkMode ? <FiSun size={16} /> : <FiMoon size={16} />}
          </button>
        </div>
      </div>

      {/* Subtle Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500"
      />
    </header>
  );
}
