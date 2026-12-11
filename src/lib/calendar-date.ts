/** ISO Gregorian days. All arithmetic uses UTC fields, never local timezone conversion. */
export function parseDay(value: string | null | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const year = Number(value.slice(0, 4)),
    month = Number(value.slice(5, 7)),
    day = Number(value.slice(8, 10));
  if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? date
    : null;
}
export function isoDay(date: Date): string {
  return `${String(date.getUTCFullYear()).padStart(4, "0")}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}
export function addDays(day: string, count: number): string {
  const date = parseDay(day);
  if (!date) return day;
  date.setUTCDate(date.getUTCDate() + count);
  return date.getUTCFullYear() < 1
    ? "0001-01-01"
    : date.getUTCFullYear() > 9999
      ? "9999-12-31"
      : isoDay(date);
}
export function monthDay(day: string): string {
  return `${day.slice(0, 7)}-01`;
}
export function addMonths(day: string, count: number): string {
  const date = parseDay(day);
  if (!date) return day;
  const wanted = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + count);
  if (date.getUTCFullYear() < 1) return "0001-01-01";
  if (date.getUTCFullYear() > 9999) return "9999-12-31";
  const first = isoDay(date);
  const next = new Date(date);
  next.setUTCMonth(next.getUTCMonth() + 1);
  next.setUTCDate(0);
  return `${first.slice(0, 7)}-${String(Math.min(wanted, next.getUTCDate())).padStart(2, "0")}`;
}
export function dateAllowed(
  day: string,
  min?: string,
  max?: string,
  disabledDate?: (day: string) => boolean,
): boolean {
  return !!parseDay(day) && (!min || day >= min) && (!max || day <= max) && !disabledDate?.(day);
}
