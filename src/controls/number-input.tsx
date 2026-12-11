import { useState } from "react";
import { useControllableState } from "../lib/controllable";
import { useMergedRefs } from "../lib/merge-refs";
import { Input, type InputProps } from "./form";
import { useFormReset, useNativeDisabled } from "./form-control";

export interface NumberInputProps
  extends Omit<InputProps, "type" | "value" | "defaultValue" | "end" | "onClear" | "min" | "max" | "step"> {
  readonly value?: number | null;
  readonly defaultValue?: number | null;
  readonly onValueChange?: (value: number | null) => void;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly unit?: string;
  readonly hideStepper?: boolean;
  readonly incrementLabel?: string;
  readonly decrementLabel?: string;
}

function finite(value: number | null): number | null {
  return value !== null && Number.isFinite(value) ? value : null;
}

export function NumberInput({
  ref,
  value,
  defaultValue = null,
  onValueChange,
  onChange,
  disabled = false,
  readOnly,
  min,
  max,
  step = 1,
  unit,
  hideStepper = false,
  incrementLabel = "Increase value",
  decrementLabel = "Decrease value",
  ...rest
}: NumberInputProps) {
  const state = useControllableState(
    value === undefined ? undefined : finite(value),
    finite(defaultValue),
    onValueChange,
  );
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs(setInput, ref);
  const inactive = useNativeDisabled(input, disabled) || readOnly;
  const [draft, setDraft] = useState<{ value: number | null; text: string } | null>(null);
  const shown = draft && Object.is(draft.value, state.current) ? draft.text : (state.current ?? "");
  useFormReset(input, () => {
    const next = state.reset();
    setDraft(null);
    if (input) input.value = next === null ? "" : String(next);
  });
  const doStep = (direction: number) => {
    if (!input || input.matches(":disabled") || readOnly) return;
    input.stepUp(direction);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus({ preventScroll: true });
  };
  return (
    <Input
      {...rest}
      ref={mergedRef}
      type="number"
      value={shown}
      disabled={disabled}
      readOnly={readOnly}
      min={min}
      max={max}
      step={step}
      onChange={(event) => {
        const node = event.currentTarget;
        if (node.validity.badInput) setDraft({ value: state.current, text: node.value });
        else {
          const next = Number.isFinite(node.valueAsNumber) ? node.valueAsNumber : null;
          setDraft({ value: next, text: node.value });
          state.set(next);
        }
        onChange?.(event);
      }}
      onClear={() => {
        setDraft(null);
        state.set(null);
      }}
      end={
        <>
          {unit ? <span className="rk-number-unit">{unit}</span> : null}
          {!hideStepper ? (
            <span className="rk-number-stepper">
              <button
                type="button"
                className="rk-input-clear"
                aria-label={decrementLabel}
                disabled={inactive}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => doStep(-1)}
              >
                −
              </button>
              <button
                type="button"
                className="rk-input-clear"
                aria-label={incrementLabel}
                disabled={inactive}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => doStep(1)}
              >
                +
              </button>
            </span>
          ) : null}
        </>
      }
    />
  );
}
