# Composition and targets

StackedBarChart compares composition across categories. DonutChart shows continuous proportions; WaffleChart rounds proportions to a bounded grid. BulletChart and Gauge show a measurement against a scale and an optional independent target. All five are core exports; import `rootik/styles.css` once.

## Signed stacks

Categories and series use stable unique IDs. Series data follow category indices; null/nonfinite samples remain missing. Positive and negative stacks start at zero independently. `mode="percent"` normalizes each sign separately, so a category containing both signs spans −100% to +100%. The native data table always retains source quantities through `formatValue`, rather than the normalized percentages.

```tsx
import { StackedBarChart } from "rootik";

export function RouteComposition() {
  return <StackedBarChart
    label="Route composition" unit="requests" mode="percent"
    categories={[{ id: "today", label: "Today" }, { id: "yesterday", label: "Yesterday" }]}
    series={[
      { id: "accepted", label: "Accepted", data: [60, 30], tone: "success" },
      { id: "rejected", label: "Rejected", data: [-10, -5], tone: "danger" },
    ]}
    legendInteractive
  />;
}
```

`orientation="horizontal"` changes the category inspection keys to Up/Down; vertical charts use Left/Right. Home/End inspect the first/last category; Escape clears inspection. `interactive={false}` removes plot keyboard/pointer inspection. `activeId/defaultActiveId/onActiveIdChange` and `hiddenSeries/defaultHiddenSeries/onHiddenSeriesChange` follow controlled ownership: a rejected request leaves the accepted UI unchanged. Unknown hidden IDs remain preferences for later data. Tones are assigned before filtering.

`min/max` use source units in absolute mode and percentages in percent mode. Reversed finite bounds are normalized; geometry clamps to the domain. Totals are accumulated in scaled space, so finite samples whose sum exceeds JavaScript's number range still draw correctly. Such aggregate axis ticks use scientific text (for example `3.595e+308`); each source cell remains representable. `formatValue` receives finite source samples or finite axis values.

## Proportions and discrete rounding

Only finite nonnegative quantities participate in a composition. Null, nonfinite and negative quantities display `—` in the legend/table; a real zero retains `0` and receives no area. An all-zero, all-missing or all-hidden composition displays `emptyLabel` (default “No data”). Its legend remains available to restore hidden items.

```tsx
import { useState } from "react";
import { DonutChart, WaffleChart, type CompositionChartItem } from "rootik";

const shares: readonly CompositionChartItem[] = [
  { id: "local", label: "Local", value: 6 },
  { id: "remote", label: "Remote", value: 3 },
  { id: "reserve", label: "Reserve", value: 1 },
];
export function Shares() {
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const common = { items: shares, hiddenSeries: hidden, onHiddenSeriesChange: setHidden, legendInteractive: true };
  return <>
    <DonutChart {...common} label="Traffic shares" thickness={18} />
    <WaffleChart {...common} label="Traffic units" cells={100} columns={10} />
  </>;
}
```

Waffle allocation uses largest remainders; ties follow input order. The grid contains exactly `cells` whenever a positive visible quantity exists, and the native table preserves the original values even if a small positive category receives no cell. Cell count is bounded to 1–1000 (default 100), columns to 1–50 and the cell count (default 10); fractions are floored and nonfinite settings use defaults. Donut thickness is bounded to 1–47 units of the 100-unit SVG viewBox (default 20). Both plot heights default to 220 CSS pixels scaled by the Provider font scale.

## Measurements, goals and intervals

```tsx
import { BulletChart, Gauge } from "rootik";

export function Capacity() {
  return <>
    <BulletChart label="Storage capacity" value={65} target={80} unit="GB"
      ranges={[
        { id: "reserved", label: "Reserved", from: 0, to: 50, tone: "secondary" },
        { id: "available", label: "Available", from: 50, to: 100, tone: "success" },
      ]}
    />
    <Gauge label="Capacity dial" value={65} target={80} unit="GB" />
  </>;
}
```

The default domain is 0–100. Finite reversed bounds are reordered; equal bounds expand to a finite nonzero range. Out-of-range measurements/targets clamp only their geometry. The summary/table and native meter `aria-valuetext` retain the original value. Missing/nonfinite measurements render no meter, bar or needle; an independent finite target can remain visible. Bullet ranges support reversed intervals, clip to the domain, and omit nonfinite geometry while keeping interval names and missing values in the table. Overlapping ranges paint in input order. A static range legend exposes interval names and boundaries; set `showRangeLegend={false}` to omit it. Duplicate range/item/category/series IDs display an explicit error.

Plots are static images separate from native legends and accessible data tables. Valid scalar measurements additionally expose a clipped native meter. Tables are included by default; `showDataTable={false}` is available when the application supplies an equivalent accessible presentation. `label`, `dataTableLabel`, `targetLabel`, `missingLabel`, `emptyLabel`, `invalidDataLabel` and `formatValue` localize the applicable component. Use `formatValue={String}` when every representable digit matters.

Rendering is deterministic during SSR/hydration, uses current semantic tokens and has no chart runtime dependency, background animation, gradient or blur. `minimal`, reduced preferences and nested Providers keep the same values and controls. Data loading, domain policy and persistence belong to the application. Continue with [lines and categorical charts](categorical-and-line-charts.md) for shared legend contracts.
