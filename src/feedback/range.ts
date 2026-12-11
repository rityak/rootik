export type FeedbackTone = "accent" | "info" | "success" | "warning" | "danger";

export function normalizedRange(value: number, min = 0, max = 100) {
  let low = Number.isFinite(min) ? min : 0;
  let high = Number.isFinite(max) ? max : 100;
  if (low > high) [low, high] = [high, low];
  if (low === high) {
    const delta = Math.max(1, Math.abs(low) / 100);
    high = Math.min(Number.MAX_VALUE, low + delta);
    if (high === low) low -= delta;
  }
  const current = Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : low;
  const scale = Math.max(1, Math.abs(low), Math.abs(high));
  const ratio = (current / scale - low / scale) / (high / scale - low / scale);
  return { min: low, max: high, value: current, ratio };
}

export function progressRange(value?: number | null, max = 100) {
  const range = normalizedRange(value ?? 0, 0, Number.isFinite(max) && max > 0 ? max : 100);
  return { ...range, indeterminate: value == null || !Number.isFinite(value) };
}
