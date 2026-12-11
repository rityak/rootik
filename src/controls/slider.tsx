import { type InputHTMLAttributes, type Ref, useState } from "react";
import { cx, type RkStyle } from "../lib/cx";

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  readonly ref?: Ref<HTMLInputElement>;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly value?: number;
  readonly defaultValue?: number;
  readonly onValueChange?: (value: number) => void;
  readonly size?: "sm" | "md";
}

function toNumeric(val: number | string | readonly string[] | undefined, fallback: number): number {
  if (typeof val === "number" && Number.isFinite(val)) {
    return val;
  }
  const parsed = Number(val);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function Slider({
  ref,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  onChange,
  size = "sm",
  disabled = false,
  className,
  style,
  ...rest
}: SliderProps) {
  const initial = toNumeric(defaultValue, min);
  const [internal, setInternal] = useState(initial);
  const current = value !== undefined ? value : internal;
  const span = max - min;
  const pct = span > 0 ? Math.min(100, Math.max(0, ((current - min) / span) * 100)) : 0;

  const mergedStyle: RkStyle = {
    "--rk-slider-pct": `${pct}%`,
    ...style,
  };

  return (
    <input
      ref={ref}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value !== undefined ? value : undefined}
      defaultValue={value === undefined ? initial : undefined}
      disabled={disabled}
      className={cx("rk-slider", className)}
      data-rk-size={size === "sm" ? undefined : size}
      style={mergedStyle}
      onChange={(e) => {
        const next = Number(e.currentTarget.value);
        if (value === undefined) {
          setInternal(next);
        }
        onChange?.(e);
        onValueChange?.(next);
      }}
      {...rest}
    />
  );
}
