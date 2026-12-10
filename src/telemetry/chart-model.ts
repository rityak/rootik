import { computeBounds } from "./path";
import type { TelemetryTone } from "./sparkline";
export type ChartCurve = "linear" | "smooth" | "step";
export const chartTones: readonly TelemetryTone[] = [
  "accent",
  "secondary",
  "tertiary",
  "warning",
  "success",
  "danger",
];
export const chartTone = (index: number): TelemetryTone => chartTones[index % chartTones.length] ?? "accent";
export function formatChartValue(value: number): string {
  return Math.abs(value) >= 100 ? String(Math.round(value)) : String(Math.round(value * 10) / 10);
}
export function sampleAt(
  data: readonly (number | null | undefined)[],
  index: number | null,
): number | undefined {
  const sample = index === null ? undefined : data[index];
  return typeof sample === "number" && Number.isFinite(sample) ? sample : undefined;
}
export function chartRatio(value: number, min: number, max: number): number {
  const scale = Math.max(Math.abs(min), Math.abs(max)) || 1;
  const span = max / scale - min / scale;
  return span > 0 ? Math.max(0, Math.min(1, (value / scale - min / scale) / span)) : 0.5;
}
export function chartBounds(
  arrays: readonly (readonly (number | null | undefined)[])[],
  min?: number,
  max?: number,
  zero = false,
) {
  const values = arrays.map((values) => values.map((value) => value ?? Number.NaN));
  return computeBounds(zero ? [...values, [0]] : values, min, max);
}
export function shortenAxisLabel(text: string, width: number, fontSize: number): string {
  const characters = Array.from(text),
    limit = Math.max(1, Math.floor(width / (fontSize * 0.62)));
  return characters.length > limit ? `${characters.slice(0, Math.max(0, limit - 1)).join("")}…` : text;
}
