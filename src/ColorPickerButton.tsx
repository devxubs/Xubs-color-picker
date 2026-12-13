import { useState, useRef, useEffect, useLayoutEffect, useId, useCallback } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ColorPicker } from "./ColorPicker";
import type { Variant } from "./ColorPicker";
import { useThemeVars } from "./theme";
import type { ThemeMode } from "./theme";

// Avoid React's SSR warning for useLayoutEffect; placement only matters
// in the browser, where the layout effect still runs before paint.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface ColorPickerButtonProps {
  /** Controlled value (hex). Omit to let the component manage its own state. */
  value?: string;
  /** Initial value when uncontrolled */
  defaultValue?: string;
  onChange?: (hex: string) => void;
  /** Text shown on the button, e.g. "Background" */
  label?: string;
  /** If set, a hidden input is rendered so the value submits with a <form> */
  name?: string;
  presets?: string[];
  /** Which picker design to show in the popover (default "sketch") */
  variant?: Variant;
  disabled?: boolean;
  /** "light" | "dark" | "auto" (default "auto") */
  theme?: ThemeMode;
  /** Swatch shape (default "box") */
  shape?: "box" | "round";
  className?: string;
  style?: CSSProperties;
}

// Fallbacks only until the popover is mounted and can be measured.
const POPOVER_HEIGHT = 380;
const POPOVER_WIDTH = 280;
const GAP = 8;

export function ColorPickerButton({
  value,
  defaultValue = "#3b82f6",
  onChange,
  label,
  name,
  presets,
  variant = "sketch",
  disabled = false,
  theme = "auto",
  shape = "box",
  className,
  style,
}: ColorPickerButtonProps) {
  const [internal, setInternal] = useState<string>(defaultValue);
  const color = value ?? internal;
  const [open, setOpen] = useState<boolean>(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const vars = useThemeVars(theme);

  const handleChange = (hex: string): void => {
    setInternal(hex);
    onChange?.(hex);
  };

  const place = useCallback(() => {
    if (!triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    const pw = popoverRef.current?.offsetWidth || POPOVER_WIDTH;
    const ph = popoverRef.current?.offsetHeight || POPOVER_HEIGHT;
    const spaceBelow = window.innerHeight - r.bottom;
    const spaceAbove = r.top;
    const flip = spaceBelow < ph + GAP && spaceAbove > spaceBelow;
    const top = flip ? r.top - ph - GAP : r.bottom + GAP;
    const left = Math.max(GAP, Math.min(r.left, window.innerWidth - pw - GAP));
    setPos({ top: Math.max(GAP, Math.min(top, window.innerHeight - ph - GAP)), left });
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (open) place();
  }, [open, variant, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent): void => {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || popoverRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onScrollResize = () => place();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onScrollResize);
    window.addEventListener("scroll", onScrollResize, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onScrollResize);
      window.removeEventListener("scroll", onScrollResize, true);
    };
  }, [open, place]);

  return (
    <div className={className} style={{ display: "inline-block", ...vars, ...style }}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        onClick={() => setOpen((o) => !o)}
        style={{
          display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 10px", fontSize: 14,
          borderRadius: shape === "round" ? 999 : 8, border: "1px solid var(--xcp-border,#d1d5db)",
          background: "var(--xcp-paper,#fff)", color: "var(--xcp-text,#111827)",
          fontFamily: "var(--xcp-font,system-ui,sans-serif)",
          opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 20, height: 20, flexShrink: 0, background: color,
            borderRadius: shape === "round" ? "50%" : 5,
            border: "1px solid rgba(0,0,0,.2)",
          }}
        />
        {label && <span style={{ fontWeight: 500 }}>{label}</span>}
        <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 13, color: "var(--xcp-muted,#6b7280)" }}>{color}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
          <path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {name && <input type="hidden" name={name} value={color} />}

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            id={popoverId}
            role="dialog"
            aria-label={label ? `${label} color picker` : "Color picker"}
            style={{ position: "fixed", top: pos.top, left: pos.left, zIndex: 9999, maxWidth: "calc(100vw - 16px)" }}
          >
            <ColorPicker variant={variant} value={color} onChange={handleChange} presets={presets} theme={theme} />
          </div>,
          document.body
        )}
    </div>
  );
}
export default ColorPickerButton;
