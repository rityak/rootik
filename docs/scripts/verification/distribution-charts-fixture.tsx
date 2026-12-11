import { useState } from "react";
import { Button, Heatmap, Histogram, RootikProvider, ScatterChart, Stack, Treemap } from "../../../src";
import type { TreemapNode } from "../../../src/telemetry/treemap";

const samples = Object.freeze([-2, -1, 0, 1, 2, 3, 4, null, Number.NaN, 8]);
const points = Object.freeze([
  Object.freeze({
    id: "a",
    label: "First series",
    data: Object.freeze([
      Object.freeze({ id: "a1", label: "First point", x: 0, y: 1 }),
      Object.freeze({ id: "a2", label: "Second point", x: 2, y: 3 }),
    ]),
  }),
  Object.freeze({
    id: "b",
    label: "Second series",
    data: Object.freeze([
      Object.freeze({ id: "b1", label: "Third point", x: 3, y: 2 }),
      Object.freeze({ id: "bad", label: "Incomplete point", x: null, y: 999 }),
    ]),
  }),
]);
const roots: readonly TreemapNode[] = Object.freeze([
  Object.freeze({
    id: "a",
    label: "Root A",
    value: 900,
    children: Object.freeze([
      Object.freeze({ id: "a1", label: "First leaf", value: 3 }),
      Object.freeze({ id: "a2", label: "Second leaf", value: 1 }),
      Object.freeze({ id: "az", label: "Zero leaf", value: 0 }),
      Object.freeze({ id: "an", label: "Missing leaf", value: null }),
    ]),
  }),
  Object.freeze({
    id: "b",
    label: "Root B",
    children: Object.freeze([Object.freeze({ id: "b1", label: "Third leaf", value: 4 })]),
  }),
]);
const cyclic: { id: string; label: string; children?: TreemapNode[] } = { id: "cycle", label: "Cycle" };
cyclic.children = [cyclic];
let deep: readonly TreemapNode[] = [{ id: "deep-leaf", label: "Leaf", value: 1 }];
for (let index = 0; index < 150; index++)
  deep = [{ id: `depth-${index}`, label: `Depth ${index}`, children: deep }];
const rows = [
  { id: "r1", label: "First row" },
  { id: "r2", label: "Second row" },
];
const columns = [
  { id: "c1", label: "First column" },
  { id: "c2", label: "Second column" },
  { id: "c3", label: "Third column" },
];
const cells = [
  { id: "r1c1", rowId: "r1", columnId: "c1", value: 0 },
  { id: "r1c2", rowId: "r1", columnId: "c2", value: 3 },
  { id: "r1c3", rowId: "r1", columnId: "c3", value: null },
  { id: "r2c1", rowId: "r2", columnId: "c1", value: 1 },
  { id: "r2c2", rowId: "r2", columnId: "c2", value: 2, disabled: true },
];

