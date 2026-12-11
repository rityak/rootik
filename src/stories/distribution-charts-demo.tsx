import { useEffect, useRef, useState } from "react";
import { Button, Heading, Heatmap, Histogram, ScatterChart, Stack, Text, Treemap } from "../index";
import type { HeatmapCell } from "../telemetry/heatmap";
import type { ScatterChartSeries } from "../telemetry/scatter-chart";
import type { TreemapNode } from "../telemetry/treemap";

const rows = [
  { id: "cpu", label: "CPU" },
  { id: "memory", label: "Memory — retained allocation" },
  { id: "disk", label: "Disk" },
];
const columns = [
  { id: "morning", label: "Morning" },
  { id: "noon", label: "Noon" },
  { id: "evening", label: "Evening" },
];
const cells: readonly HeatmapCell[] = [
  { id: "cpu-am", rowId: "cpu", columnId: "morning", value: 0 },
  { id: "cpu-noon", rowId: "cpu", columnId: "noon", value: 8 },
  { id: "cpu-pm", rowId: "cpu", columnId: "evening", value: null },
  { id: "mem-am", rowId: "memory", columnId: "morning", value: 4 },
  { id: "mem-noon", rowId: "memory", columnId: "noon", value: 5, disabled: true },
  { id: "mem-pm", rowId: "memory", columnId: "evening", value: Number.NaN },
  { id: "disk-am", rowId: "disk", columnId: "morning", value: 0.5 },
  { id: "disk-noon", rowId: "disk", columnId: "noon", value: -1 },
];
const pointSeries: readonly ScatterChartSeries[] = [
  {
    id: "north",
    label: "North",
    data: [
      { id: "n1", label: "Origin", x: 0, y: 0 },
      { id: "n2", label: "North peak", x: 2, y: 4 },
      { id: "n3", label: "North edge", x: 5, y: 1 },
      { id: "n-missing", label: "North missing", x: 3, y: null },
      { id: "n-out", label: "North outside", x: 12, y: 8 },
    ],
  },
  {
    id: "south",
    label: "South",
    data: [
      { id: "s1", label: "South first", x: 1, y: 2 },
      { id: "s2", label: "South next", x: 3, y: 3 },
      { id: "s3", label: "Overlap", x: 2, y: 4 },
      { id: "s-missing", label: "South missing", x: null, y: 100 },
    ],
  },
];
const hierarchy: readonly TreemapNode[] = [
  {
    id: "north",
    label: "North",
    value: 999,
    children: [
      { id: "north-main", label: "Main", value: 6 },
      { id: "north-backup", label: "Backup", value: 2 },
      { id: "north-zero", label: "Zero", value: 0 },
      { id: "north-missing", label: "Missing", value: null },
      { id: "north-pool", label: "Pool", children: [{ id: "north-late", label: "Late", value: 2 }] },
    ],
  },
  {
    id: "south",
    label: "South",
    children: [
      { id: "south-direct", label: "Direct", value: 3 },
      { id: "south-negative", label: "Negative", value: -3 },
      { id: "south-missing", label: "Unreported", value: Number.NaN },
    ],
  },
];

