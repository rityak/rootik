# Distributions and matrices

Histogram, ScatterChart, Heatmap and Treemap are core exports. They use the existing semantic palette, native CSS and React 19 refs. Mount them under `RootikProvider` and import `rootik/styles.css` once. Loading, aggregation policy, persistence and transport remain application concerns.

## Numeric bins

Histogram accepts finite numeric samples; null/nonfinite samples are missing. Explicit `binEdges` must contain at least two strictly increasing finite values. Each bin contains its left edge and excludes its right edge, except the final bin, which includes both boundaries. Values outside explicit edges are excluded from counts and remain represented in the samples table.

```tsx
import { Histogram } from "rootik";

export function RequestLatencyDistribution() {
  return <Histogram label="Request latency" unit="ms"
    data={[-2, -1, 0, 1, 2, 3, 4, null]}
    binEdges={[-2, 0, 1, 4]}
  />;
}
```

The widths of nonuniform bins follow the numeric X scale. Height is count, not probability density; unequal interval widths should not be read as a density estimate. Without edges, `binCount` requests automatic bins (default 10, bounded to 1–100). Interpolated duplicate boundaries are removed, including adjacent representable values. Equal samples form a singleton impulse with their actual count rather than an invented broad interval. Finite extreme and subnormal samples use scaled calculations.

ArrowLeft/ArrowRight and Home/End inspect bins; Escape clears inspection. `activeId/defaultActiveId/onActiveIdChange` uses stable boundary-derived identities, rather than a mutable bin index. Controlled rejection preserves the accepted UI. `interactive={false}` removes plot inspection; the bins and raw-sample tables remain available. `showDataTable={false}` opts out of those tables when the application supplies equivalent accessible data. `formatValue` formats X values, `formatCount` formats counts; `dataTableLabel` and `sampleTableLabel` name the two tables.

## Independent X/Y coordinates

ScatterChart takes keyed series of keyed points. Point IDs must be unique across the entire chart; series IDs are independently unique. Only complete finite X/Y pairs contribute to domains and geometry. `xMin/xMax/yMin/yMax` set independent bounds; reversed finite bounds are reordered. Points outside an explicit domain are omitted from the plot rather than moved to an edge. Their original coordinates remain in the native data table, including hidden and incomplete points.

```tsx
import { useState } from "react";
import { ScatterChart, type ScatterChartSeries } from "rootik";

const measurements: readonly ScatterChartSeries[] = [
  { id: "local", label: "Local", data: [
    { id: "local-a", label: "Route A", x: 12, y: 8 },
    { id: "local-b", label: "Route B", x: 30, y: 4 },
  ] },
  { id: "remote", label: "Remote", data: [
    { id: "remote-a", label: "Route C", x: 45, y: 12 },
    { id: "remote-gap", label: "Pending", x: null, y: 10 },
  ] },
];
export function LatencyThroughput() {
  const [hidden, setHidden] = useState<readonly string[]>([]);
  return <ScatterChart label="Latency versus throughput" series={measurements}
    xUnit="ms" yUnit="MB/s" xMin={0} xMax={60} yMin={0} yMax={16}
    hiddenSeries={hidden} onHiddenSeriesChange={setHidden} legendInteractive
  />;
}
```

The existing Legend controls visibility; tones are assigned before filtering, and unknown hidden IDs remain preferences for future data. Left/Right and Home/End inspect visible, complete, in-domain points in input order. Escape clears inspection. Pointer inspection chooses the nearest point within `hitRadius` CSS pixels; coincident points resolve in input order. `pointRadius` controls visible geometry independently. Active ownership uses `activeId/defaultActiveId/onActiveIdChange`; removing a point does not select a different point with the same former index. `formatX/formatY` and `xUnit/yUnit` remain independent.

## Sparse matrix and hierarchical area

Heatmap is a native table with row/column headers and readable values. Supply keyed `rows`, `columns` and sparse keyed `cells`; each cell has `rowId`, `columnId` and `value`. Duplicate IDs, duplicate coordinates, orphan coordinates or collections exceeding `maxCells` produce an explicit error. A real zero is `0`; null/nonfinite and absent coordinates are `—`. Discrete intensity supplements the text on opaque surfaces and does not replace it.

Treemap receives hierarchical `nodes`. Branch weights come from finite nonnegative leaf values; a branch's own `value` is ignored, including when `children` is an empty array. Zero leaves receive no area; invalid values are missing. Layout uses deterministic, recursive slice-and-dice in input order with scaled weights. It is not a squarified or drilldown engine. The accessible table retains full paths and leaf values independently of visual labels and clipping.

```tsx
import { useState } from "react";
import { Heatmap, Stack, Treemap } from "rootik";

export function ResourceAllocation() {
  const [active, setActive] = useState<string | null>(null);
  return <Stack gap={3}>
    <Heatmap label="Resource use" unit="GB" interactive activeId={active} onActiveIdChange={setActive}
      rows={[{ id: "cpu", label: "CPU" }, { id: "memory", label: "Memory" }]}
      columns={[{ id: "morning", label: "Morning" }, { id: "evening", label: "Evening" }]}
      cells={[
        { id: "cpu-am", rowId: "cpu", columnId: "morning", value: 0 },
        { id: "cpu-pm", rowId: "cpu", columnId: "evening", value: 8 },
        { id: "memory-am", rowId: "memory", columnId: "morning", value: null },
      ]}
    />
    <output aria-label="Inspected resource cell">{active ?? "None"}</output>
    <Treemap label="Storage allocation" unit="GB" interactive legendInteractive nodes={[
      { id: "north", label: "North", children: [
        { id: "north-main", label: "Main", value: 6 },
        { id: "north-cache", label: "Cache", value: 2 },
      ] },
      { id: "south", label: "South", children: [{ id: "south-main", label: "Main", value: 4 }] },
    ]} />
  </Stack>;
}
```

Heatmap `interactive` defaults to false. When enabled, supplied cells use native buttons with one tab stop. Arrow keys move through available matrix cells; horizontal direction follows RTL. Home/End move within the row; Ctrl+Home/End move through the whole matrix. Disabled and absent cells are skipped. Focus location and the accepted active ID are separate; buttons request activation through their native click/Enter/Space behavior. Removing a focused cell repairs focus to an available cell. Native fieldset disabling remains effective. The local scroll viewport contains wide tables at narrow widths; the page itself need not overflow.

Treemap inspection is also opt-in (`interactive` defaults to false). Positive-area leaves follow input-order keyboard inspection; pointer selects a hit leaf. Branch Legend visibility is assigned at the top level, preserving root tones and hidden IDs. All-hidden data can be restored using the same Legend. Duplicate/cyclic, too-deep or oversized hierarchies produce an error instead of recursive traversal without bounds: `maxNodes` defaults to 1000 and caps at 10000; depth is limited to 100. Heatmap `maxCells` defaults to 10000 and caps at 100000. These bounds protect rendering; they do not provide virtualization.

Native attributes, styles and refs target each outer div. Tables are outside the plot's image semantics. Geometry is deterministic during SSR/hydration; numeric plots observe mounted dimensions and clean their observers/listeners on unmount. Matrix and hierarchy layouts need no chart clock. Minimal/reduced modes retain solid readable values without animation, gradient or blur. Names, empty/error labels and numeric formatters belong to each component's public props. See [composition and targets](composition-and-targets.md) for related proportion and target charts.
