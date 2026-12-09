import { createContext, useContext, useEffect, useState } from "react";

export const ACCENTS = {
  indigo: { label: "Indigo", light: "#4f46e5", dark: "#818cf8" },
  emerald: { label: "Emerald", light: "#059669", dark: "#34d399" },
  violet: { label: "Violet", light: "#7c3aed", dark: "#a78bfa" },
  rose: { label: "Rose", light: "#e11d48", dark: "#fb7185" },
  amber: { label: "Amber", light: "#d97706", dark: "#fbbf24" },
};

const ThemeContext = createContext({
  themeMode: "system",
  resolvedTheme: "dark",
  accent: "indigo",
  setThemeMode: () => {},
  setAccent: () => {},
  cycleTheme: () => {},
});

function resolveTheme(mode) {
  if (mode === "light" || mode === "dark") return mode;
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return "dark";
}

export function ThemeProvider({ children }) {
  const [themeMode, setThemeModeState] = useState(() => {
    try {
      return localStorage.getItem("theme") || "system";
    } catch {
      return "system";
    }
  });

  const [accent, setAccentState] = useState(() => {
    try {
      const saved = localStorage.getItem("accent");
      return saved && ACCENTS[saved] ? saved : "indigo";
    } catch {
      return "indigo";
    }
  });

  const [resolvedTheme, setResolvedTheme] = useState(() =>
    resolveTheme(themeMode)
  );

  // Sync system preference changes
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const update = () => {
      const next = resolveTheme(themeMode);
      setResolvedTheme(next);
      document.documentElement.dataset.theme = next;
      const acc = ACCENTS[accent] || ACCENTS.indigo;
      document.documentElement.style.setProperty(
        "--accent",
        next === "dark" ? acc.dark : acc.light
      );
    };
    update();
    if (themeMode === "system" && mq) {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
  }, [themeMode, accent]);

  const setThemeMode = (nextMode, event) => {
    const apply = () => {
      setThemeModeState(nextMode);
      try {
        localStorage.setItem("theme", nextMode);
      } catch {
        // ignore storage errors
      }
      const nextResolved = resolveTheme(nextMode);
      setResolvedTheme(nextResolved);
      document.documentElement.dataset.theme = nextResolved;
      const acc = ACCENTS[accent] || ACCENTS.indigo;
      document.documentElement.style.setProperty(
        "--accent",
        nextResolved === "dark" ? acc.dark : acc.light
      );
    };

    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!document.startViewTransition || reduced || !event) {
      apply();
      return;
    }

    const x = event.clientX ?? window.innerWidth - 40;
    const y = event.clientY ?? 32;
    const r = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${r}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 500,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    });
  };

  const cycleTheme = (event) => {
    const order = ["light", "dark", "system"];
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    setThemeMode(next, event);
  };

  const setAccent = (key) => {
    if (!ACCENTS[key]) return;
    setAccentState(key);
    try {
      localStorage.setItem("accent", key);
    } catch {
      // ignore storage errors
    }
    const acc = ACCENTS[key];
    document.documentElement.style.setProperty(
      "--accent",
      resolvedTheme === "dark" ? acc.dark : acc.light
    );
  };

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        resolvedTheme,
        accent,
        setThemeMode,
        setAccent,
        cycleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
