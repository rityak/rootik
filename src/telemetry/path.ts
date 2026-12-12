export interface SvgPoint {
  readonly x: number;
  readonly y: number;
  readonly value: number;
}

export interface PlotBox {
  readonly width: number;
  readonly height: number;
  readonly padLeft?: number;
  readonly padRight?: number;
  readonly padTop?: number;
  readonly padBottom?: number;
  readonly min: number;
  readonly max: number;
  /** Shared sample domain for multiple series; shorter series stop at their last index. */
  readonly domainLength?: number;
}

function r(n: number): string {
  return Number(n.toFixed(2)).toString();
}

export function computeBounds(
  arrays: readonly (readonly number[])[],
  explicitMin?: number,
  explicitMax?: number,
): { readonly min: number; readonly max: number } {
  let lo = Number.POSITIVE_INFINITY;
  let hi = Number.NEGATIVE_INFINITY;
  for (const arr of arrays) {
    for (const v of arr) {
      if (Number.isFinite(v)) {
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    }
  }
  let min = explicitMin !== undefined && Number.isFinite(explicitMin) ? explicitMin : lo;
  let max = explicitMax !== undefined && Number.isFinite(explicitMax) ? explicitMax : hi;
  if (!Number.isFinite(min)) min = Number.isFinite(max) ? Math.min(0, max) : 0;
  if (!Number.isFinite(max)) max = Math.max(1, min);
  if (max < min) [min, max] = [max, min];
  if (max === min) {
    const delta = Math.max(1, Math.abs(min) * 0.01);
    max = Math.min(Number.MAX_VALUE, min + delta);
    if (max === min) min = Math.max(-Number.MAX_VALUE, min - delta);
  }
  return { min, max };
}

export function mapSeriesToPoints(values: readonly number[], box: PlotBox): readonly SvgPoint[] {
  const count = values.length;
  if (count === 0) {
    return [];
  }
  const padL = box.padLeft ?? 0;
  const padR = box.padRight ?? 0;
  const padT = box.padTop ?? 0;
  const padB = box.padBottom ?? 0;
  const plotW = Math.max(1, box.width - padL - padR);
  const plotH = Math.max(1, box.height - padT - padB);
  // Dividing before subtraction avoids Infinity when finite bounds straddle ±MAX_VALUE.
  const scale = Math.max(1, Math.abs(box.min), Math.abs(box.max));
  const span = box.max / scale - box.min / scale;
  const normalize = (value: number) => (span > 0 ? (value / scale - box.min / scale) / span : 0.5);

  if (count === 1 && box.domainLength === undefined) {
    const raw = values[0] ?? box.min;
    const v = Number.isFinite(raw) ? raw : box.min;
    const norm = normalize(v);
    const y = padT + (1 - Math.min(1, Math.max(0, norm))) * plotH;
    return [
      { x: padL, y, value: v },
      { x: padL + plotW, y, value: v },
    ];
  }

  return values.map((raw, i) => {
    const v = Number.isFinite(raw) ? raw : box.min;
    const x = padL + (i / Math.max(1, (box.domainLength ?? count) - 1)) * plotW;
    const norm = normalize(v);
    const y = padT + (1 - Math.min(1, Math.max(0, norm))) * plotH;
    return { x, y, value: v };
  });
}

// A shared slope keeps adjacent segments tangent. The harmonic mean limits
// the slope to twice the smaller secant, so the curve cannot overshoot either end.
function tangent(before: number, after: number): number {
  if (before === 0 || after === 0 || Math.sign(before) !== Math.sign(after)) return 0;
  return 2 / (1 / before + 1 / after);
}

function slope(a: SvgPoint, b: SvgPoint): number {
  return b.x > a.x ? (b.y - a.y) / (b.x - a.x) : 0;
}

/** Monotone cubic interpolation through the measured samples. */
export function buildBezierLine(points: readonly SvgPoint[]): string {
  const first = points[0];
  if (!first) return "";
  let d = `M ${r(first.x)} ${r(first.y)}`;
  let left = points[1] ? slope(first, points[1]) : 0;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (!prev || !curr) continue;
    const next = points[i + 1];
    const segment = slope(prev, curr);
    const right = next ? tangent(segment, slope(curr, next)) : segment;
    const dx = (curr.x - prev.x) / 3;
    d += ` C ${r(prev.x + dx)} ${r(prev.y + left * dx)}, ${r(curr.x - dx)} ${r(curr.y - right * dx)}, ${r(curr.x)} ${r(curr.y)}`;
    left = right;
  }
  return d;
}

/** Closed area path underneath a cubic Bezier curve down to `baselineY`. */
export function buildBezierArea(points: readonly SvgPoint[], baselineY: number): string {
  const line = buildBezierLine(points);
  if (!line || points.length === 0) {
    return "";
  }
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) {
    return "";
  }
  return `${line} L ${r(last.x)} ${r(baselineY)} L ${r(first.x)} ${r(baselineY)} Z`;
}

/** Piecewise data-preserving curves; callers split missing samples into separate segments. */
export function buildCurveLine(points: readonly SvgPoint[], curve: "linear" | "smooth" | "step"): string {
  if (curve === "smooth") return buildBezierLine(points);
  const first = points[0];
  if (!first) return "";
  let path = `M ${r(first.x)} ${r(first.y)}`;
  for (const point of points.slice(1))
    path += curve === "step" ? ` H ${r(point.x)} V ${r(point.y)}` : ` L ${r(point.x)} ${r(point.y)}`;
  return path;
}
export function buildCurveArea(
  points: readonly SvgPoint[],
  baseline: number,
  curve: "linear" | "smooth" | "step",
): string {
  const first = points[0],
    last = points.at(-1),
    line = buildCurveLine(points, curve);
  return first && last && line
    ? `${line} L ${r(last.x)} ${r(baseline)} L ${r(first.x)} ${r(baseline)} Z`
    : "";
}
