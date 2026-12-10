import type {
  CSSProperties,
  HTMLAttributes,
  Ref,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";
import { cx } from "../lib/cx";

export type TableSortDirection = "asc" | "desc" | "none";
export type TableAlign = "start" | "center" | "end";

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  readonly ref?: Ref<HTMLTableElement>;
  readonly stickyHeader?: boolean;
  /** Bounds the table's scroll wrapper; sticky headers default to min(60dvh, 30rem). */
  readonly maxHeight?: CSSProperties["maxHeight"];
  readonly compact?: boolean;
  readonly bordered?: boolean;
  readonly wrapperClassName?: string;
}

export function Table({
  ref,
  stickyHeader = false,
  maxHeight,
  compact = false,
  bordered = false,
  className,
  wrapperClassName,
  ...rest
}: TableProps) {
  return (
    <div
      className={cx("rk-table-wrap", wrapperClassName)}
      data-rk-sticky={stickyHeader ? "true" : undefined}
      data-rk-bordered={bordered ? "true" : undefined}
      style={maxHeight !== undefined ? { maxHeight } : undefined}
    >
      <table
        ref={ref}
        className={cx("rk-table", className)}
        data-rk-compact={compact ? "true" : undefined}
        {...rest}
      />
    </div>
  );
}

export interface TableHeadProps extends HTMLAttributes<HTMLTableSectionElement> {
  readonly ref?: Ref<HTMLTableSectionElement>;
}

export function TableHead({ ref, className, ...rest }: TableHeadProps) {
  return <thead ref={ref} className={cx("rk-table-head", className)} {...rest} />;
}

export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
  readonly ref?: Ref<HTMLTableSectionElement>;
}

export function TableBody({ ref, className, ...rest }: TableBodyProps) {
  return <tbody ref={ref} className={cx("rk-table-body", className)} {...rest} />;
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  readonly ref?: Ref<HTMLTableRowElement>;
  readonly active?: boolean;
  readonly interactive?: boolean;
}

export function TableRow({ ref, active = false, interactive = false, className, ...rest }: TableRowProps) {
  return (
    <tr
      ref={ref}
      className={cx("rk-table-row", className)}
      data-rk-active={active ? "true" : undefined}
      data-rk-interactive={interactive || rest.onClick ? "true" : undefined}
      {...rest}
    />
  );
}

export interface TableHeaderCellProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "align"> {
  readonly ref?: Ref<HTMLTableCellElement>;
  readonly align?: TableAlign;
  readonly numeric?: boolean;
  readonly sortable?: boolean;
  readonly sortDirection?: TableSortDirection;
  readonly onSort?: () => void;
}

export function TableHeaderCell({
  ref,
  align,
  numeric = false,
  sortable = false,
  sortDirection = "none",
  onSort,
  children,
  className,
  scope = "col",
  "aria-sort": ariaSortProp,
  ...rest
}: TableHeaderCellProps) {
  const resolvedAlign = align ?? (numeric ? "end" : "start");
  const ariaSort =
    ariaSortProp ??
    (sortable || sortDirection !== "none"
      ? sortDirection === "asc"
        ? "ascending"
        : sortDirection === "desc"
          ? "descending"
          : "none"
      : undefined);

  return (
    <th
      ref={ref}
      scope={scope}
      aria-sort={ariaSort}
      className={cx("rk-table-th", className)}
      data-rk-align={resolvedAlign === "start" ? undefined : resolvedAlign}
      data-rk-sortable={sortable ? "true" : undefined}
      {...rest}
    >
      {sortable ? (
        <button type="button" className="rk-table-sort-btn" onClick={onSort}>
          <span className="rk-table-sort-label">{children}</span>
          <span className="rk-table-sort-icon" data-rk-dir={sortDirection} aria-hidden="true">
            {sortDirection === "asc" ? "▲" : sortDirection === "desc" ? "▼" : "↕"}
          </span>
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "align"> {
  readonly ref?: Ref<HTMLTableCellElement>;
  readonly align?: TableAlign;
  readonly numeric?: boolean;
  readonly mono?: boolean;
  readonly truncate?: boolean;
}

export function TableCell({
  ref,
  align,
  numeric = false,
  mono = false,
  truncate = false,
  className,
  ...rest
}: TableCellProps) {
  const resolvedAlign = align ?? (numeric ? "end" : "start");
  return (
    <td
      ref={ref}
      className={cx("rk-table-td", className)}
      data-rk-align={resolvedAlign === "start" ? undefined : resolvedAlign}
      data-rk-numeric={numeric ? "true" : undefined}
      data-rk-mono={mono || numeric ? "true" : undefined}
      data-rk-truncate={truncate ? "true" : undefined}
      {...rest}
    />
  );
}
