import { type ReactNode, useState } from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Checkbox, type CheckboxVariant } from "./checkbox";
import { Fieldset, type FieldsetProps } from "./fieldset";
import { useFormReset } from "./form-control";
import type { ChoiceOption } from "./radio";

export interface CheckboxGroupProps<T extends string = string>
  extends Omit<FieldsetProps, "children" | "onChange" | "defaultValue" | "legend"> {
  readonly label?: ReactNode;
  readonly options: readonly ChoiceOption<T>[];
  readonly value?: readonly T[];
  readonly defaultValue?: readonly T[];
  readonly onValueChange?: (value: T[]) => void;
  readonly required?: boolean;
  readonly orientation?: "vertical" | "horizontal";
  readonly variant?: CheckboxVariant;
  readonly size?: "sm" | "md";
}

const EMPTY: readonly never[] = [];

export function CheckboxGroup<T extends string = string>({
  ref,
  label,
  options,
  value,
  defaultValue = EMPTY,
  onValueChange,
  required,
  orientation = "vertical",
  variant,
  size,
  className,
  name,
  ...rest
}: CheckboxGroupProps<T>) {
  const [node, setNode] = useState<HTMLFieldSetElement | null>(null);
  const mergedRef = useMergedRefs(setNode, ref);
  const state = useControllableState<readonly T[]>(value, defaultValue, (next) => onValueChange?.([...next]));
  useFormReset(node, () => {
    const next = state.reset();
    for (const input of node?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]') ?? [])
      input.checked = next.some((entry) => entry === input.value);
  });
  const hasSelection = options.some((option) => !option.disabled && state.current.includes(option.value));
  const firstEnabled = options.find((option) => !option.disabled)?.value;
  return (
    <Fieldset ref={mergedRef} legend={label} className={cx("rk-choice-group", className)} {...rest}>
      <div className="rk-choice-items" data-rk-orientation={orientation}>
        {options.map((option) => (
          <Checkbox
            key={option.value}
            name={name}
            form={rest.form}
            value={option.value}
            label={option.label}
            description={option.description}
            variant={variant}
            size={size}
            disabled={option.disabled}
            required={required && !hasSelection && option.value === firstEnabled}
            checked={state.current.includes(option.value)}
            onCheckedChange={(checked) => {
              state.set(
                checked
                  ? [...new Set([...state.current, option.value])]
                  : state.current.filter((entry) => entry !== option.value),
              );
            }}
          />
        ))}
      </div>
    </Fieldset>
  );
}
