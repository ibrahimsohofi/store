"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  mounted: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Same localStorage key as the manager apps (`darkMode`, JSON boolean). */
export const THEME_STORAGE_KEY = "darkMode";

/** Mirrors the choice into a cookie so the server renders the right colours on the next request. */
export const THEME_COOKIE = "theme";

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  try {
    document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    /* cookies blocked: the class is still applied for this page view */
  }
}

/** Stored preference (localStorage), or null when the visitor never chose a theme. */
function storedTheme(): Theme | null {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === null) return null;
    return JSON.parse(raw) === true ? "dark" : "light";
  } catch {
    return null;
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // The server already set `class="dark"` from the cookie, so there is no flash on load.
    const serverTheme: Theme = document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
    const initial = storedTheme() ?? serverTheme;
    setTheme(initial);
    applyTheme(initial);
    setMounted(true);

    // Keep other open tabs in sync.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      let next: Theme = "light";
      try {
        next = JSON.parse(event.newValue || "false") === true ? "dark" : "light";
      } catch {
        next = "light";
      }
      setTheme(next);
      applyTheme(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next === "dark"));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, mounted, toggleTheme }),
    [theme, mounted, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
