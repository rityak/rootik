import { type FieldsetHTMLAttributes, type Ref, useId, useState } from "react";
import { normalizedRange } from "../feedback/range";
import { useControllableState } from "../lib/controllable";
import { cx, type RkStyle } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { useFormReset } from "./form-control";
export type RangeSliderValue = readonly [number, number];
export interface RangeSliderProps
  extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "defaultValue"> {
  readonly ref?: Ref<HTMLFieldSetElement>;
  readonly value?: RangeSliderValue;
  readonly defaultValue?: RangeSliderValue;
  readonly onValueChange?: (value: RangeSliderValue) => void;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly disabled?: boolean;
  readonly lowerName?: string;
  readonly upperName?: string;
  readonly form?: string;
  readonly label?: string;
  readonly lowerLabel?: string;
  readonly upperLabel?: string;
}
export function RangeSlider({
  ref,
  value,
  defaultValue = [0, 100],
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  lowerName,
  upperName,
  form,
  label = "Range",
  lowerLabel = "Lower value",
  upperLabel = "Upper value",
  className,
  ...rest
}: RangeSliderProps) {
  const bounds = normalizedRange(0, min, max);
  const low = bounds.min,
    high = bounds.max;
  const increment = Number.isFinite(step) && step > 0 ? step : 1;
  const normalize = (entry: RangeSliderValue): RangeSliderValue => {
    const align = (n: number) => {
      const raw = Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : low;
      const quotient = (raw - low) / increment;
      const candidate = low + Math.round(quotient) * increment;
      return Math.min(
        high,
        Math.max(low, Number.isFinite(candidate) ? Number(candidate.toPrecision(12)) : raw),
      );
    };
    const a = align(entry[0]),
      b = align(entry[1]);
    return a <= b ? [a, b] : [b, a];
  };
  const state = useControllableState<RangeSliderValue>(value, defaultValue, onValueChange);
  const current = normalize(state.current);
  const [node, setNode] = useState<HTMLFieldSetElement | null>(null);
  const merged = useMergedRefs(ref, setNode);
  const id = useId();
  useFormReset(node, () => {
    const next = normalize(state.reset());
    for (const [index, input] of [
      ...(node?.querySelectorAll<HTMLInputElement>('input[type="range"]') ?? []),
    ].entries())
      input.value = String(next[index]);
  });
  return (
    <fieldset
      {...rest}
      ref={merged}
      form={form}
      disabled={disabled}
      className={cx("rk-range-slider", className)}
    >
      <legend>{label}</legend>
      <div
        className="rk-range-track"
        style={
          {
            "--rk-range-start": `${normalizedRange(current[0], low, high).ratio * 100}%`,
            "--rk-range-end": `${normalizedRange(current[1], low, high).ratio * 100}%`,
          } as RkStyle
        }
      >
        <span aria-hidden="true" />
        {([0, 1] as const).map((index) => (
          <input
            key={index === 0 ? "lower" : "upper"}
            type="range"
            id={`${id}-${index}`}
            aria-label={index === 0 ? lowerLabel : upperLabel}
            name={index === 0 ? lowerName : upperName}
            form={form}
            min={low}
            max={high}
            step={increment}
            value={current[index]}
            aria-valuemin={index === 0 ? low : current[0]}
            aria-valuemax={index === 0 ? current[1] : high}
            onChange={(event) => {
              const next = event.currentTarget.valueAsNumber;
              state.set(
                index === 0
                  ? [Math.min(next, current[1]), current[1]]
                  : [current[0], Math.max(next, current[0])],
              );
            }}
          />
        ))}
      </div>
      <output htmlFor={`${id}-0 ${id}-1`}>
        {current[0]} – {current[1]}
      </output>
    </fieldset>
  );
}
