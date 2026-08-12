"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

export type StoredThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "modulane-theme-v1";

type ThemeContextValue = {
  storedPreference: StoredThemePreference;
  resolvedTheme: ResolvedTheme;
  setPreference: (preference: StoredThemePreference) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const preferenceListeners = new Set<() => void>();
const themeListeners = new Set<() => void>();

function readStoredPreference(): StoredThemePreference {
  if (typeof window === "undefined") return "system";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
  } catch {
    return "system";
  }
}

function readSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function resolveTheme(preference: StoredThemePreference, system: ResolvedTheme): ResolvedTheme {
  return preference === "system" ? system : preference;
}

function subscribePreference(onStoreChange: () => void) {
  preferenceListeners.add(onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    preferenceListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function subscribeTheme(onStoreChange: () => void) {
  themeListeners.add(onStoreChange);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => onStoreChange();
  media.addEventListener("change", onChange);
  return () => {
    themeListeners.delete(onStoreChange);
    media.removeEventListener("change", onChange);
  };
}

const SERVER_PREFERENCE: StoredThemePreference = "system";
const SERVER_THEME: ResolvedTheme = "light";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const storedPreference = useSyncExternalStore(subscribePreference, readStoredPreference, () => SERVER_PREFERENCE);
  const systemTheme = useSyncExternalStore(subscribeTheme, readSystemTheme, () => SERVER_THEME);
  const resolvedTheme = resolveTheme(storedPreference, systemTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  const setPreference = useCallback((preference: StoredThemePreference) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      /* storage unavailable — keep in-memory state */
    }
    preferenceListeners.forEach((listener) => listener());
  }, []);

  const toggle = useCallback(() => {
    setPreference(resolvedTheme === "light" ? "dark" : "light");
  }, [resolvedTheme, setPreference]);

  const value = useMemo<ThemeContextValue>(
    () => ({ storedPreference, resolvedTheme, setPreference, toggle }),
    [storedPreference, resolvedTheme, setPreference, toggle],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme 必须在 ThemeProvider 内使用");
  return context;
}
