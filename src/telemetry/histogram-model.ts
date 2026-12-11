export interface HistogramBin {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  readonly closed: boolean;
  readonly count: number;
}
export interface HistogramModel {
  readonly valid: boolean;
  readonly bins: readonly HistogramBin[];
  readonly sampleBins: readonly (number | null)[];
  readonly included: number;
  readonly singleton: boolean;
}

export function finiteNumeric(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Scaled interpolation avoids overflow and retains tiny representable domains. */
export function interpolateNumeric(min: number, max: number, ratio: number): number {
  if (ratio <= 0) return min;
  if (ratio >= 1) return max;
  const span = max - min;
  if (Number.isFinite(span)) return Math.min(max, Math.max(min, min + span * ratio));
  const scale = Math.max(Math.abs(min), Math.abs(max)) || 1;
  return Math.min(max, Math.max(min, ((min / scale) * (1 - ratio) + (max / scale) * ratio) * scale));
}

export function histogramBins(
  data: readonly (number | null)[],
  binCount = 10,
  binEdges?: readonly number[],
): HistogramModel {
  const empty = (valid = true): HistogramModel => ({
    valid,
    bins: [],
    sampleBins: data.map(() => null),
    included: 0,
    singleton: false,
  });
  let edges: readonly number[];
  let singleton = false;
  if (binEdges !== undefined) {
    if (
      binEdges.length < 2 ||
      binEdges.some(
        (edge, index) => !Number.isFinite(edge) || (index > 0 && !(edge > (binEdges[index - 1] ?? edge))),
      )
    )
      return empty(false);
    edges = binEdges;
  } else {
    let min = Infinity,
      max = -Infinity;
    for (const value of data)
      if (finiteNumeric(value)) {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    if (!Number.isFinite(min)) return empty();
    singleton = min === max;
    if (singleton) edges = [min, max];
    else {
      const count = Number.isFinite(binCount) ? Math.min(100, Math.max(1, Math.floor(binCount))) : 10;
      const generated = [min];
      for (let index = 1; index < count; index += 1) {
        const edge = interpolateNumeric(min, max, index / count);
        if (edge > (generated.at(-1) ?? min) && edge < max) generated.push(edge);
      }
      generated.push(max);
      edges = generated;
    }
  }
  const first = edges[0] ?? 0,
    last = edges.at(-1) ?? first;
  const counts = Array.from({ length: edges.length - 1 }, () => 0);
  const sampleBins = data.map((value) => {
    if (!finiteNumeric(value) || value < first || value > last) return null;
    let low = 0,
      high = edges.length - 1;
    if (!singleton && value !== last)
      while (low + 1 < high) {
        const mid = Math.floor((low + high) / 2);
        if (value >= (edges[mid] ?? last)) low = mid;
        else high = mid;
      }
    const index = value === last ? counts.length - 1 : low;
    counts[index] = (counts[index] ?? 0) + 1;
    return index;
  });
  return {
    valid: true,
    singleton,
    included: counts.reduce((total, count) => total + count, 0),
    sampleBins,
    bins: counts.map((count, index) => {
      const from = edges[index] ?? first,
        to = edges[index + 1] ?? last,
        closed = index === counts.length - 1;
      return {
        id: `hist:${String(from)}:${String(to)}:${closed ? "closed" : "open"}`,
        from,
        to,
        closed,
        count,
      };
    }),
  };
}
