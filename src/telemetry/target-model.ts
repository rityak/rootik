import { chartBounds, chartRatio } from "./chart-model";

export function finiteTarget(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Geometry clamps independently of the original measurement/target text. */
export function targetScale(value: number | null, min = 0, max = 100, target?: number | null) {
  const bounds = chartBounds([], Number.isFinite(min) ? min : 0, Number.isFinite(max) ? max : 100);
  const hasValue = finiteTarget(value),
    hasTarget = finiteTarget(target);
  const clamp = (entry: number) => Math.min(bounds.max, Math.max(bounds.min, entry));
  return {
    ...bounds,
    hasValue,
    hasTarget,
    value: hasValue ? clamp(value) : undefined,
    ratio: hasValue ? chartRatio(value, bounds.min, bounds.max) : undefined,
    targetRatio: hasTarget ? chartRatio(target, bounds.min, bounds.max) : undefined,
    clamped: hasValue && clamp(value) !== value,
    targetClamped: hasTarget && clamp(target) !== target,
  };
}

export function targetText(
  value: number | null | undefined,
  formatValue: (value: number) => string,
  unit: string | undefined,
  missingLabel: string,
) {
  return finiteTarget(value) ? `${formatValue(value)}${unit ? ` ${unit}` : ""}` : missingLabel;
}

/** Fixed radial geometry avoids DOM reads and remains deterministic on the server. */
export function gaugePoint(ratio: number, radius: number) {
  const angle = Math.PI * (1 - ratio);
  return { x: 120 + radius * Math.cos(angle), y: 120 - radius * Math.sin(angle) };
}
