import { type HTMLAttributes, type KeyboardEvent, type Ref, useEffect, useRef, useState } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Callout } from "../typography/callout";
import { chartBounds, chartRatio } from "./chart-model";
import type { TelemetryTone } from "./sparkline";

export interface HeatmapAxis {
  readonly id: string;
  readonly label: string;
}
export interface HeatmapCell {
  readonly id: string;
  readonly rowId: string;
  readonly columnId: string;
  readonly value: number | null;
  readonly disabled?: boolean;
}
export interface HeatmapProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly rows: readonly HeatmapAxis[];
  readonly columns: readonly HeatmapAxis[];
  readonly cells: readonly HeatmapCell[];
  readonly label?: string;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly min?: number;
  readonly max?: number;
  readonly tone?: TelemetryTone;
  readonly interactive?: boolean;
  readonly activeId?: string | null;
  readonly defaultActiveId?: string | null;
  readonly onActiveIdChange?: (id: string | null) => void;
  /** Bounds native table materialization, 1..100000; defaults to 10000. */
  readonly maxCells?: number;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}

export function Heatmap({
  ref,
  rows,
  columns,
  cells,
  label = "Heatmap",
  unit,
  formatValue = String,
  min,
  max,
  tone = "accent",
  interactive = false,
  activeId,
  defaultActiveId = null,
  onActiveIdChange,
  maxCells = 10000,
  emptyLabel = "No data",
  invalidDataLabel = "Rows, columns and cells must have unique IDs and valid coordinates within maxCells",
  className,
  onFocusCapture,
  onBlurCapture,
  ...rest
}: HeatmapProps) {
  const limit = Number.isFinite(maxCells) ? Math.min(100000, Math.max(1, Math.floor(maxCells))) : 10000;
  const withinBudget =
    rows.length <= limit &&
    columns.length <= limit &&
    rows.length * columns.length <= limit &&
    cells.length <= limit;
  const rowIds = new Set((withinBudget ? rows : []).map((row) => row.id)),
    columnIds = new Set((withinBudget ? columns : []).map((column) => column.id));
  let valid =
    withinBudget &&
    rowIds.size === rows.length &&
    columnIds.size === columns.length &&
    uniqueIds(cells.map((cell) => cell.id));
  const matrix = new Map<string, Map<string, HeatmapCell>>();
  if (valid) {
    for (const cell of cells) {
      let row = matrix.get(cell.rowId);
      if (!row) {
        row = new Map();
        matrix.set(cell.rowId, row);
      }
      if (!rowIds.has(cell.rowId) || !columnIds.has(cell.columnId) || row.has(cell.columnId)) {
        valid = false;
        break;
      }
      row.set(cell.columnId, cell);
    }
  }
  const ordered = valid
    ? rows.flatMap((row, rowIndex) =>
        columns.flatMap((column, columnIndex) => {
          const cell = matrix.get(row.id)?.get(column.id);
          return cell && !cell.disabled ? [{ cell, rowIndex, columnIndex }] : [];
        }),
      )
    : [];
  const selected = useControllableState(activeId, defaultActiveId, onActiveIdChange);
  const [focusId, setFocusId] = useState<string | null>(null);
  const roving = ordered.some((entry) => entry.cell.id === focusId) ? focusId : (ordered[0]?.cell.id ?? null);
  const root = useRef<HTMLDivElement>(null),
    merged = useMergedRefs(root, ref),
    buttons = useRef(new Map<string, HTMLButtonElement>()),
    ownedFocus = useRef(false),
    lastFocus = useRef<HTMLButtonElement | null>(null);
  const bounds = chartBounds([valid ? cells.map((cell) => cell.value) : []], min, max);
  useEffect(() => {
    const previous = lastFocus.current,
      element = root.current;
    if (!element || !previous || !ownedFocus.current) return;
    if (previous.isConnected && !previous.matches(":disabled") && element.contains(previous)) return;
    const document = element.ownerDocument;
    if (document.activeElement !== document.body && document.activeElement !== previous) return;
    const next = interactive && roving !== null ? buttons.current.get(roving) : undefined;
    if (next) next.focus({ preventScroll: true });
    else {
      const original = element.getAttribute("tabindex");
      element.tabIndex = -1;
      element.focus({ preventScroll: true });
      if (original === null) element.removeAttribute("tabindex");
      else element.setAttribute("tabindex", original);
      ownedFocus.current = false;
    }
  });

  const navigate = (event: KeyboardEvent<HTMLButtonElement>, cell: HeatmapCell) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.metaKey) return;
    if (event.key === "Escape") {
      event.preventDefault();
      selected.set(null);
      return;
    }
    const current = ordered.find((entry) => entry.cell.id === cell.id);
    if (!current) return;
    const available = ordered.filter((entry) => !buttons.current.get(entry.cell.id)?.matches(":disabled"));
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let candidates = available;
    let next: (typeof ordered)[number] | undefined;
    if (event.key === "Home" || event.key === "End") {
      if (!event.ctrlKey) candidates = available.filter((entry) => entry.rowIndex === current.rowIndex);
      next = event.key === "Home" ? candidates[0] : candidates[candidates.length - 1];
    } else if (event.ctrlKey) return;
    else if (event.key === (rtl ? "ArrowLeft" : "ArrowRight"))
      next = available.find(
        (entry) => entry.rowIndex === current.rowIndex && entry.columnIndex > current.columnIndex,
      );
    else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft"))
      next = available.findLast(
        (entry) => entry.rowIndex === current.rowIndex && entry.columnIndex < current.columnIndex,
      );
    else if (event.key === "ArrowDown")
      next = available.find(
        (entry) => entry.columnIndex === current.columnIndex && entry.rowIndex > current.rowIndex,
      );
    else if (event.key === "ArrowUp")
      next = available.findLast(
        (entry) => entry.columnIndex === current.columnIndex && entry.rowIndex < current.rowIndex,
      );
    else return;
    event.preventDefault();
    if (next) buttons.current.get(next.cell.id)?.focus();
  };

  return (
    <div
      {...rest}
      ref={merged}
      className={cx("rk-heatmap rk-chart-tone", className)}
      data-rk-tone={tone}
      onFocusCapture={(event) => {
        onFocusCapture?.(event);
        if (!(event.target instanceof HTMLButtonElement) || !root.current?.contains(event.target)) return;
        ownedFocus.current = true;
        lastFocus.current = event.target;
      }}
      onBlurCapture={(event) => {
        onBlurCapture?.(event);
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget))
          ownedFocus.current = false;
        else if (
          event.relatedTarget === null &&
          lastFocus.current?.isConnected &&
          !lastFocus.current.matches(":disabled")
        )
          ownedFocus.current = false;
      }}
    >
      {!valid ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : !rows.length || !columns.length ? (
        <span className="rk-chart-empty-inline">{emptyLabel}</span>
      ) : (
        <div className="rk-heatmap-viewport">
          <table className="rk-heatmap-table">
            <caption>{label}</caption>
            <thead>
              <tr>
                <th scope="col">{unit ?? "Value"}</th>
                {columns.map((column) => (
                  <th scope="col" key={column.id} data-rk-column={column.id}>
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} data-rk-row={row.id}>
                  <th scope="row">{row.label}</th>
                  {columns.map((column) => {
                    const cell = matrix.get(row.id)?.get(column.id),
                      finite = typeof cell?.value === "number" && Number.isFinite(cell.value),
                      value = finite ? (cell.value as number) : undefined,
                      text = value === undefined ? "—" : formatValue(value),
                      active = !!cell && selected.current === cell.id;
                    return (
                      <td
                        key={column.id}
                        className="rk-heatmap-cell"
                        data-rk-cell={cell?.id}
                        data-rk-row={row.id}
                        data-rk-column={column.id}
                        data-rk-intensity={
                          value === undefined
                            ? undefined
                            : Math.floor(chartRatio(value, bounds.min, bounds.max) * 4)
                        }
                        data-rk-zero={value === 0 || undefined}
                        data-rk-missing={value === undefined || undefined}
                        data-rk-active={active || undefined}
                      >
                        {interactive && cell ? (
                          <button
                            key={cell.id}
                            type="button"
                            ref={(element) => {
                              if (!element) {
                                buttons.current.delete(cell.id);
                                return;
                              }
                              buttons.current.set(cell.id, element);
                              return () => {
                                buttons.current.delete(cell.id);
                              };
                            }}
                            className="rk-heatmap-button"
                            disabled={cell.disabled}
                            tabIndex={!cell.disabled && roving === cell.id ? 0 : -1}
                            aria-pressed={active}
                            aria-label={`${row.label}, ${column.label}: ${text}${value !== undefined && unit ? ` ${unit}` : ""}`}
                            onFocus={() => setFocusId(cell.id)}
                            onKeyDown={(event) => navigate(event, cell)}
                            onClick={() => selected.set(cell.id)}
                          >
                            {text}
                          </button>
                        ) : (
                          <span>{text}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
