import {
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
  useId,
  useMemo,
} from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { chartTone } from "./chart-model";
import { Legend } from "./legend";
import { type TreemapNode, treemapLayout, treemapModel, treemapWeightText } from "./treemap-model";

export type { TreemapNode } from "./treemap-model";
export interface TreemapProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly nodes: readonly TreemapNode[];
  /** Bounds all branches, 1..10000, defaults to 1000. Private depth limit: 100. */
  readonly maxNodes?: number;
  readonly label?: string;
  readonly height?: number;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly showLegend?: boolean;
  readonly legendInteractive?: boolean;
  readonly hiddenSeries?: readonly string[];
  readonly defaultHiddenSeries?: readonly string[];
  readonly onHiddenSeriesChange?: (hidden: readonly string[]) => void;
  readonly interactive?: boolean;
  readonly activeId?: string | null;
  readonly defaultActiveId?: string | null;
  readonly onActiveIdChange?: (id: string | null) => void;
  readonly showDataTable?: boolean;
  readonly dataTableLabel?: string;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}

export function Treemap({
  ref,
  nodes,
  maxNodes = 1000,
  label = "Treemap",
  height = 260,
  unit,
  formatValue = String,
  showLegend = true,
  legendInteractive = false,
  hiddenSeries,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  interactive = false,
  activeId,
  defaultActiveId = null,
  onActiveIdChange,
  showDataTable = true,
  dataTableLabel,
  emptyLabel = "No data",
  invalidDataLabel = "Node IDs must be unique and hierarchy must be acyclic within limits",
  className,
  ...rest
}: TreemapProps) {
  const model = useMemo(() => treemapModel(nodes, maxNodes), [nodes, maxNodes]);
  const visibility = useControllableState(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange),
    selected = useControllableState(activeId, defaultActiveId, onActiveIdChange),
    descriptionId = useId();
  const rows = model?.rows ?? [],
    roots = model?.roots ?? [],
    visibleRoots = roots.filter((index) => !visibility.current.includes(rows[index]?.node.id ?? "")),
    rectangles = treemapLayout(rows, visibleRoots),
    rootSet = new Set(visibleRoots),
    tableRows = rows.filter((row) => !row.children.length && rootSet.has(row.root));
  const active = rectangles.findIndex((rect) => rows[rect.row]?.node.id === selected.current),
    current = active < 0 ? undefined : rows[rectangles[active]?.row ?? -1];
  const safeHeight = Number.isFinite(height) ? Math.max(100, height) : 260;
  const toneOf = (root: number) => rows[root]?.node.tone ?? chartTone(roots.indexOf(root));
  const quantity = (value: number | undefined) =>
    value === undefined ? "—" : `${formatValue(value)}${unit ? ` ${unit}` : ""}`;
  const announcement = current ? `${current.path.join(" / ")}: ${quantity(current.sample)}` : "";
  const keyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || !rectangles.length || event.defaultPrevented || event.nativeEvent.isComposing) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = rectangles.length - 1;
    else if (event.key === "ArrowDown" || event.key === (rtl ? "ArrowLeft" : "ArrowRight"))
      next = active < 0 ? 0 : Math.min(rectangles.length - 1, active + 1);
    else if (event.key === "ArrowUp" || event.key === (rtl ? "ArrowRight" : "ArrowLeft"))
      next = active < 0 ? rectangles.length - 1 : Math.max(0, active - 1);
    else if (event.key === "Escape") {
      event.preventDefault();
      selected.set(null);
      return;
    } else return;
    event.preventDefault();
    selected.set(rows[rectangles[next]?.row ?? -1]?.node.id ?? null);
  };
  const pointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive || !(event.target instanceof Element)) return;
    const cell = event.target.closest(".rk-treemap-leaf[data-rk-node]");
    if (!cell || !event.currentTarget.contains(cell)) return;
    selected.set(cell.getAttribute("data-rk-node"));
  };
  return (
    <div {...rest} ref={ref} className={cx("rk-treemap", className)}>
      {!model ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : (
        <>
          {showLegend && (
            <Legend
              label={`${label} legend`}
              interactive={legendInteractive}
              hiddenSeries={visibility.current}
              onHiddenSeriesChange={visibility.set}
              items={roots.map((index) => {
                const row = rows[index];
                return {
                  id: row?.node.id ?? "",
                  label: row?.node.label ?? "",
                  tone: toneOf(index),
                  marker: "square" as const,
                  value: row?.children.length
                    ? row.hasValue
                      ? `${treemapWeightText(row.weight, model.maximum, formatValue)}${unit ? ` ${unit}` : ""}`
                      : "—"
                    : quantity(row?.sample),
                };
              })}
            />
          )}
          <span id={descriptionId} className="rk-sr-only">
            {!rectangles.length
              ? emptyLabel
              : interactive
                ? "Use arrows, Home and End to inspect leaves. Escape clears inspection"
                : "Area represents nonnegative leaf quantities"}
          </span>
          <div className="rk-treemap-hud" aria-live={interactive ? "polite" : undefined}>
            {announcement}
          </div>
          <div
            className="rk-treemap-plot"
            role="img"
            aria-label={label}
            aria-describedby={descriptionId}
            tabIndex={interactive && rectangles.length ? 0 : undefined}
            data-rk-empty={!rectangles.length || undefined}
            style={{ height: `calc(${safeHeight}px * var(--rk-scale, 1))` }}
            onKeyDown={keyboard}
            onPointerMove={pointer}
            onPointerLeave={() => {
              if (interactive) selected.set(null);
            }}
            onBlur={() => {
              if (interactive) selected.set(null);
            }}
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100" height="100" aria-hidden="true">
              {rectangles.map((rect) => {
                const row = rows[rect.row];
                if (!row) return null;
                return (
                  <rect
                    key={row.node.id}
                    className="rk-treemap-leaf rk-chart-tone"
                    data-rk-node={row.node.id}
                    data-rk-root={rows[row.root]?.node.id}
                    data-rk-tone={toneOf(row.root)}
                    data-rk-active={selected.current === row.node.id || undefined}
                    x={rect.x}
                    y={rect.y}
                    width={rect.width}
                    height={rect.height}
                    vectorEffect="non-scaling-stroke"
                  >
                    <title>{`${row.path.join(" / ")}: ${quantity(row.sample)}`}</title>
                  </rect>
                );
              })}
            </svg>
            {rectangles.map((rect) => {
              const row = rows[rect.row];
              return row && rect.width >= 8 && rect.height >= 12 ? (
                <span
                  key={row.node.id}
                  className="rk-treemap-leaf-label"
                  aria-hidden="true"
                  style={
                    {
                      "--rk-treemap-x": `${rect.x}%`,
                      "--rk-treemap-y": `${rect.y}%`,
                      "--rk-treemap-width": `${rect.width}%`,
                      "--rk-treemap-height": `${rect.height}%`,
                    } as CSSProperties
                  }
                >
                  {row.node.label}
                  <span>{quantity(row.sample)}</span>
                </span>
              ) : null;
            })}
            {!rectangles.length && <span className="rk-chart-empty">{emptyLabel}</span>}
          </div>
          {showDataTable && (
            <div className="rk-sr-only">
              <table>
                <caption>{dataTableLabel ?? `${label} data`}</caption>
                <thead>
                  <tr>
                    <th scope="col">Path</th>
                    <th scope="col">Value{unit ? ` (${unit})` : ""}</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row) => (
                    <tr key={row.node.id} data-rk-node={row.node.id}>
                      <th scope="row">{row.path.join(" / ")}</th>
                      <td>{row.sample === undefined ? "—" : formatValue(row.sample)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