export function DistributionChartsDemo() {
  const [mode, setMode] = useState("normal"),
    [automatic, setAutomatic] = useState(false),
    [clipped, setClipped] = useState(false),
    [rtl, setRtl] = useState(false),
    [removed, setRemoved] = useState(false),
    [reject, setReject] = useState(false),
    [staticCharts, setStaticCharts] = useState(false),
    [mounted, setMounted] = useState(true),
    [hidden, setHidden] = useState<readonly string[]>([]),
    [visibilityCalls, setVisibilityCalls] = useState(0),
    [histogramActive, setHistogramActive] = useState<string | null>(null),
    [scatterActive, setScatterActive] = useState<string | null>(null),
    [matrixActive, setMatrixActive] = useState<string | null>(null),
    [treeActive, setTreeActive] = useState<string | null>(null),
    [activeCalls, setActiveCalls] = useState(0),
    [tags, setTags] = useState(""),
    [submits, setSubmits] = useState(0);
  const histogram = useRef<HTMLDivElement>(null),
    scatter = useRef<HTMLDivElement>(null),
    matrix = useRef<HTMLDivElement>(null),
    tree = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setTags(
      (mounted
        ? [histogram.current, scatter.current, matrix.current, tree.current]
        : [null, null, null, null]
      )
        .map((node) => node?.tagName ?? "none")
        .join(","),
    );
  }, [mounted]);
  const extreme = mode === "extreme",
    tiny = mode === "tiny",
    missing = mode === "missing",
    empty = mode === "empty",
    invalid = mode === "invalid";
  const samples = empty
    ? []
    : missing
      ? [null, Number.NaN, Infinity]
      : extreme
        ? [-Number.MAX_VALUE, 0, Number.MAX_VALUE, Number.MAX_VALUE]
        : tiny
          ? [0, Number.MIN_VALUE, Number.MIN_VALUE * 2, Number.MIN_VALUE * 3]
          : [-2, -1, 0, 1, 2, 3, 4, null, Number.NaN, 8];
  const series: readonly ScatterChartSeries[] = empty
    ? []
    : pointSeries.map((series) => ({
        ...series,
        data: series.data
          .filter((point) => !(removed && point.id === "n2"))
          .map((point, index) => ({
            ...point,
            id: invalid ? "duplicate" : point.id,
            x: missing
              ? null
              : extreme
                ? index % 2
                  ? Number.MAX_VALUE
                  : -Number.MAX_VALUE
                : tiny
                  ? Number.MIN_VALUE * (index + 1)
                  : point.x,
            y: missing
              ? Number.NaN
              : extreme
                ? index % 2
                  ? -Number.MAX_VALUE
                  : Number.MAX_VALUE
                : tiny
                  ? Number.MIN_VALUE * (index + 2)
                  : point.y,
          })),
      }));
  const matrixCells = empty
    ? []
    : cells
        .filter((cell) => !(removed && cell.id === "cpu-noon"))
        .map((cell, index) => ({
          ...cell,
          rowId: invalid ? "unknown" : cell.rowId,
          value: missing
            ? null
            : extreme
              ? index % 2
                ? Number.MAX_VALUE
                : -Number.MAX_VALUE
              : tiny
                ? Number.MIN_VALUE * index
                : cell.value,
        }));
  const mapNodes = (nodes: readonly TreemapNode[]): readonly TreemapNode[] =>
    nodes
      .filter((node) => !(removed && node.id === "north-main"))
      .map((node) => ({
        ...node,
        id: invalid ? "duplicate" : node.id,
        value: node.children
          ? node.value
          : missing
            ? null
            : extreme
              ? Number.MAX_VALUE
              : tiny
                ? Number.MIN_VALUE
                : node.value,
        children: node.children ? mapNodes(node.children) : undefined,
      }));
  const nodes = empty ? [] : mapNodes(hierarchy);
  const choose = (setter: (value: string | null) => void) => (value: string | null) => {
    setActiveCalls((count) => count + 1);
    if (!reject) setter(value);
  };
  const changeHidden = (value: readonly string[]) => {
    setVisibilityCalls((count) => count + 1);
    if (!reject) setHidden(value);
  };
  return (
    <Stack gap={4} style={{ minWidth: 0 }}>
      <Stack direction="row" wrap gap={1}>
        <Button onClick={() => setMode("extreme")}>Extreme data</Button>
        <Button onClick={() => setMode("tiny")}>Tiny data</Button>
        <Button onClick={() => setMode("missing")}>Missing data</Button>
        <Button onClick={() => setMode("empty")}>Empty data</Button>
        <Button onClick={() => setMode("invalid")}>Invalid IDs</Button>
        <Button onClick={() => setMode("normal")}>Normal data</Button>
        <Button onClick={() => setAutomatic(!automatic)} aria-pressed={automatic}>
          Auto bins
        </Button>
        <Button onClick={() => setClipped(!clipped)} aria-pressed={clipped}>
          Clip XY
        </Button>
        <Button onClick={() => setRtl(!rtl)} aria-pressed={rtl}>
          RTL matrix
        </Button>
        <Button onClick={() => setRemoved(!removed)} aria-pressed={removed}>
          Remove data
        </Button>
        <Button onClick={() => setReject(!reject)} aria-pressed={reject}>
          Reject changes
        </Button>
        <Button onClick={() => setStaticCharts(!staticCharts)} aria-pressed={staticCharts}>
          Static plots
        </Button>
        <Button onClick={() => setMounted(!mounted)}>{mounted ? "Unmount plots" : "Mount plots"}</Button>
      </Stack>
      <Text as="p">
        Intervals include their left edge; the last includes its right edge. Blank pairs and missing matrix
        values stay distinct from zero.
      </Text>
      <output aria-label="Distribution refs">{tags}</output>
      <output aria-label="Distribution active requests">{activeCalls}</output>
      <output aria-label="Distribution visibility requests">{visibilityCalls}</output>
      <output aria-label="Distribution submits">{submits}</output>
      {mounted && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSubmits((count) => count + 1);
          }}
        >
          <Stack gap={4} style={{ minWidth: 0 }}>
            <Heading level={3}>Request distribution</Heading>
            <Histogram
              ref={histogram}
              data-testid="distribution-histogram"
              label="Request latency distribution"
              data={samples}
              binCount={4}
              binEdges={
                invalid
                  ? [0, 1, 1]
                  : automatic || extreme || tiny || missing || empty
                    ? undefined
                    : [-2, 0, 1, 4]
              }
              unit="ms"
              activeId={histogramActive}
              onActiveIdChange={choose(setHistogramActive)}
              interactive={!staticCharts}
            />
            <output aria-label="Active histogram bin">{histogramActive ?? "none"}</output>
            <Heading level={3}>Independent coordinates</Heading>
            <ScatterChart
              ref={scatter}
              data-testid="distribution-scatter"
              label="Latency versus throughput"
              series={series}
              xUnit="ms"
              yUnit="MB/s"
              xMin={clipped ? 0 : undefined}
              xMax={clipped ? 4 : undefined}
              yMin={clipped ? 0 : undefined}
              yMax={clipped ? 4 : undefined}
              hiddenSeries={hidden}
              onHiddenSeriesChange={changeHidden}
              legendInteractive
              activeId={scatterActive}
              onActiveIdChange={choose(setScatterActive)}
              interactive={!staticCharts}
            />
            <output aria-label="Active scatter point">{scatterActive ?? "none"}</output>
            <Heading level={3}>Resource matrix</Heading>
            <Heatmap
              ref={matrix}
              data-testid="distribution-heatmap"
              label="Resource use matrix"
              rows={empty ? [] : rows}
              columns={columns}
              cells={matrixCells}
              dir={rtl ? "rtl" : "ltr"}
              unit="GB"
              activeId={matrixActive}
              onActiveIdChange={choose(setMatrixActive)}
              interactive={!staticCharts}
            />
            <output aria-label="Active matrix cell">{matrixActive ?? "none"}</output>
            <Heading level={3}>Hierarchical composition</Heading>
            <Treemap
              ref={tree}
              data-testid="distribution-treemap"
              label="Route allocation"
              nodes={nodes}
              hiddenSeries={hidden}
              onHiddenSeriesChange={changeHidden}
              legendInteractive
              activeId={treeActive}
              onActiveIdChange={choose(setTreeActive)}
              interactive={!staticCharts}
              unit="GB"
            />
            <output aria-label="Active treemap leaf">{treeActive ?? "none"}</output>
          </Stack>
        </form>
      )}
      <Button>After distribution charts</Button>
    </Stack>
  );
}
