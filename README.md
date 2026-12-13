# xubs-color-picker

Zero-dependency React color picker with **12 variants**, hex / RGB / HSV / alpha,
light / dark / auto themes, keyboard navigation and ARIA support.
React is the only peer dependency. No CSS import needed — styles are inline,
themed through CSS variables.

## Install

```bash
npm install xubs-color-picker
```

## Usage

```tsx
import { useState } from "react";
import { ColorPicker, ColorPickerButton } from "xubs-color-picker";

export default function App() {
  const [color, setColor] = useState("#3b82f6");
  return (
    <>
      {/* Inline picker */}
      <ColorPicker variant="sketch" value={color} onChange={setColor} theme="auto" />

      {/* Button + popover (portal, flip-up, Escape to close) */}
      <ColorPickerButton label="Background" value={color} onChange={setColor} shape="round" />
    </>
  );
}
```

`onChange` receives `(hex, color)` where `color = { hex, rgb: {r,g,b,a}, hsv: {h,s,v,a} }`.
Hex has 8 digits only when alpha < 1.

## Variants

`sketch` · `photoshop` · `github` · `hue` · `alpha` · `block` · `twitter` ·
`circle` · `slider` · `compact` · `material` · `swatches`

```tsx
<ColorPicker variant="photoshop" value={color} onChange={setColor}
  onAccept={(hex) => save(hex)} onCancel={() => {}} />
<ColorPicker variant="github" value={color} onChange={setColor} presets={["#111", "#f00"]} />
```

## Props — ColorPicker

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `Variant` | `"sketch"` | One of the 12 designs |
| `value` | `string` | — | `#rgb`, `#rrggbb` or `#rrggbbaa` |
| `onChange` | `(hex, color) => void` | — | Fires on every change |
| `presets` | `string[]` | built-in | Override preset colors |
| `onAccept` / `onCancel` | functions | — | Photoshop variant buttons |
| `theme` | `"light" \| "dark" \| "auto"` | `"auto"` | `auto` follows `prefers-color-scheme` |
| `className` / `style` | — | — | Root element; override `--xcp-*` vars via `style` |
| `disabled` | `boolean` | `false` | Blocks all interaction |

## Props — ColorPickerButton

`value`, `defaultValue`, `onChange(hex)`, `label`, `name` (hidden form input),
`presets`, `variant`, `disabled`, `theme`, `shape: "box" | "round"`, `className`, `style`.

## Theming

Override CSS variables on the root via `style` or your own CSS:

```tsx
<ColorPicker value={color} onChange={setColor}
  style={{ "--xcp-paper": "#101828", "--xcp-text": "#fff", "--xcp-radius": "12px" } as React.CSSProperties} />
```

Variables: `--xcp-paper`, `--xcp-text`, `--xcp-muted`, `--xcp-border`,
`--xcp-input`, `--xcp-radius`, `--xcp-font`, `--xcp-shadow`.

## Utilities

```ts
import { parseColor, hsvToRgb, rgbToHsv, rgbaToHex, mixColors, colorShades } from "xubs-color-picker/utils";
```

## Accessibility

Sliders expose `role="slider"` with `aria-label`/`aria-valuenow`, arrow keys
adjust (Shift = larger step), swatches are labelled buttons, the popover is a
`role="dialog"` closed by Escape (focus returns to the trigger) or outside click.

## Demo

```bash
npm install
npm run demo
```

## License

MIT © Xubayer Ahmed (DevXub)
