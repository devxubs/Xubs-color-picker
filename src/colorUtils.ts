/* Pure color math — no React imports, safe for server-side use via
   "xubs-color-picker/utils". */

export interface RGBA { r: number; g: number; b: number; a: number }
export interface HSVA { h: number; s: number; v: number; a: number }
export interface ColorValue { hex: string; rgb: RGBA; hsv: HSVA }

/* ================= color math ================= */
export const clamp = (n: number, a: number, b: number): number => Math.min(b, Math.max(a, n));
const hx = (n: number): string => Math.round(n).toString(16).padStart(2, "0");

export function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const f = (n: number): number => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5), f(3), f(1)].map((x) => Math.round(x * 255)) as [number, number, number];
}
export function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}
export const hslToHsv = (h: number, s: number, l: number): HSVA => {
  const v = l + s * Math.min(l, 1 - l);
  return { h, s: v ? 2 * (1 - l / v) : 0, v, a: 1 };
};
export const rgbOf = (c: HSVA): RGBA => {
  const [r, g, b] = hsvToRgb(c.h, c.s, c.v);
  return { r, g, b, a: c.a };
};
export const rgbaToHex = (c: RGBA): string => "#" + hx(c.r) + hx(c.g) + hx(c.b) + (c.a < 1 ? hx(c.a * 255) : "");

export function parseColor(str: string): HSVA | null {
  let s = str.trim().replace("#", "");
  if (s.length === 3 || s.length === 4) s = s.split("").map((ch) => ch + ch).join("");
  if (!/^([0-9a-f]{6}|[0-9a-f]{8})$/i.test(s)) return null;
  const n = [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
  return { ...rgbToHsv(n[0], n[1], n[2]), a: s.length === 8 ? parseInt(s.slice(6), 16) / 255 : 1 };
}
const rgbArr = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixColors = (a: string, b: string, t: number): string => {
  const A = rgbArr(a), B = rgbArr(b);
  return "#" + A.map((x, i) => hx(x + (B[i] - x) * t)).join("");
};
export const colorShades = (b: string): string[] => [mixColors(b, "#000000", 0.3), mixColors(b, "#000000", 0.15), b, mixColors(b, "#ffffff", 0.3), mixColors(b, "#ffffff", 0.6)];
export const textColorOn = (hex: string): string => {
  const [r, g, b] = rgbArr(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? "#111" : "#fff";
};
