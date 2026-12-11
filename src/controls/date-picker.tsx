import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { dateAllowed, parseDay } from "../lib/calendar-date";
import { useControllableState } from "../lib/controllable";
import { useMergedRefs } from "../lib/merge-refs";
import { Popover } from "../overlays/popover";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Input, type InputProps } from "./form";
import { idRefs, useFormReset, useNativeDisabled } from "./form-control";
export interface DatePickerProps
  extends Omit<InputProps, "value" | "defaultValue" | "type" | "min" | "max" | "onChange" | "end"> {
  readonly referenceDate: string;
  readonly value?: string | null;
  readonly defaultValue?: string | null;
  readonly onValueChange?: (day: string | null) => void;
  readonly min?: string;
  readonly max?: string;
  readonly disabledDate?: (day: string) => boolean;
  readonly locale?: string;
  readonly weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  readonly openCalendarLabel?: string;
  readonly calendarLabel?: string;
  readonly previousMonthLabel?: string;
  readonly nextMonthLabel?: string;
  readonly invalidDateLabel?: string;
  readonly requiredLabel?: string;
  readonly validationMessage?: string;
  readonly clearLabel?: string;
}
export function DatePicker({
  ref,
  referenceDate,
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  disabledDate,
  locale = "en",
  weekStartsOn = 1,
  openCalendarLabel = "Open calendar",
  calendarLabel = "Choose date",
  previousMonthLabel,
  nextMonthLabel,
  invalidDateLabel = "Enter an available date in YYYY-MM-DD format",
  requiredLabel = "Choose a date",
  validationMessage,
  clearLabel = "Clear date",
  clearable = false,
  onClear,
  name,
  form,
  disabled = false,
  readOnly,
  required,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...rest
}: DatePickerProps) {
  const selected = useControllableState<string | null>(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState(selected.current ?? "");
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const merged = useMergedRefs(ref, setInput);
  const [open, setOpen] = useState(false);
  const inactive = useNativeDisabled(input, disabled);
  const id = useId();
  const restore = useRef(false);
  const accepted = !draft || dateAllowed(draft, min, max, disabledDate);
  const message =
    validationMessage || (!accepted ? invalidDateLabel : required && !draft ? requiredLabel : "");
  useEffect(() => {
    setDraft(selected.current ?? "");
  }, [selected.current]);
  useEffect(() => {
    input?.setCustomValidity(message);
  }, [input, message]);
  useEffect(() => {
    if (inactive || readOnly) setOpen(false);
  }, [inactive, readOnly]);
  useLayoutEffect(() => {
    if (!open && restore.current) {
      restore.current = false;
      input?.focus({ preventScroll: true });
    }
  }, [open, input]);
  useFormReset(input, () => {
    const next = selected.reset();
    setDraft(next ?? "");
    setOpen(false);
    if (input) {
      input.value = next ?? "";
      input.setCustomValidity(
        validationMessage ||
          (required && !next
            ? requiredLabel
            : next && !dateAllowed(next, min, max, disabledDate)
              ? invalidDateLabel
              : ""),
      );
    }
  });
  const commit = () => {
    if (inactive || readOnly || !accepted || !input || input.matches(":disabled")) return;
    const next = draft || null;
    selected.set(next);
    if (value !== undefined) setDraft(selected.current ?? "");
  };
  return (
    <div className="rk-date-picker">
      <Input
        {...rest}
        ref={merged}
        form={form}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        value={draft}
        placeholder={rest.placeholder ?? "YYYY-MM-DD"}
        aria-invalid={invalid || !!(draft && !accepted) || !!validationMessage || undefined}
        aria-describedby={idRefs(describedBy, `${id}-format`)}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onBlur={(event) => {
          rest.onBlur?.(event);
          commit();
        }}
        onKeyDown={(event) => {
          rest.onKeyDown?.(event);
          if (event.key === "Enter" && !event.defaultPrevented && !event.nativeEvent.isComposing) {
            event.preventDefault();
            commit();
            if (!accepted) input?.reportValidity();
          }
        }}
        end={
          <Popover
            className="rk-date-picker-popup"
            align="end"
            open={open && !inactive && !readOnly}
            onOpenChange={setOpen}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !event.defaultPrevented) restore.current = true;
            }}
            role="dialog"
            aria-label={calendarLabel}
            trigger={(props) => (
              <Button
                {...props}
                aria-label={openCalendarLabel}
                disabled={inactive || readOnly}
                variant="ghost"
                size="xs"
              >
                ▦
              </Button>
            )}
          >
            {({ close }) => (
              <Calendar
                referenceDate={referenceDate}
                defaultValue={selected.current}
                min={min}
                max={max}
                disabledDate={disabledDate}
                locale={locale}
                weekStartsOn={weekStartsOn}
                label={calendarLabel}
                previousLabel={previousMonthLabel}
                nextLabel={nextMonthLabel}
                invalidDataLabel={invalidDateLabel}
                autoFocus
                onValueChange={(day) => {
                  if (!input || input.matches(":disabled")) return;
                  selected.set(day);
                  setDraft(value === undefined ? day : (selected.current ?? ""));
                  restore.current = true;
                  close();
                }}
              />
            )}
          </Popover>
        }
      />
      <span id={`${id}-format`} className="rk-sr-only">
        YYYY-MM-DD
      </span>
      {clearable && !readOnly ? (
        <Button
          size="xs"
          variant="ghost"
          disabled={inactive}
          onClick={() => {
            selected.set(null);
            onClear?.();
            setDraft(value === undefined ? "" : (selected.current ?? ""));
            input?.focus();
          }}
        >
          {clearLabel}
        </Button>
      ) : null}
      <input
        type="hidden"
        name={name}
        form={form}
        disabled={disabled}
        value={parseDay(selected.current) ? (selected.current ?? "") : ""}
      />
    </div>
  );
}
