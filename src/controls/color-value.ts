import { clamp, formatOklch, normalizeHue, oklchToSrgb, srgbToOklch } from "../theme/color";
import type { OklchColor } from "../theme/types";

export interface ColorValue extends OklchColor {
  readonly alpha: number;
}
export const emptyColorSeed: ColorValue = { l: 0.735, c: 0.128, h: 242, alpha: 1 };
/** Private editor normalization, matching the existing formatter's precision and bounds. */
export function normalizedColor(value: ColorValue | null): ColorValue | null {
  if (!value || ![value.l, value.c, value.h, value.alpha].every(Number.isFinite)) return null;
  return {
    l: Number(clamp(value.l, 0, 1).toFixed(4)),
    c: Number(clamp(value.c, 0, 0.37).toFixed(4)),
    h: normalizeHue(Number(normalizeHue(value.h).toFixed(1))),
    alpha: Number(clamp(value.alpha, 0, 1).toFixed(3)),
  };
}
export function colorText(value: ColorValue | null): string {
  return value ? formatOklch(value, value.alpha) : "";
}
export function colorHex(value: ColorValue): string {
  return `#${oklchToSrgb(value)
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}
const numberPattern = "[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?";
const scalarPattern = new RegExp(`^(${numberPattern})(%?)$`);
function scalar(input: string, percentScale: number): number | null {
  const match = scalarPattern.exec(input.trim());
  if (!match) return null;
  const n = Number(match[1]);
  if (!Number.isFinite(n)) return null;
  return match[2] ? (n * percentScale) / 100 : n;
}
function hue(input: string): number | null {
  const match = new RegExp(`^(${numberPattern})(deg|turn|rad)?$`, "i").exec(input);
  if (!match) return null;
  const n = Number(match[1]);
  if (!Number.isFinite(n)) return null;
  const result =
    n * (match[2]?.toLowerCase() === "turn" ? 360 : match[2]?.toLowerCase() === "rad" ? 180 / Math.PI : 1);
  return Number.isFinite(result) ? result : null;
}
/** An intentionally strict subset, independent of the theme parser's safe fallback. */
export function parsedColor(input: string | ColorValue): ColorValue | null {
  if (typeof input !== "string") return normalizedColor(input);
  const text = input.trim();
  if (text.toLowerCase() === "transparent") return { l: 0, c: 0, h: 0, alpha: 0 };
  const hex = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.exec(text);
  if (hex) {
    const raw = hex[1] ?? "";
    const full = raw.length < 5 ? [...raw].map((c) => c + c).join("") : raw;
    const rgb = [0, 2, 4].map((index) => Number.parseInt(full.slice(index, index + 2), 16));
    return normalizedColor({
      ...srgbToOklch(rgb[0] ?? 0, rgb[1] ?? 0, rgb[2] ?? 0),
      alpha: full.length === 8 ? Number.parseInt(full.slice(6), 16) / 255 : 1,
    });
  }
  const match = /^(rgb|rgba|oklch)\(([^()]*)\)$/i.exec(text);
  if (!match) return null;
  const kind = match[1]?.toLowerCase(),
    body = match[2]?.trim() ?? "";
  let parts: string[],
    alphaText = "1";
  if (body.includes(",")) {
    if (kind === "oklch" || body.includes("/")) return null;
    parts = body.split(",").map((part) => part.trim());
    if (parts.length === 4) alphaText = parts.pop() ?? "";
  } else {
    const sections = body.split("/");
    if (sections.length > 2) return null;
    parts = (sections[0]?.trim() ?? "").split(/\s+/);
    if (sections.length === 2) alphaText = sections[1]?.trim() ?? "";
  }
  if (parts.length !== 3) return null;
  const alpha = scalar(alphaText, 1);
  if (alpha === null || alpha < 0 || alpha > 1) return null;
  if (kind === "oklch") {
    const l = scalar(parts[0] ?? "", 1),
      c = scalar(parts[1] ?? "", 0.4),
      h = hue(parts[2] ?? "");
    if (l === null || c === null || h === null || l < 0 || l > 1 || c < 0 || c > 0.37) return null;
    return normalizedColor({ l, c, h, alpha });
  }
  const rgb = parts.map((part) => scalar(part, 255));
  if (rgb.some((n) => n === null || n < 0 || n > 255)) return null;
  return normalizedColor({ ...srgbToOklch(rgb[0] ?? 0, rgb[1] ?? 0, rgb[2] ?? 0), alpha });
}
