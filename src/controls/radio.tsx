import { type InputHTMLAttributes, type ReactNode, type Ref, useId, useState } from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Fieldset, type FieldsetProps } from "./fieldset";
import { idRefs, useFormReset } from "./form-control";

export interface ChoiceOption<T extends string = string> {
  readonly value: T;
  readonly label: ReactNode;
  readonly description?: ReactNode;
  readonly disabled?: boolean;
}

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  readonly ref?: Ref<HTMLInputElement>;
  readonly label?: ReactNode;
  readonly description?: ReactNode;
  readonly size?: "sm" | "md";
}

export function Radio({
  ref,
  label,
  description,
  id,
  size = "sm",
  className,
  style,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  ...rest
}: RadioProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hasDescription = description != null && description !== false;
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs(setInput, ref);
  useFormReset(input, () => {
    if (input && rest.checked !== undefined) input.checked = rest.checked;
  });
  return (
    <label className={cx("rk-radio", className)} style={style} htmlFor={inputId} data-rk-size={size}>
      <input
        ref={mergedRef}
        id={inputId}
        type="radio"
        className="rk-radio-native"
        aria-label={ariaLabel}
        aria-labelledby={
          labelledBy ?? (ariaLabel ? undefined : label != null ? `${inputId}-label` : undefined)
        }
        aria-describedby={idRefs(describedBy, hasDescription ? `${inputId}-description` : undefined)}
        {...rest}
      />
      <span className="rk-radio-indicator" aria-hidden="true" />
      <span className="rk-control-copy">
        {label != null && label !== false ? (
          <span id={`${inputId}-label`} className="rk-control-label">
            {label}
          </span>
        ) : null}
        {hasDescription ? (
          <span id={`${inputId}-description`} className="rk-control-desc">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export interface RadioGroupProps<T extends string = string>
  extends Omit<FieldsetProps, "children" | "name" | "onChange" | "defaultValue" | "legend"> {
  readonly name: string;
  readonly label?: ReactNode;
  readonly options: readonly ChoiceOption<T>[];
  readonly value?: T | null;
  readonly defaultValue?: T | null;
  readonly onValueChange?: (value: T) => void;
  readonly required?: boolean;
  readonly orientation?: "vertical" | "horizontal";
  readonly size?: "sm" | "md";
}

export function RadioGroup<T extends string = string>({
  ref,
  name,
  label,
  options,
  value,
  defaultValue = null,
  onValueChange,
  required,
  orientation = "vertical",
  size,
  className,
  ...rest
}: RadioGroupProps<T>) {
  const [node, setNode] = useState<HTMLFieldSetElement | null>(null);
  const mergedRef = useMergedRefs(setNode, ref);
  const state = useControllableState<T | null>(value, defaultValue, (next) => {
    if (next !== null) onValueChange?.(next);
  });
  useFormReset(node, () => {
    const next = state.reset();
    for (const input of node?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ?? [])
      input.checked = input.value === next;
  });
  return (
    <Fieldset
      ref={mergedRef}
      legend={label}
      role="radiogroup"
      className={cx("rk-choice-group", className)}
      {...rest}
    >
      <div className="rk-choice-items" data-rk-orientation={orientation}>
        {options.map((option) => (
          <Radio
            key={option.value}
            name={name}
            form={rest.form}
            value={option.value}
            label={option.label}
            description={option.description}
            size={size}
            disabled={option.disabled}
            required={required}
            checked={state.current === option.value}
            onChange={(event) => {
              if (event.currentTarget.checked) state.set(option.value);
            }}
          />
        ))}
      </div>
    </Fieldset>
  );
}
