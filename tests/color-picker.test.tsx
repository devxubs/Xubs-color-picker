import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ColorPicker, ColorPickerButton } from "../src";
import type { Variant } from "../src";
import { parseColor, hsvToRgb, rgbToHsv, rgbaToHex, mixColors, colorShades, textColorOn, hslToHsv } from "../src/utils";

const VARIANTS: Variant[] = ["sketch","photoshop","github","hue","alpha","block","twitter","circle","slider","compact","material","swatches"];

describe("variants", () => {
  it.each(VARIANTS)("renders %s variant", (variant) => {
    const { container } = render(<ColorPicker variant={variant} value="#3b82f6" />);
    expect(container.firstChild).toBeTruthy();
    expect(container.querySelector("[data-xcp-theme]")).toBeTruthy();
  });

  it("swatch click fires onChange with hex + ColorValue", () => {
    const onChange = vi.fn();
    render(<ColorPicker variant="github" value="#000000" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Use #B80000"));
    expect(onChange).toHaveBeenCalled();
    const [hex, color] = onChange.mock.calls[0];
    expect(hex.toLowerCase()).toBe("#b80000");
    expect(color.rgb).toEqual({ r: 184, g: 0, b: 0, a: 1 });
    expect(color.hsv.h).toBeCloseTo(0);
  });

  it("hex input updates color", () => {
    const onChange = vi.fn();
    render(<ColorPicker variant="sketch" value="#000000" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Hex color"), { target: { value: "ff0000" } });
    expect(onChange.mock.calls.at(-1)?.[0]).toBe("#ff0000");
  });

  it("presets override", () => {
    render(<ColorPicker variant="github" value="#000000" presets={["#123456"]} />);
    expect(screen.getByLabelText("Use #123456")).toBeTruthy();
  });
});

describe("theme / className / style / disabled", () => {
  it("dark theme sets dark CSS vars", () => {
    const { container } = render(<ColorPicker value="#fff" theme="dark" />);
    const root = container.querySelector("[data-xcp-theme='dark']") as HTMLElement;
    expect(root.style.getPropertyValue("--xcp-paper")).toBe("#1f2430");
  });
  it("light theme sets light CSS vars", () => {
    const { container } = render(<ColorPicker value="#fff" theme="light" />);
    const root = container.querySelector("[data-xcp-theme='light']") as HTMLElement;
    expect(root.style.getPropertyValue("--xcp-paper")).toBe("#ffffff");
  });
  it("className and style passthrough", () => {
    const { container } = render(<ColorPicker value="#fff" className="my-picker" style={{ margin: 12 }} />);
    const root = container.querySelector(".my-picker") as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.style.margin).toBe("12px");
  });
  it("disabled blocks onChange and marks aria-disabled", () => {
    const onChange = vi.fn();
    const { container } = render(<ColorPicker variant="github" value="#000" disabled onChange={onChange} />);
    expect(container.querySelector("[aria-disabled='true']")).toBeTruthy();
    const btn = screen.getByLabelText("Use #B80000") as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    fireEvent.click(btn);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("accessibility / keyboard", () => {
  it("hue slider has aria + keyboard arrows change hue", () => {
    const onChange = vi.fn();
    render(<ColorPicker variant="hue" value="#ff0000" onChange={onChange} />);
    const slider = screen.getByLabelText("Hue");
    expect(slider.getAttribute("role")).toBe("slider");
    expect(slider.getAttribute("aria-valuenow")).toBe("0");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls[0][1].hsv.h).toBe(4);
  });
  it("saturation area exposes aria value range + valuetext", () => {
    render(<ColorPicker variant="sketch" value="#3b82f6" />);
    const area = screen.getByLabelText("Saturation and brightness");
    expect(area.getAttribute("aria-valuemin")).toBe("0");
    expect(area.getAttribute("aria-valuemax")).toBe("100");
    expect(area.getAttribute("aria-valuenow")).toBe("76");
    expect(area.getAttribute("aria-valuetext")).toBe("Saturation 76%, brightness 96%");
  });
  it("hue/alpha bars expose aria min/max/valuetext", () => {
    render(<ColorPicker variant="sketch" value="#3b82f6" />);
    const hue = screen.getByLabelText("Hue");
    expect(hue.getAttribute("aria-valuemin")).toBe("0");
    expect(hue.getAttribute("aria-valuemax")).toBe("360");
    expect(hue.getAttribute("aria-valuetext")).toMatch(/degrees$/);
    const alpha = screen.getByLabelText("Opacity");
    expect(alpha.getAttribute("aria-valuemin")).toBe("0");
    expect(alpha.getAttribute("aria-valuemax")).toBe("100");
    expect(alpha.getAttribute("aria-valuetext")).toBe("100%");
  });
  it("number inputs hide native spinners via xcp-num class + style", () => {
    const { container } = render(<ColorPicker variant="sketch" value="#3b82f6" />);
    expect(container.querySelectorAll("input.xcp-num").length).toBe(4);
    expect(container.querySelector("style")?.textContent).toContain("::-webkit-inner-spin-button");
  });
  it("alpha slider keyboard changes opacity", () => {
    const onChange = vi.fn();
    render(<ColorPicker variant="alpha" value="#ff0000" onChange={onChange} />);
    fireEvent.keyDown(screen.getByLabelText("Opacity"), { key: "ArrowLeft" });
    expect(onChange.mock.calls[0][1].hsv.a).toBeCloseTo(0.98);
    expect(onChange.mock.calls[0][0]).toHaveLength(9); // 8-digit hex with alpha
  });
});

describe("ColorPickerButton", () => {
  it("opens portal dialog, Escape closes and refocuses", () => {
    render(<ColorPickerButton label="Background" value="#3b82f6" />);
    const trigger = screen.getByRole("button", { name: /Background/ });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("round shape renders circular swatch", () => {
    const { container } = render(<ColorPickerButton value="#000" shape="round" />);
    const swatch = container.querySelector("span[aria-hidden='true']") as HTMLElement;
    expect(swatch.style.borderRadius).toBe("50%");
  });
  it("disabled button cannot open", () => {
    render(<ColorPickerButton value="#000" disabled label="Bg" />);
    const trigger = screen.getByRole("button", { name: /Bg/ }) as HTMLButtonElement;
    expect(trigger.disabled).toBe(true);
    fireEvent.click(trigger);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("hidden input for forms", () => {
    const { container } = render(<ColorPickerButton value="#abcdef" name="brandColor" />);
    expect(container.querySelector("input[name='brandColor']")).toHaveProperty("value", "#abcdef");
  });
});

describe("utils", () => {
  it("parseColor hex forms", () => {
    expect(parseColor("#ff0000")).toMatchObject({ h: 0, s: 1, v: 1, a: 1 });
    expect(parseColor("#f00")).toMatchObject({ h: 0, s: 1, v: 1 });
    expect(parseColor("#ff000080")?.a).toBeCloseTo(0.5, 1);
    expect(parseColor("nope")).toBeNull();
  });
  it("hsv/rgb round trip", () => {
    expect(hsvToRgb(0, 1, 1)).toEqual([255, 0, 0]);
    expect(hsvToRgb(120, 1, 1)).toEqual([0, 255, 0]);
    expect(rgbToHsv(0, 0, 255)).toEqual({ h: 240, s: 1, v: 1 });
  });
  it("rgbaToHex with/without alpha", () => {
    expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 1 })).toBe("#ff0000");
    expect(rgbaToHex({ r: 255, g: 0, b: 0, a: 0.5 })).toBe("#ff000080");
  });
  it("mix/shades/textOn/hsl", () => {
    expect(mixColors("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(colorShades("#808080")).toHaveLength(5);
    expect(textColorOn("#ffffff")).toBe("#111");
    expect(textColorOn("#000000")).toBe("#fff");
    expect(hslToHsv(0, 1, 0.5)).toMatchObject({ h: 0, s: 1, v: 1 });
  });
});
