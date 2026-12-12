import type { OklchColor, RgbTuple } from "./types";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeHue(hue: number): number {
  const mod = hue % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function hueDistance(a: number, b: number): number {
  const diff = Math.abs(normalizeHue(a) - normalizeHue(b));
  return diff > 180 ? 360 - diff : diff;
}

/** Perceptually smooth OKLCH interpolation along the shortest circular hue arc. */
export function blendOklch(a: OklchColor, b: OklchColor, weight: number): OklchColor {
  const t = clamp(weight, 0, 1);
  if (t <= 0) {
    return a;
  }
  if (t >= 1) {
    return b;
  }
  const aAchromatic = a.c < 0.008;
  const bAchromatic = b.c < 0.008;
  let h: number;
  if (aAchromatic && bAchromatic) {
    h = a.h;
  } else if (aAchromatic) {
    h = b.h;
  } else if (bAchromatic) {
    h = a.h;
  } else {
    const ha = normalizeHue(a.h);
    const hb = normalizeHue(b.h);
    let delta = hb - ha;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    h = normalizeHue(ha + delta * t);
  }
  return {
    l: clamp(a.l + (b.l - a.l) * t, 0, 1),
    c: Math.max(0, a.c + (b.c - a.c) * t),
    h,
  };
}

function srgbChannelToLinear(channel255: number): number {
  const c = clamp(channel255 / 255, 0, 1);
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearToSrgbChannel(linear: number): number {
  const c = clamp(linear, 0, 1);
  const encoded = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.round(clamp(encoded, 0, 1) * 255);
}

export function srgbToOklch(r: number, g: number, b: number): OklchColor {
  const lr = srgbChannelToLinear(r);
  const lg = srgbChannelToLinear(g);
  const lb = srgbChannelToLinear(b);

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const lRoot = Math.cbrt(l);
  const mRoot = Math.cbrt(m);
  const sRoot = Math.cbrt(s);

  const L = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot;
  const a = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot;
  const bLab = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot;

  const C = Math.hypot(a, bLab);
  const H = C < 1e-5 ? 0 : normalizeHue((Math.atan2(bLab, a) * 180) / Math.PI);

  return { l: clamp(L, 0, 1), c: Math.max(0, C), h: H };
}

export function oklchToSrgb(color: OklchColor): RgbTuple {
  const rad = (normalizeHue(color.h) * Math.PI) / 180;
  const a = color.c * Math.cos(rad);
  const bLab = color.c * Math.sin(rad);

  const lRoot = color.l + 0.3963377774 * a + 0.2158037573 * bLab;
  const mRoot = color.l - 0.1055613458 * a - 0.0638541728 * bLab;
  const sRoot = color.l - 0.0894841775 * a - 1.291485548 * bLab;

  const l = lRoot * lRoot * lRoot;
  const m = mRoot * mRoot * mRoot;
  const s = sRoot * sRoot * sRoot;

  const lr = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return [linearToSrgbChannel(lr), linearToSrgbChannel(lg), linearToSrgbChannel(lb)];
}

export function parseColorToOklch(input: string | OklchColor): OklchColor {
  if (typeof input !== "string") {
    return {
      l: clamp(input.l, 0, 1),
      c: clamp(input.c, 0, 0.37),
      h: normalizeHue(input.h),
    };
  }

  const trimmed = input.trim();

  // Hex (#RGB or #RRGGBB)
  if (trimmed.startsWith("#")) {
    const raw = trimmed.slice(1);
    if (raw.length === 3) {
      const r = Number.parseInt((raw[0] ?? "0") + (raw[0] ?? "0"), 16);
      const g = Number.parseInt((raw[1] ?? "0") + (raw[1] ?? "0"), 16);
      const b = Number.parseInt((raw[2] ?? "0") + (raw[2] ?? "0"), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return srgbToOklch(r, g, b);
      }
    } else if (raw.length >= 6) {
      const r = Number.parseInt(raw.slice(0, 2), 16);
      const g = Number.parseInt(raw.slice(2, 4), 16);
      const b = Number.parseInt(raw.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return srgbToOklch(r, g, b);
      }
    }
  }

  // oklch(L C H)
  const oklchMatch = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.-]+)/i.exec(trimmed);
  if (oklchMatch) {
    const rawL = Number.parseFloat(oklchMatch[1] ?? "");
    const isPct = oklchMatch[2] === "%";
    const c = Number.parseFloat(oklchMatch[3] ?? "");
    const h = Number.parseFloat(oklchMatch[4] ?? "");
    if (Number.isFinite(rawL) && Number.isFinite(c) && Number.isFinite(h)) {
      return {
        l: clamp(isPct ? rawL / 100 : rawL, 0, 1),
        c: clamp(c, 0, 0.37),
        h: normalizeHue(h),
      };
    }
  }

  // rgb(r, g, b)
  const rgbMatch = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(trimmed);
  if (rgbMatch) {
    const r = Number.parseFloat(rgbMatch[1] ?? "");
    const g = Number.parseFloat(rgbMatch[2] ?? "");
    const b = Number.parseFloat(rgbMatch[3] ?? "");
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return srgbToOklch(r, g, b);
    }
  }

  // Safe fallback: One Dark Pro Malibu Blue
  return { l: 0.735, c: 0.128, h: 242 };
}

export function relativeLuminance(rgb: RgbTuple): number {
  const [r, g, b] = rgb;
  return 0.2126 * srgbChannelToLinear(r) + 0.7152 * srgbChannelToLinear(g) + 0.0722 * srgbChannelToLinear(b);
}

export function contrastRatio(fg: OklchColor, bg: OklchColor): number {
  const lumA = relativeLuminance(oklchToSrgb(fg));
  const lumB = relativeLuminance(oklchToSrgb(bg));
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function ensureContrast(
  fg: OklchColor,
  bg: OklchColor,
  minRatio: number,
  direction: "lighter" | "darker",
): OklchColor {
  if (contrastRatio(fg, bg) >= minRatio) {
    return fg;
  }

  let lo = direction === "lighter" ? fg.l : 0;
  let hi = direction === "lighter" ? 1 : fg.l;
  let best: OklchColor = { ...fg, l: direction === "lighter" ? 0.98 : 0.08 };

  for (let step = 0; step < 14; step += 1) {
    const mid = (lo + hi) / 2;
    const candidate: OklchColor = {
      l: mid,
      // Gently taper chroma near lightness extremes to remain in gamut
      c: mid > 0.92 || mid < 0.14 ? Math.min(fg.c, 0.06) : fg.c,
      h: fg.h,
    };

    if (contrastRatio(candidate, bg) >= minRatio) {
      best = candidate;
      if (direction === "lighter") {
        hi = mid;
      } else {
        lo = mid;
      }
    } else if (direction === "lighter") {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return best;
}

export function formatOklch(color: OklchColor, alpha?: number): string {
  const l = Number(clamp(color.l, 0, 1).toFixed(4));
  const c = Number(clamp(color.c, 0, 0.37).toFixed(4));
  const h = Number(normalizeHue(color.h).toFixed(1));
  if (alpha !== undefined && alpha < 1) {
    const a = Number(clamp(alpha, 0, 1).toFixed(3));
    return `oklch(${l} ${c} ${h} / ${a})`;
  }
  return `oklch(${l} ${c} ${h})`;
}