export function DistributionChartsFixture() {
  const [histogramMode, setHistogramMode] = useState("default"),
    [matrixMode, setMatrixMode] = useState("default"),
    [treeMode, setTreeMode] = useState("default"),
    [matrixDisabled, setMatrixDisabled] = useState(false),
    [rtl, setRtl] = useState(false),
    [removed, setRemoved] = useState(false),
    [staticPlots, setStaticPlots] = useState(false),
    [hiddenPayload, setHiddenPayload] = useState(""),
    [activePayload, setActivePayload] = useState(""),
    [submitted, setSubmitted] = useState(0);
  const constant = histogramMode === "constant",
    adjacent = histogramMode === "adjacent",
    tiny = histogramMode === "tiny";
  const data = constant
    ? [5, 5, 5, null]
    : adjacent
      ? [Number.MAX_VALUE * (1 - Number.EPSILON), Number.MAX_VALUE]
      : tiny
        ? [0, Number.MIN_VALUE, Number.MIN_VALUE * 2, Number.MIN_VALUE * 3]
        : samples;
  const nodes =
    treeMode === "cycle"
      ? [cyclic]
      : treeMode === "deep"
        ? deep
        : treeMode === "duplicate"
          ? [roots[0], roots[0]].filter((node) => node !== undefined)
          : treeMode === "empty-branch"
            ? [{ id: "branch", label: "Empty branch", value: 100, children: [] }]
            : roots.map((node) => ({
                ...node,
                children: node.children?.filter((leaf) => !(removed && leaf.id === "a1")),
              }));
  return (
    <Stack gap={4}>
      <Stack direction="row" wrap gap={1}>
        <Button onClick={() => setHistogramMode("constant")}>Constant bins</Button>
        <Button onClick={() => setHistogramMode("adjacent")}>Adjacent bins</Button>
        <Button onClick={() => setHistogramMode("tiny")}>Subnormal bins</Button>
        <Button onClick={() => setHistogramMode("invalid")}>Invalid bin edges</Button>
        <Button onClick={() => setHistogramMode("reversed")}>Reversed bin edges</Button>
        <Button onClick={() => setHistogramMode("default")}>Restore bins</Button>
        <Button onClick={() => setMatrixMode("duplicate")}>Duplicate matrix cell</Button>
        <Button onClick={() => setMatrixMode("orphan")}>Orphan matrix cell</Button>
        <Button onClick={() => setMatrixMode("limit")}>Bound matrix cells</Button>
        <Button onClick={() => setMatrixMode("default")}>Restore matrix</Button>
        <Button onClick={() => setMatrixDisabled(!matrixDisabled)}>Disable matrix</Button>
        <Button onClick={() => setRtl(!rtl)}>Contract RTL</Button>
        <Button onClick={() => setTreeMode("cycle")}>Cyclic hierarchy</Button>
        <Button onClick={() => setTreeMode("deep")}>Deep hierarchy</Button>
        <Button onClick={() => setTreeMode("duplicate")}>Duplicate tree node</Button>
        <Button onClick={() => setTreeMode("limit")}>Bound tree nodes</Button>
        <Button onClick={() => setTreeMode("empty-branch")}>Empty branch</Button>
        <Button onClick={() => setTreeMode("default")}>Restore hierarchy</Button>
        <Button onClick={() => setRemoved(!removed)}>Remove contract data</Button>
        <Button onClick={() => setStaticPlots(!staticPlots)}>Contract static mode</Button>
      </Stack>
      <Histogram
        data-testid="contract-histogram"
        label="Contract histogram"
        data={data}
        binCount={4}
        binEdges={
          histogramMode === "invalid"
            ? [0, 0, 1]
            : histogramMode === "reversed"
              ? [2, 1, 0]
              : constant || adjacent || tiny
                ? undefined
                : [-2, 0, 1, 4]
        }
        defaultActiveId="hist:-2:0:open"
        onActiveIdChange={(id) => setActivePayload(id ?? "none")}
        interactive={!staticPlots}
      />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted((count) => count + 1);
        }}
      >
        <ScatterChart
          data-testid="contract-scatter"
          label="Contract scatter"
          series={points.map((series) => ({
            ...series,
            data: series.data.filter((point) => !(removed && point.id === "a1")),
          }))}
          xMin={4}
          xMax={-1}
          yMin={4}
          yMax={-1}
          defaultActiveId="a1"
          defaultHiddenSeries={["future", "b"]}
          onHiddenSeriesChange={(ids) => setHiddenPayload(JSON.stringify(ids))}
          onActiveIdChange={(id) => setActivePayload(id ?? "none")}
          legendInteractive
          interactive={!staticPlots}
        />
        <fieldset disabled={matrixDisabled}>
          <legend>Native matrix scope</legend>
          <Heatmap
            data-testid="contract-heatmap"
            label="Contract heatmap"
            rows={rows}
            columns={columns}
            dir={rtl ? "rtl" : "ltr"}
            cells={
              matrixMode === "duplicate"
                ? [...cells, { id: "another", rowId: "r1", columnId: "c1", value: 5 }]
                : matrixMode === "orphan"
                  ? [{ id: "orphan", rowId: "unknown", columnId: "c1", value: 1 }]
                  : cells.filter((cell) => !(removed && cell.id === "r1c2"))
            }
            maxCells={matrixMode === "limit" ? 2 : undefined}
            defaultActiveId="r1c1"
            onActiveIdChange={(id) => setActivePayload(id ?? "none")}
            interactive={!staticPlots}
          />
        </fieldset>
        <Treemap
          data-testid="contract-treemap"
          label="Contract treemap"
          nodes={nodes}
          maxNodes={treeMode === "limit" ? 2 : undefined}
          defaultActiveId="a1"
          defaultHiddenSeries={["future", "b"]}
          onHiddenSeriesChange={(ids) => setHiddenPayload(JSON.stringify(ids))}
          onActiveIdChange={(id) => setActivePayload(id ?? "none")}
          legendInteractive
          interactive={!staticPlots}
        />
      </form>
      <output aria-label="Distribution contract hidden payload">{hiddenPayload}</output>
      <output aria-label="Distribution contract active payload">{activePayload}</output>
      <output aria-label="Distribution contract submits">{submitted}</output>
      <RootikProvider mode="light" clarity="minimal" data-testid="outer-distribution-provider">
        <Heatmap rows={rows} columns={columns} cells={cells} label="Outer matrix" />
        <RootikProvider mode="dark" clarity="rich" data-testid="inner-distribution-provider">
          <Heatmap rows={rows} columns={columns} cells={cells} label="Inner matrix" />
        </RootikProvider>
      </RootikProvider>
      <Button>After distribution contracts</Button>
    </Stack>
  );
}
