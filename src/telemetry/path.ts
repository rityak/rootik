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
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
    return { min: explicitMin ?? 0, max: explicitMax ?? 1 };
  }
  const min = explicitMin ?? lo;
  const max = explicitMax ?? hi;
  if (max <= min) {
    return { min, max: min + 1 };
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
  const span = Math.max(1e-6, box.max - box.min);

  if (count === 1) {
    const raw = values[0] ?? box.min;
    const v = Number.isFinite(raw) ? raw : box.min;
    const norm = (v - box.min) / span;
    const y = padT + (1 - Math.min(1, Math.max(0, norm))) * plotH;
    return [
      { x: padL, y, value: v },
      { x: padL + plotW, y, value: v },
    ];
  }

  return values.map((raw, i) => {
    const v = Number.isFinite(raw) ? raw : box.min;
    const x = padL + (i / (count - 1)) * plotW;
    const norm = (v - box.min) / span;
    const y = padT + (1 - Math.min(1, Math.max(0, norm))) * plotH;
    return { x, y, value: v };
  });
}

/** Smooth horizontal-tangent cubic Bezier curve (`C midX,y0 midX,y1 x1,y1`). */
export function buildBezierLine(points: readonly SvgPoint[]): string {
  if (points.length === 0) {
    return "";
  }
  const first = points[0];
  if (!first) {
    return "";
  }
  let d = `M ${r(first.x)} ${r(first.y)}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (!prev || !curr) {
      continue;
    }
    const midX = (prev.x + curr.x) / 2;
    d += ` C ${r(midX)} ${r(prev.y)}, ${r(midX)} ${r(curr.y)}, ${r(curr.x)} ${r(curr.y)}`;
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
