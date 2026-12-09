import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSun,
  FiMoon,
  FiMonitor,
  FiDownload,
  FiChevronDown,
  FiMenu,
  FiX,
  FiFileText,
  FiPlus,
  FiGrid,
  FiCheck,
} from "react-icons/fi";
import { ACCENTS, useTheme } from "./ThemeProvider";
import { ScrollProgress, Tooltip, useScrollSpy } from "./MotionPrimitives";

function Header({
  downloadPDF,
  handleAddRow,
  handleAddColumn,
  exportEditedExcel,
  hasData,
}) {
  const { themeMode, accent, setAccent, cycleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [accentOpen, setAccentOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [addingCol, setAddingCol] = useState(false);
  const [colName, setColName] = useState("");

  const navIds = hasData
    ? ["hero", "how-it-works", "workspace", "dash-overview"]
    : ["hero", "how-it-works", "workspace"];
  const activeNav = useScrollSpy(navIds);

  const navLinks = [
    { id: "hero", label: "Product" },
    { id: "how-it-works", label: "How it works" },
    { id: "workspace", label: "Workspace" },
    ...(hasData ? [{ id: "dash-overview", label: "Dashboard" }] : []),
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const submitColumn = (e) => {
    e.preventDefault();
    const trimmed = colName.trim();
    if (!trimmed) return;
    handleAddColumn(trimmed);
    setColName("");
    setAddingCol(false);
  };

  const ThemeIcon =
    themeMode === "light" ? FiSun : themeMode === "dark" ? FiMoon : FiMonitor;

  return (
    <header
      className={`export-hide sticky top-0 z-40 h-16 transition-colors duration-200 ${
        scrolled
          ? "bg-surface/95 backdrop-blur-md border-b border-border shadow-xs"
          : "bg-bg/70 backdrop-blur-md border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="#hero" className="flex items-center gap-2.5 group">
          <div className="relative flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent/80 text-white shadow-sm ring-1 ring-inset ring-white/20 transition-transform duration-200 group-hover:scale-105">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="4" y="13" width="3.5" height="7" rx="1.2" fill="currentColor" fillOpacity="0.65" />
              <rect x="10.25" y="9" width="3.5" height="11" rx="1.2" fill="currentColor" fillOpacity="0.85" />
              <rect x="16.5" y="4.5" width="3.5" height="15.5" rx="1.2" fill="currentColor" />
              <path
                d="M4.5 9.5L10.5 5.5L16.5 2.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-fg">
            Dashify<span className="text-accent">AI</span>
          </span>
        </a>

        {/* Desktop Nav Links with scrollspy */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? "text-fg" : "text-muted hover:text-fg"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-2 -bottom-0.5 h-0.5 bg-accent rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Edit Controls when data loaded */}
          {hasData && (
            <div className="hidden lg:flex items-center gap-1.5 mr-1">
              <Tooltip label="Add row">
                <button
                  type="button"
                  onClick={handleAddRow}
                  aria-label="Add row"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-fg transition hover:border-accent/40 hover:bg-surface-2 cursor-pointer"
                >
                  <FiPlus size={14} />
                  <span>Row</span>
                </button>
              </Tooltip>

              {addingCol ? (
                <form onSubmit={submitColumn} className="flex items-center gap-1">
                  <input
                    type="text"
                    autoFocus
                    value={colName}
                    onChange={(e) => setColName(e.target.value)}
                    placeholder="Column..."
                    className="h-9 w-28 rounded-lg border border-accent bg-surface px-2.5 text-xs text-fg outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Confirm column"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-white"
                  >
                    <FiCheck size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel column"
                    onClick={() => {
                      setAddingCol(false);
                      setColName("");
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted"
                  >
                    <FiX size={14} />
                  </button>
                </form>
              ) : (
                <Tooltip label="Add column">
                  <button
                    type="button"
                    onClick={() => setAddingCol(true)}
                    aria-label="Add column"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-fg transition hover:border-accent/40 hover:bg-surface-2 cursor-pointer"
                  >
                    <FiGrid size={14} />
                    <span>Col</span>
                  </button>
                </Tooltip>
              )}
            </div>
          )}

          {/* Accent Picker */}
          <div className="relative">
            <Tooltip label={`Accent: ${ACCENTS[accent]?.label}`}>
              <button
                type="button"
                onClick={() => {
                  setAccentOpen((v) => !v);
                  setExportOpen(false);
                }}
                aria-label="Choose accent color"
                aria-expanded={accentOpen}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface transition hover:border-accent/40 cursor-pointer"
              >
                <span
                  className="size-3.5 rounded-full"
                  style={{ backgroundColor: "var(--accent)" }}
                />
              </button>
            </Tooltip>

            <AnimatePresence>
              {accentOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-40 rounded-xl border border-border bg-surface p-1.5 shadow-xl z-50"
                >
                  {Object.entries(ACCENTS).map(([key, val]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setAccent(key);
                        setAccentOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                        accent === key
                          ? "bg-surface-2 text-fg"
                          : "text-muted hover:bg-surface-2 hover:text-fg"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="size-3 rounded-full"
                          style={{ backgroundColor: val.light }}
                        />
                        {val.label}
                      </span>
                      {accent === key && <FiCheck size={12} className="text-accent" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle */}
          <Tooltip label={`Theme: ${themeMode} (click to cycle)`}>
            <button
              type="button"
              onClick={(e) => cycleTheme(e)}
              aria-label={`Switch theme (current: ${themeMode})`}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-fg transition hover:border-accent/40 hover:bg-surface-2 cursor-pointer"
            >
              <ThemeIcon size={15} />
            </button>
          </Tooltip>

          {/* Export Menu */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              disabled={!hasData}
              onClick={() => {
                setExportOpen((v) => !v);
                setAccentOpen(false);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-white shadow-xs transition hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <FiDownload size={14} />
              <span>Export</span>
              <FiChevronDown size={13} />
            </button>

            <AnimatePresence>
              {exportOpen && hasData && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-44 rounded-xl border border-border bg-surface p-1.5 shadow-xl z-50"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setExportOpen(false);
                      downloadPDF();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-fg hover:bg-surface-2 cursor-pointer"
                  >
                    <FiDownload size={13} className="text-accent" />
                    Export PDF report
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportOpen(false);
                      exportEditedExcel();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-fg hover:bg-surface-2 cursor-pointer"
                  >
                    <FiFileText size={13} className="text-accent" />
                    Export Excel (.xlsx)
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-fg"
          >
            {mobileOpen ? <FiX size={16} /> : <FiMenu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden border-b border-border bg-surface px-4 py-4 space-y-2 shadow-lg"
          >
            {navLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-fg hover:bg-surface-2"
              >
                {item.label}
              </a>
            ))}
            {hasData && (
              <div className="pt-2 border-t border-border flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    downloadPDF();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-medium text-white"
                >
                  <FiDownload size={13} /> Export PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    exportEditedExcel();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs font-medium text-fg"
                >
                  <FiFileText size={13} /> Export Excel
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <ScrollProgress />
    </header>
  );
}

export default Header;
