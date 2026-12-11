import { type FieldsetHTMLAttributes, type ReactNode, type Ref, useId, useState } from "react";
import { parseDay } from "../lib/calendar-date";
import { useControllableState } from "../lib/controllable";
import { useMergedRefs } from "../lib/merge-refs";
import { Button } from "./button";
import { DatePicker, type DatePickerProps } from "./date-picker";
import { Fieldset } from "./fieldset";
import { Field } from "./form";
import { useFormReset } from "./form-control";
export interface DateRangeValue {
  readonly start: string | null;
  readonly end: string | null;
}
export interface DateRangePreset {
  readonly id: string;
  readonly label: ReactNode;
  readonly value: DateRangeValue;
}
export interface DateRangeProps
  extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "defaultValue" | "value"> {
  readonly ref?: Ref<HTMLFieldSetElement>;
  readonly referenceDate: string;
  readonly value?: DateRangeValue;
  readonly defaultValue?: DateRangeValue;
  readonly onValueChange?: (range: DateRangeValue) => void;
  readonly startName?: string;
  readonly endName?: string;
  readonly label?: ReactNode;
  readonly startLabel?: string;
  readonly endLabel?: string;
  readonly min?: string;
  readonly max?: string;
  readonly disabledDate?: (day: string) => boolean;
  readonly required?: boolean;
  readonly locale?: string;
  readonly weekStartsOn?: DatePickerProps["weekStartsOn"];
  readonly pickerLabels?: Pick<
    DatePickerProps,
    | "openCalendarLabel"
    | "calendarLabel"
    | "previousMonthLabel"
    | "nextMonthLabel"
    | "invalidDateLabel"
    | "requiredLabel"
  >;
  readonly presets?: readonly DateRangePreset[];
  readonly invalidRangeLabel?: string;
}
export function DateRange({
  ref,
  referenceDate,
  value,
  defaultValue = { start: null, end: null },
  onValueChange,
  startName,
  endName,
  label,
  startLabel = "Start date",
  endLabel = "End date",
  min,
  max,
  disabledDate,
  required,
  locale,
  weekStartsOn,
  pickerLabels,
  presets = [],
  invalidRangeLabel = "Choose a complete, ordered date range",
  ...rest
}: DateRangeProps) {
  const state = useControllableState(value, defaultValue, onValueChange);
  const [node, setNode] = useState<HTMLFieldSetElement | null>(null);
  const merged = useMergedRefs(ref, setNode);
  const id = useId();
  const { start, end } = state.current;
  const invalid =
    !!start !== !!end || !!(start && end && (!parseDay(start) || !parseDay(end) || start > end));
  useFormReset(node, () => state.reset());
  return (
    <Fieldset {...rest} ref={merged} legend={label}>
      <div className="rk-date-range-fields">
        <Field label={startLabel} htmlFor={`${id}-start`}>
          <DatePicker
            {...pickerLabels}
            id={`${id}-start`}
            referenceDate={referenceDate}
            value={start}
            onValueChange={(next) => state.set({ start: next, end })}
            name={startName}
            form={rest.form}
            disabled={rest.disabled}
            min={min}
            max={max}
            disabledDate={disabledDate}
            required={required}
            locale={locale}
            weekStartsOn={weekStartsOn}
          />
        </Field>
        <Field label={endLabel} htmlFor={`${id}-end`} error={invalid ? invalidRangeLabel : undefined}>
          <DatePicker
            {...pickerLabels}
            id={`${id}-end`}
            referenceDate={referenceDate}
            value={end}
            onValueChange={(next) => state.set({ start, end: next })}
            name={endName}
            form={rest.form}
            disabled={rest.disabled}
            min={min}
            max={max}
            disabledDate={disabledDate}
            required={required}
            locale={locale}
            weekStartsOn={weekStartsOn}
            validationMessage={invalid ? invalidRangeLabel : undefined}
          />
        </Field>
      </div>
      {presets.length ? (
        <div className="rk-workspace-actions">
          {presets.map((preset) => (
            <Button key={preset.id} onClick={() => state.set(preset.value)}>
              {preset.label}
            </Button>
          ))}
        </div>
      ) : null}
    </Fieldset>
  );
}
