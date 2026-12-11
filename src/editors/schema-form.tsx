import {
  type FormEvent,
  type FormHTMLAttributes,
  type ReactNode,
  type Ref,
  useEffect,
  useRef,
  useState,
} from "react";
import { Checkbox } from "../controls/checkbox";
import { Field, Input, Select, Textarea } from "../controls/form";
import { useFormReset } from "../controls/form-control";
import { NumberInput } from "../controls/number-input";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { type SchemaField, type SchemaValues, schemaValues, validSchema } from "./schema-model";

export type {
  SchemaCheckboxField,
  SchemaField,
  SchemaNumberField,
  SchemaSelectField,
  SchemaTextField,
  SchemaValue,
  SchemaValues,
} from "./schema-model";
export interface SchemaFormProps
  extends Omit<FormHTMLAttributes<HTMLFormElement>, "defaultValue" | "children"> {
  readonly ref?: Ref<HTMLFormElement>;
  readonly fields: readonly SchemaField[];
  readonly value?: SchemaValues;
  readonly defaultValue?: SchemaValues;
  readonly onValueChange?: (value: SchemaValues) => void;
  readonly onSubmitValues?: (value: SchemaValues, event: FormEvent<HTMLFormElement>) => void;
  readonly errors?: Readonly<Record<string, string | undefined>>;
  readonly disabled?: boolean;
  readonly children?: ReactNode;
  readonly invalidSchemaLabel?: string;
}
export function SchemaForm({
  ref,
  fields,
  value,
  defaultValue = {},
  onValueChange,
  onSubmitValues,
  errors = {},
  disabled = false,
  children,
  invalidSchemaLabel = "Field names must be unique and safe; schema exceeds supported limits",
  className,
  onSubmit,
  ...rest
}: SchemaFormProps) {
  const state = useControllableState(value, defaultValue, onValueChange);
  const valid = validSchema(fields),
    supported = valid ? fields : [],
    canonical = schemaValues(supported, state.current);
  const [fieldset, setFieldset] = useState<HTMLFieldSetElement | null>(null);
  const controls = useRef(new Map<string, HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>());
  useFormReset(fieldset, () => state.reset());
  useEffect(() => {
    for (const field of supported) {
      const control = controls.current.get(field.name);
      const unavailable =
        field.type === "select" &&
        field.required &&
        !field.options.some((option) => option.value === canonical[field.name] && !option.disabled);
      control?.setCustomValidity(errors[field.name] || (unavailable ? "Choose an available option" : ""));
    }
  });
  const change = (name: string, next: string | number | boolean | null) =>
    state.set({ ...canonical, [name]: next });
  return (
    <form
      {...rest}
      ref={ref}
      className={cx("rk-schema-form", className)}
      onSubmit={(event) => {
        onSubmit?.(event);
        if (event.defaultPrevented) return;
        if (!valid) {
          event.preventDefault();
          return;
        }
        if (onSubmitValues) {
          event.preventDefault();
          if (!event.currentTarget.checkValidity()) return;
          onSubmitValues(
            Object.fromEntries(
              supported
                .filter(
                  (field) =>
                    !controls.current.get(field.name)?.matches(":disabled") &&
                    !(
                      field.type === "select" &&
                      field.options.some(
                        (option) => option.value === canonical[field.name] && option.disabled,
                      )
                    ),
                )
                .map((field) => [field.name, canonical[field.name] ?? null]),
            ),
            event,
          );
        }
      }}
    >
      {!valid ? (
        <Callout role="alert" tone="danger">
          {invalidSchemaLabel}
        </Callout>
      ) : (
        <fieldset ref={setFieldset} disabled={disabled} className="rk-schema-fields">
          {supported.map((field) => (
            <Field
              key={field.name}
              label={field.type === "checkbox" ? undefined : field.label}
              description={field.description}
              error={errors[field.name]}
              required={field.required}
            >
              {(binding) => {
                const shared = {
                  ...binding,
                  name: field.name,
                  disabled: field.disabled,
                  ref: (node: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null) => {
                    if (node) controls.current.set(field.name, node);
                    else controls.current.delete(field.name);
                  },
                };
                const current = canonical[field.name];
                if (field.type === "number")
                  return (
                    <NumberInput
                      {...shared}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={typeof current === "number" ? current : null}
                      onValueChange={(next) => change(field.name, next)}
                    />
                  );
                if (field.type === "checkbox")
                  return (
                    <Checkbox
                      {...shared}
                      label={field.label}
                      checked={current === true}
                      onCheckedChange={(next) => change(field.name, next)}
                    />
                  );
                if (field.type === "select")
                  return (
                    <Select
                      {...shared}
                      value={typeof current === "string" ? current : ""}
                      onChange={(event) => change(field.name, event.currentTarget.value)}
                    >
                      <option value="">{field.placeholder ?? "Choose…"}</option>
                      {field.options.map((option) => (
                        <option key={option.value} value={option.value} disabled={option.disabled}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  );
                if (field.type === "textarea")
                  return (
                    <Textarea
                      {...shared}
                      value={typeof current === "string" ? current : ""}
                      placeholder={field.placeholder}
                      minLength={field.minLength}
                      maxLength={field.maxLength}
                      onChange={(event) => change(field.name, event.currentTarget.value)}
                    />
                  );
                return (
                  <Input
                    {...shared}
                    type={field.type}
                    value={typeof current === "string" ? current : ""}
                    placeholder={field.placeholder}
                    minLength={field.minLength}
                    maxLength={field.maxLength}
                    pattern={field.pattern}
                    onChange={(event) => change(field.name, event.currentTarget.value)}
                  />
                );
              }}
            </Field>
          ))}
        </fieldset>
      )}
      {children}
    </form>
  );
}
