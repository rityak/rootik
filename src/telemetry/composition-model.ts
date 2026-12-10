import type { TelemetryTone } from "./sparkline";

export interface CompositionChartItem {
  readonly id: string;
  readonly label: string;
  readonly value: number | null;
  readonly tone?: TelemetryTone;
}

/** A missing quantity never becomes a valid zero or an absolute value. */
export function compositionSample(value: number | null | undefined): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
}

/** Divide before summing so finite input quantities cannot overflow their total. */
export function compositionShares(items: readonly Pick<CompositionChartItem, "value">[]): number[] {
  let maximum = 0;
  for (const item of items) maximum = Math.max(maximum, compositionSample(item.value) ?? 0);
  if (!maximum) return items.map(() => 0);
  const weights = items.map((item) => (compositionSample(item.value) ?? 0) / maximum);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight) => weight / total);
}

export function compositionInteger(value: number, fallback: number, maximum: number): number {
  return Number.isFinite(value) ? Math.min(maximum, Math.max(1, Math.floor(value))) : fallback;
}

/** Largest remainder, with input order breaking ties; quantities stay untouched. */
export function compositionAllocation(shares: readonly number[], cellCount: number): number[] {
  const allocation = shares.map(() => 0);
  const candidates: { index: number; remainder: number }[] = [];
  let assigned = 0;
  for (let index = 0; index < shares.length; index += 1) {
    const share = shares[index] ?? 0;
    if (!(share > 0) || !Number.isFinite(share)) continue;
    const quota = share * cellCount;
    const floor = Math.floor(quota);
    const count = Math.min(cellCount - assigned, Math.max(0, floor));
    allocation[index] = count;
    assigned += count;
    candidates.push({ index, remainder: quota - floor });
  }
  candidates.sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  if (!candidates.length) return allocation;
  for (let position = 0; assigned < cellCount; position += 1, assigned += 1) {
    const candidate = candidates[position % candidates.length];
    if (candidate) allocation[candidate.index] = (allocation[candidate.index] ?? 0) + 1;
  }
  return allocation;
}

function circlePoint(ratio: number, radius: number): string {
  const angle = ratio * Math.PI * 2 - Math.PI / 2;
  return `${50 + Math.cos(angle) * radius} ${50 + Math.sin(angle) * radius}`;
}

/** Static ring sectors; a complete ring needs two arcs per circumference. */
export function compositionRingPath(start: number, end: number, thickness: number): string {
  const outer = 48;
  const inner = outer - thickness;
  if (!(end > start)) return "";
  if (end - start >= 1) {
    return `M 50 2 A ${outer} ${outer} 0 1 1 50 98 A ${outer} ${outer} 0 1 1 50 2 Z M 50 ${50 - inner} A ${inner} ${inner} 0 1 0 50 ${50 + inner} A ${inner} ${inner} 0 1 0 50 ${50 - inner} Z`;
  }
  const large = end - start > 0.5 ? 1 : 0;
  return `M ${circlePoint(start, outer)} A ${outer} ${outer} 0 ${large} 1 ${circlePoint(end, outer)} L ${circlePoint(end, inner)} A ${inner} ${inner} 0 ${large} 0 ${circlePoint(start, inner)} Z`;
}
