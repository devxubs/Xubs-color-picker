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
  "--xcp-ps-bg": "#dcdcdc",
  "--xcp-ps-header": "linear-gradient(#f0f0f0,#d0d0d0)",
  "--xcp-ps-border": "#888888",
  "--xcp-ps-btn": "linear-gradient(#ffffff,#e2e2e2)",
  "--xcp-ps-btn-text": "#222222",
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
  "--xcp-ps-bg": "#2a2f3a",
  "--xcp-ps-header": "linear-gradient(#343b4a,#262c38)",
  "--xcp-ps-border": "#4b5563",
  "--xcp-ps-btn": "linear-gradient(#3a4254,#2c333f)",
  "--xcp-ps-btn-text": "#f3f4f6",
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
