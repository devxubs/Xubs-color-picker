# xubs-color-picker

Zero-dependency React color picker with **12 variants**, hex / RGB / HSV / alpha,
light / dark / auto themes, keyboard navigation and ARIA support.
Peer dependencies: `react` and `react-dom` (>= 18). No CSS import needed —
styles are inline, themed through CSS variables.

## Install

```bash
npm install xubs-color-picker
# peers (usually already in your app):
npm install react react-dom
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

Pure color functions, also exported from the package root. The
`xubs-color-picker/utils` entry has no React imports and is safe to use in
server components and other non-React code:

```ts
import {
  parseColor,   // hex string -> HSVA | null
  hsvToRgb,     // (h, s, v) -> [r, g, b]
  rgbToHsv,     // (r, g, b) -> { h, s, v }
  hslToHsv,     // (h, s, l) -> HSVA
  rgbaToHex,    // RGBA -> "#rrggbb" / "#rrggbbaa"
  mixColors,    // blend two hex colors by t (0..1)
  colorShades,  // 5 shades/tints of a hex color
  textColorOn,  // "#111" or "#fff", whichever is readable on the color
  clamp,        // clamp(n, min, max)
} from "xubs-color-picker/utils";
```

## TypeScript types

```tsx
import ColorPicker from "xubs-color-picker"; // default export = ColorPicker
import type {
  Variant, ThemeMode, ColorValue, RGBA, HSVA,
  ColorPickerProps, ColorPickerButtonProps,
} from "xubs-color-picker";
```

## Next.js

The component entry ships with a `"use client"` directive, so `ColorPicker`
and `ColorPickerButton` can be imported directly into App Router pages —
they render as client components. Notes:

- `theme="auto"` resolves `prefers-color-scheme` on the client; the server
  render uses the light theme, so dark-OS users may see a brief theme change
  on hydration. Pass `theme="light"` or `theme="dark"` to avoid it.
- `xubs-color-picker/utils` has no client directive and no React imports, so
  it is safe in Server Components and route handlers.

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
