export type DataSortValue = string | number | null | undefined;
export interface DataTableSort {
  readonly columnId: string;
  readonly direction: "asc" | "desc";
}
export function uniqueIds(ids: readonly string[]): boolean {
  return new Set(ids).size === ids.length;
}
export function sortedRows<T>(
  rows: readonly T[],
  value: (row: T) => DataSortValue,
  direction: "asc" | "desc",
  locale: string,
) {
  const collator = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
  const missing = (entry: DataSortValue) =>
    entry == null || (typeof entry === "number" && !Number.isFinite(entry));
  return rows
    .map((row, index) => ({ row, index, value: value(row) }))
    .sort((a, b) => {
      if (missing(a.value) || missing(b.value))
        return Number(missing(a.value)) - Number(missing(b.value)) || a.index - b.index;
      const result =
        typeof a.value === "number" && typeof b.value === "number"
          ? a.value - b.value
          : collator.compare(String(a.value), String(b.value));
      return (direction === "asc" ? result : -result) || a.index - b.index;
    })
    .map(({ row }) => row);
}
