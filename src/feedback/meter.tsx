import type { MeterHTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";
import { type FeedbackTone, normalizedRange } from "./range";

export interface MeterProps
  extends Omit<MeterHTMLAttributes<HTMLMeterElement>, "value" | "min" | "max" | "children"> {
  readonly ref?: Ref<HTMLMeterElement>;
  readonly value: number;
  readonly min?: number;
  readonly max?: number;
  readonly label?: string;
  readonly tone?: FeedbackTone;
}
export function Meter({
  ref,
  value,
  min,
  max,
  low,
  high,
  optimum,
  label,
  tone = "accent",
  className,
  ...rest
}: MeterProps) {
  const range = normalizedRange(value, min, max);
  const limit = (entry: number | undefined) =>
    entry === undefined || !Number.isFinite(entry)
      ? undefined
      : Math.min(range.max, Math.max(range.min, entry));
  const lower = limit(low);
  const upper = limit(high);
  return (
    <meter
      ref={ref}
      className={cx("rk-meter rk-feedback-tone", className)}
      data-rk-tone={tone}
      min={range.min}
      max={range.max}
      value={range.value}
      low={lower === undefined ? undefined : Math.min(lower, upper ?? range.max)}
      high={upper === undefined ? undefined : Math.max(upper, lower ?? range.min)}
      optimum={limit(optimum)}
      aria-label={label}
      {...rest}
    />
  );
}
