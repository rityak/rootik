import { type HTMLAttributes, type Ref, useMemo } from "react";
import { useRelativeClock } from "../lib/relative-clock";
export interface RelativeTimeProps extends Omit<HTMLAttributes<HTMLTimeElement>, "children" | "dateTime"> {
  readonly ref?: Ref<HTMLTimeElement>;
  readonly date: string | number;
  readonly now: number;
  readonly autoUpdate?: boolean;
  readonly locale?: string;
  readonly length?: Intl.RelativeTimeFormatStyle;
  readonly invalidLabel?: string;
}
export function RelativeTime({
  ref,
  date,
  now,
  autoUpdate = false,
  locale = "en",
  length = "long",
  invalidLabel = "Invalid date",
  title,
  ...rest
}: RelativeTimeProps) {
  const current = useRelativeClock(now, autoUpdate);
  const formatter = useMemo(
    () => new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: length }),
    [locale, length],
  );
  const absolute = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC" }),
    [locale],
  );
  const value =
    typeof date === "number" ? date : /(?:Z|[+-]\d\d:\d\d)$/.test(date) ? Date.parse(date) : Number.NaN;
  if (!Number.isFinite(value) || !Number.isFinite(current) || Math.abs(value) > 8.64e15)
    return (
      <time ref={ref} {...rest}>
        {invalidLabel}
      </time>
    );
  const seconds = (value - current) / 1000;
  const units: readonly [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
  ];
  const entry = units.find(([, size]) => Math.abs(seconds) >= size) || units[units.length - 1];
  const text = entry ? formatter.format(Math.round(seconds / entry[1]), entry[0]) : "";
  return (
    <time
      {...rest}
      ref={ref}
      dateTime={new Date(value).toISOString()}
      title={title ?? `${absolute.format(value)} UTC`}
    >
      {text}
    </time>
  );
}
