import { type ReactNode, useEffect, useState } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Callout } from "../typography/callout";
import { ColorPreview } from "./color-preview";
import { type ColorValue, parsedColor } from "./color-value";
import { useFormReset } from "./form-control";
import { type ChoiceOption, Radio, RadioGroup, type RadioGroupProps } from "./radio";
export interface ColorSwatchOption<T extends string = string> extends ChoiceOption<T> {
  readonly color: ColorValue | string;
}
export interface ColorSwatchesProps<T extends string = string> extends Omit<RadioGroupProps<T>, "options"> {
  readonly options: readonly ColorSwatchOption<T>[];
  readonly renderOption?: (option: ColorSwatchOption<T>) => ReactNode;
  readonly invalidColorLabel?: string;
  readonly invalidDataLabel?: string;
  readonly requiredLabel?: string;
  readonly emptyLabel?: string;
}
export function ColorSwatches<T extends string = string>({
  ref,
  options,
  value,
  defaultValue = null,
  onValueChange,
  required,
  className,
  renderOption,
  invalidColorLabel = "Invalid color",
  invalidDataLabel = "Swatch IDs must be unique",
  requiredLabel = "Choose an available color",
  emptyLabel = "No colors available",
  ...rest
}: ColorSwatchesProps<T>) {
  const state = useControllableState<T | null>(value, defaultValue, (next) => {
    if (next !== null) onValueChange?.(next);
  });
  const [node, setNode] = useState<HTMLFieldSetElement | null>(null);
  const merged = useMergedRefs(ref, setNode);
  const validIds = uniqueIds(options.map((option) => option.value));
  const rows = validIds ? options.map((option) => ({ option, color: parsedColor(option.color) })) : [];
  const chosen = rows.find((row) => row.option.value === state.current && row.color && !row.option.disabled);
  useEffect(() => {
    const inputs = [...(node?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? [])];
    for (const input of inputs) input.setCustomValidity("");
    inputs
      .find((input) => !input.matches(":disabled"))
      ?.setCustomValidity(required && !chosen ? (validIds ? requiredLabel : invalidDataLabel) : "");
  });
  useFormReset(node, () => {
    const next = state.reset();
    for (const input of node?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? [])
      input.checked = input.dataset.rkUnavailable === "true" ? false : input.value === next;
  });
  return (
    <RadioGroup
      {...rest}
      ref={merged}
      className={cx("rk-color-swatches", className)}
      required={required}
      value={state.current}
      onValueChange={state.set}
      aria-invalid={rest["aria-invalid"] || !validIds || undefined}
      description={
        required && !rows.some((row) => row.color && !row.option.disabled) ? (
          <>
            {!validIds ? (
              <Callout role="alert" tone="danger">
                {invalidDataLabel}
              </Callout>
            ) : (
              rest.description
            )}
            <Radio
              name={rest.name}
              form={rest.form}
              checked={false}
              required
              value=""
              aria-disabled="true"
              data-rk-unavailable="true"
              label={emptyLabel}
              className="rk-color-unavailable"
              onChange={() => {}}
              onClick={(event) => event.preventDefault()}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") event.preventDefault();
              }}
            />
          </>
        ) : !validIds ? (
          <Callout role="alert" tone="danger">
            {invalidDataLabel}
          </Callout>
        ) : options.length ? (
          rest.description
        ) : (
          emptyLabel
        )
      }
      options={rows.map(({ option, color }) => ({
        ...option,
        disabled: option.disabled || !color,
        label: (
          <span className="rk-color-swatch-copy">
            <ColorPreview value={color} />
            <span>{renderOption?.(option) ?? option.label}</span>
          </span>
        ),
        description: color ? (
          option.description
        ) : (
          <>
            {option.description} <span>{invalidColorLabel}</span>
          </>
        ),
      }))}
    />
  );
}
