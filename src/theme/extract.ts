import { blendOklch, clamp, hueDistance, normalizeHue, parseColorToOklch, srgbToOklch } from "./color";
import { createTheme } from "./presets";
import type { AmbientColorInput, CreateThemeOptions, OklchColor, RootikTheme } from "./types";

export interface ExtractThemeOptions extends CreateThemeOptions {
  readonly name?: string;
  /** Optional external color that harmonizes with the extracted image palette */
  readonly influenceColor?: AmbientColorInput;
  /** Strength of external color influence on the extracted gradient (0..1, default 0.35) */
  readonly influenceWeight?: number;
}

export type ThemeImageSource = string | Blob | HTMLImageElement | ImageBitmap;

interface HueBucket {
  weight: number;
  sumL: number;
  sumC: number;
  sumSin: number;
  sumCos: number;
  count: number;
}

const BUCKET_COUNT = 36;
const SAMPLE_SIZE = 64;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image for theme extraction"));
    img.src = src;
  });
}

async function resolveDrawable(
  source: ThemeImageSource,
): Promise<{ drawable: HTMLImageElement | ImageBitmap; cleanup?: () => void }> {
  if (typeof source === "string") {
    const img = await loadImageElement(source);
    return { drawable: img };
  }
  if (source instanceof Blob) {
    const objectUrl = URL.createObjectURL(source);
    try {
      const img = await loadImageElement(objectUrl);
      return { drawable: img, cleanup: () => URL.revokeObjectURL(objectUrl) };
    } catch (error) {
      URL.revokeObjectURL(objectUrl);
      throw error;
    }
  }
  return { drawable: source };
}

function bucketToOklch(bucket: HueBucket): OklchColor {
  const avgL = bucket.sumL / bucket.weight;
  const avgC = bucket.sumC / bucket.weight;
  const avgH = normalizeHue((Math.atan2(bucket.sumSin, bucket.sumCos) * 180) / Math.PI);
  return { l: avgL, c: avgC, h: avgH };
}

export function extractThemeFromPixels(
  data: Uint8ClampedArray,
  options: ExtractThemeOptions = {},
): RootikTheme {
  const buckets: HueBucket[] = Array.from({ length: BUCKET_COUNT }, () => ({
    weight: 0,
    sumL: 0,
    sumC: 0,
    sumSin: 0,
    sumCos: 0,
    count: 0,
  }));

  let neutralSin = 0;
  let neutralCos = 0;
  let neutralWeight = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3] ?? 255;
    if (a < 128) {
      continue;
    }

    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    const oklch = srgbToOklch(r, g, b);

    const rad = (oklch.h * Math.PI) / 180;
    if (oklch.c > 0.015) {
      const nw = oklch.c * (1 - Math.abs(oklch.l - 0.5));
      neutralSin += Math.sin(rad) * nw;
      neutralCos += Math.cos(rad) * nw;
      neutralWeight += nw;
    }

    // Ignore near-black, near-white, and desaturated noise for accent selection
    if (oklch.l < 0.18 || oklch.l > 0.92 || oklch.c < 0.04) {
      continue;
    }

    const idx = Math.floor((normalizeHue(oklch.h) / 360) * BUCKET_COUNT) % BUCKET_COUNT;
    const bucket = buckets[idx];
    if (!bucket) {
      continue;
    }

    // Favor vibrant mid-tone pixels (similar to Material You / Noctalia scoring)
    const lightnessScore = 1 - Math.abs(oklch.l - 0.62) * 1.1;
    const score = Math.max(0.05, oklch.c * oklch.c * 14 * Math.max(0.2, lightnessScore));

    bucket.weight += score;
    bucket.sumL += oklch.l * score;
    bucket.sumC += oklch.c * score;
    bucket.sumSin += Math.sin(rad) * score;
    bucket.sumCos += Math.cos(rad) * score;
    bucket.count += 1;
  }

  const ranked = buckets.filter((b) => b.count > 0 && b.weight > 0).sort((a, b) => b.weight - a.weight);

  const primaryBucket = ranked[0];
  const primary: OklchColor = primaryBucket ? bucketToOklch(primaryBucket) : { l: 0.735, c: 0.128, h: 242 };

  let secondary: OklchColor | undefined;
  let tertiary: OklchColor | undefined;

  for (let i = 1; i < ranked.length; i += 1) {
    const candidateBucket = ranked[i];
    if (!candidateBucket) {
      continue;
    }
    const candidate = bucketToOklch(candidateBucket);
    if (!secondary && hueDistance(candidate.h, primary.h) >= 34) {
      secondary = candidate;
      continue;
    }
    if (
      secondary &&
      !tertiary &&
      hueDistance(candidate.h, primary.h) >= 34 &&
      hueDistance(candidate.h, secondary.h) >= 34
    ) {
      tertiary = candidate;
      break;
    }
  }

  const neutralHue =
    neutralWeight > 0 ? normalizeHue((Math.atan2(neutralSin, neutralCos) * 180) / Math.PI) : primary.h;

  const neutralChroma = clamp(primary.c * 0.1, 0.008, 0.017);

  // Synthesize harmonious secondary/tertiary lobes when an image is mostly monochromatic
  let resolvedPrimary = primary;
  let resolvedSecondary: OklchColor = secondary ?? {
    l: clamp(primary.l, 0.56, 0.78),
    c: clamp(primary.c * 0.86, 0.08, 0.155),
    h: normalizeHue(primary.h - 36),
  };
  let resolvedTertiary: OklchColor = tertiary ?? {
    l: clamp(primary.l, 0.56, 0.78),
    c: clamp(primary.c * 0.9, 0.085, 0.16),
    h: normalizeHue(primary.h + 58),
  };

  if (options.influenceColor !== undefined) {
    const ext = parseColorToOklch(options.influenceColor);
    const weight = clamp(options.influenceWeight ?? 0.35, 0, 1);
    resolvedPrimary = blendOklch(resolvedPrimary, ext, weight * 0.65);
    resolvedSecondary = blendOklch(resolvedSecondary, ext, weight);
    resolvedTertiary = blendOklch(resolvedTertiary, ext, weight * 0.45);
  }

  return createTheme(
    {
      name: options.name ?? "Wallpaper",
      primary: resolvedPrimary,
      secondary: resolvedSecondary,
      tertiary: resolvedTertiary,
      neutralHue,
      neutralChroma,
      hairlineHue: neutralHue,
      hairlineChroma: clamp(neutralChroma * 2.4, 0.015, 0.045),
    },
    {
      mode: options.mode,
      pureBlack: options.pureBlack,
    },
  );
}

/**
 * Extracts a contrast-safe OKLCH Rootik theme from any wallpaper image in runtime JS (zero dependencies).
 */
export async function extractThemeFromImage(
  source: ThemeImageSource,
  options: ExtractThemeOptions = {},
): Promise<RootikTheme> {
  if (typeof document === "undefined") {
    throw new Error("extractThemeFromImage requires a browser/WebView DOM environment");
  }

  const { drawable, cleanup } = await resolveDrawable(source);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = SAMPLE_SIZE;
    canvas.height = SAMPLE_SIZE;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable for theme extraction");
    }

    ctx.drawImage(drawable, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const { data } = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    return extractThemeFromPixels(data, options);
  } finally {
    cleanup?.();
  }
}
