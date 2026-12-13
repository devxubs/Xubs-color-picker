import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ColorPicker, ColorPickerButton } from "../src";
import type { Variant, ThemeMode } from "../src";

const VARIANTS: Variant[] = ["sketch","photoshop","github","hue","alpha","block","twitter","circle","slider","compact","material","swatches"];

function usePrefersDark() {
  const [dark, setDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return dark;
}

function App() {
  const [color, setColor] = useState("#3b82f6");
  const [variant, setVariant] = useState<Variant>("sketch");
  const [theme, setTheme] = useState<ThemeMode>("auto");
  const prefersDark = usePrefersDark();
  const dark = theme === "dark" || (theme === "auto" && prefersDark);
  return (
    <div style={{ fontFamily: "system-ui,sans-serif", padding: 24, minHeight: "100vh", background: dark ? "#0b1220" : "#f8fafc", color: dark ? "#f3f4f6" : "#111827" }}>
      <h1>xubs-color-picker</h1>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
        <select value={variant} onChange={(e) => setVariant(e.target.value as Variant)}>
          {VARIANTS.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
        <select value={theme} onChange={(e) => setTheme(e.target.value as ThemeMode)}>
          <option value="auto">auto</option><option value="light">light</option><option value="dark">dark</option>
        </select>
        <ColorPickerButton label="Background" value={color} onChange={setColor} theme={theme} shape="round" />
        <code>{color}</code>
      </div>
      <ColorPicker variant={variant} value={color} onChange={setColor} theme={theme} />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
