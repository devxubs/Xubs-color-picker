import type { CSSProperties } from "react";
import { useEffect, useState } from "react";

export type ThemeMode = "light" | "dark" | "auto";

const LIGHT: Record<string, string> = {
  "--xcp-paper": "#ffffff",
  "--xcp-text": "#222222",
  "--xcp-muted": "#666666",
  "--xcp-border": "#cccccc",
  "--xcp-input": "#ffffff",
  "--xcp-radius": "4px",
  "--xcp-font": "system-ui, sans-serif",
  "--xcp-shadow": "0 0 0 1px rgba(0,0,0,.15),0 8px 16px rgba(0,0,0,.15)",
};

const DARK: Record<string, string> = {
  "--xcp-paper": "#1f2430",
  "--xcp-text": "#f3f4f6",
  "--xcp-muted": "#9ca3af",
  "--xcp-border": "#4b5563",
  "--xcp-input": "#111827",
  "--xcp-radius": "4px",
  "--xcp-font": "system-ui, sans-serif",
  "--xcp-shadow": "0 0 0 1px rgba(255,255,255,.14),0 8px 16px rgba(0,0,0,.55)",
};

export function resolveTheme(mode: ThemeMode, prefersDark: boolean): "light" | "dark" {
  return mode === "auto" ? (prefersDark ? "dark" : "light") : mode;
}

export function themeVars(mode: ThemeMode): CSSProperties {
  const prefersDark =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return (resolveTheme(mode, prefersDark) === "dark" ? DARK : LIGHT) as CSSProperties;
}

/** Reactive variant: re-renders when the OS color scheme changes (auto mode). */
export function useThemeVars(mode: ThemeMode): CSSProperties {
  const [dark, setDark] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
  );
  useEffect(() => {
    if (mode !== "auto" || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, [mode]);
  return (resolveTheme(mode, dark) === "dark" ? DARK : LIGHT) as CSSProperties;
}
