import { type HTMLAttributes, type Ref, useEffect, useId, useRef, useState } from "react";
import { addDays, addMonths, dateAllowed, monthDay, parseDay } from "../lib/calendar-date";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Callout } from "../typography/callout";
import { Button } from "./button";
export interface CalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "defaultValue"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly referenceDate: string;
  readonly value?: string | null;
  readonly defaultValue?: string | null;
  readonly onValueChange?: (day: string) => void;
  readonly month?: string;
  readonly defaultMonth?: string;
  readonly onMonthChange?: (month: string) => void;
  readonly min?: string;
  readonly max?: string;
  readonly disabledDate?: (day: string) => boolean;
  readonly disabled?: boolean;
  readonly locale?: string;
  readonly weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  readonly label?: string;
  readonly previousLabel?: string;
  readonly nextLabel?: string;
  readonly invalidDataLabel?: string;
  readonly autoFocus?: boolean;
}
export function Calendar({
  ref,
  referenceDate,
  value,
  defaultValue = null,
  onValueChange,
  month,
  defaultMonth,
  onMonthChange,
  min,
  max,
  disabledDate,
  disabled = false,
  locale = "en",
  weekStartsOn = 1,
  label = "Choose date",
  previousLabel = "Previous month",
  nextLabel = "Next month",
  invalidDataLabel = "Use valid ISO dates and ordered bounds",
  autoFocus = false,
  className,
  ...rest
}: CalendarProps) {
  const selected = useControllableState(value, defaultValue, (next) => {
    if (next) onValueChange?.(next);
  });
  const months = useControllableState(
    month,
    defaultMonth ??
      (parseDay(selected.current) ? selected.current?.slice(0, 7) : referenceDate.slice(0, 7)) ??
      referenceDate.slice(0, 7),
    onMonthChange,
  );
  const first = `${months.current}-01`;
  const date = parseDay(first);
  const monthRef = parseDay(referenceDate);
  const valid =
    date && monthRef && (!min || parseDay(min)) && (!max || parseDay(max)) && !(min && max && min > max);
  const [active, setActive] = useState(selected.current ?? referenceDate);
  const root = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs(root, ref);
  const pendingFocus = useRef(false);
  const pendingDay = useRef<string | null>(null);
  const initiallyFocused = useRef(false);
  const id = useId();
  const allowed = (day: string) => !disabled && dateAllowed(day, min, max, disabledDate);
  const days = valid
    ? Array.from({ length: 31 }, (_, index) => addDays(first, index)).filter(
        (day) => day.slice(0, 7) === months.current,
      )
    : [];
  const enabled = days.filter(allowed);
  const tabStop = enabled.includes(active)
    ? active
    : enabled.includes(selected.current ?? "")
      ? selected.current
      : enabled[0];
  useEffect(() => {
    if (root.current?.dataset.rkMonth !== months.current) return;
    if (pendingFocus.current || (autoFocus && !initiallyFocused.current)) {
      initiallyFocused.current = true;
      const button = [...(root.current?.querySelectorAll<HTMLButtonElement>("button[data-day]") ?? [])].find(
        (node) => node.dataset.day === (pendingDay.current ?? tabStop),
      );
      if (button && !button.disabled) button.focus({ preventScroll: true });
      else if (tabStop)
        root.current
          ?.querySelector<HTMLButtonElement>(`button[data-day="${tabStop}"]`)
          ?.focus({ preventScroll: true });
      else if (pendingFocus.current || autoFocus)
        root.current
          ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
          ?.focus({ preventScroll: true });
      pendingFocus.current = false;
      pendingDay.current = null;
    }
  }, [months.current, tabStop, autoFocus]);
  if (!valid)
    return (
      <Callout role="alert" tone="danger">
        {invalidDataLabel}
      </Callout>
    );
  const offset = (date.getUTCDay() - weekStartsOn + 7) % 7;
  const cells: (string | null)[] = [...Array.from({ length: offset }, () => null), ...days];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, index) => ({
    id: `week-${index}`,
    days: cells
      .slice(index * 7, index * 7 + 7)
      .map((day, position) => ({ day, id: day ?? `blank-${position}` })),
  }));
  const title = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    calendar: "gregory",
    timeZone: "UTC",
  }).format(date);
  const move = (day: string) => {
    if (!parseDay(day)) return;
    const targetMonth = day.slice(0, 7);
    if (targetMonth !== months.current) {
      pendingFocus.current = true;
      pendingDay.current = day;
      months.set(targetMonth);
      if (month === undefined) setActive(day);
    } else {
      setActive(day);
      const button = [...(root.current?.querySelectorAll<HTMLButtonElement>("button[data-day]") ?? [])].find(
        (node) => node.dataset.day === day,
      );
      button?.focus();
    }
  };
  const navigate = (delta: number) => {
    const target = addMonths(first, delta);
    pendingFocus.current = true;
    pendingDay.current = null;
    if (month === undefined) setActive(target);
    months.set(target.slice(0, 7));
  };
  return (
    <div {...rest} ref={merged} className={cx("rk-calendar", className)} data-rk-month={months.current}>
      <div className="rk-calendar-header">
        <Button
          aria-label={previousLabel}
          disabled={
            disabled ||
            months.current === "0001-01" ||
            !!(min && addMonths(first, -1).slice(0, 7) < min.slice(0, 7))
          }
          onClick={() => navigate(-1)}
        >
          ‹
        </Button>
        <span id={`${id}-month`} role="status">
          {title}
        </span>
        <Button
          aria-label={nextLabel}
          disabled={
            disabled ||
            months.current === "9999-12" ||
            !!(max && addMonths(first, 1).slice(0, 7) > max.slice(0, 7))
          }
          onClick={() => navigate(1)}
        >
          ›
        </Button>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: Native table with grid semantics and roving date buttons. */}
      <table role="grid" aria-label={label} aria-describedby={`${id}-month`} className="rk-calendar-grid">
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, index) => {
              const day = addDays("2026-06-07", (weekStartsOn + index) % 7);
              const d = parseDay(day);
              const full = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(
                d ?? undefined,
              );
              return (
                <th key={full} scope="col" abbr={full}>
                  {new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(
                    d ?? undefined,
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.id}>
              {week.days.map(({ day, id }) =>
                day ? (
                  // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole lint/a11y/useFocusableInteractive: The date button inside the cell owns the roving focus.
                  <td role="gridcell" key={day} aria-selected={selected.current === day}>
                    <button
                      type="button"
                      data-day={day}
                      disabled={!allowed(day)}
                      tabIndex={day === tabStop ? 0 : -1}
                      aria-label={new Intl.DateTimeFormat(locale, {
                        dateStyle: "full",
                        calendar: "gregory",
                        timeZone: "UTC",
                      }).format(parseDay(day) ?? undefined)}
                      aria-current={day === referenceDate ? "date" : undefined}
                      onFocus={() => setActive(day)}
                      onClick={() => {
                        selected.set(day);
                        setActive(day);
                      }}
                      onKeyDown={(event) => {
                        let target: string | undefined;
                        const step =
                          event.key === "ArrowLeft"
                            ? -1
                            : event.key === "ArrowRight"
                              ? 1
                              : event.key === "ArrowUp"
                                ? -7
                                : event.key === "ArrowDown"
                                  ? 7
                                  : 0;
                        if (step) {
                          target = addDays(day, step);
                          for (let n = 0; n < 366 && !allowed(target); n++) {
                            const next = addDays(target, step);
                            if (next === target || (min && next < min) || (max && next > max)) break;
                            target = next;
                          }
                          if (!allowed(target)) target = undefined;
                        } else if (event.key === "Home" || event.key === "End") {
                          const weekday = (parseDay(day)?.getUTCDay() ?? 0) - weekStartsOn;
                          target = addDays(
                            day,
                            event.key === "Home" ? -((weekday + 7) % 7) : 6 - ((weekday + 7) % 7),
                          );
                          if (!allowed(target)) target = undefined;
                        } else if (event.key === "PageUp" || event.key === "PageDown")
                          target = addMonths(
                            day,
                            (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1),
                          );
                        else return;
                        event.preventDefault();
                        if (
                          target &&
                          (!min || target >= monthDay(min)) &&
                          (!max || target.slice(0, 7) <= max.slice(0, 7))
                        )
                          move(target);
                      }}
                    >
                      {Number(day.slice(8))}
                    </button>
                  </td>
                ) : (
                  <td key={id} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
