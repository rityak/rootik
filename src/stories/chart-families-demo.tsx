import { useState } from "react";
import {
  AreaChart,
  BarChart,
  BarsList,
  Button,
  Heading,
  Legend,
  LineChart,
  Stack,
  Text,
  Tracker,
} from "../index";
import type { ChartCurve } from "../telemetry/chart-model";
import type { LineChartSeries } from "../telemetry/line-chart";

const categories = [
  { id: "alpha", label: "Alpha — локальный маршрут" },
  { id: "beta", label: "Beta — внешний маршрут" },
  { id: "gamma", label: "Gamma — резервный маршрут" },
  { id: "delta", label: "Delta — последняя группа" },
];
const baseLines: readonly LineChartSeries[] = [
  { id: "in", label: "Incoming", data: [-2, 0, 3, 5, 2] },
  { id: "out", label: "Outgoing", data: [1, 2, 2, 4, 3], dashed: true },
];
const ranked = [
  { id: "gain", label: "Gain", value: 8, description: "Added capacity" },
  { id: "loss", label: "Loss", value: -4 },
  { id: "zero", label: "Zero", value: 0 },
  { id: "missing", label: "Missing", value: null },
  { id: "invalid", label: "Invalid", value: Number.NaN },
  { id: "equal", label: "Equal gain", value: 8, disabled: true },
];
const intervals = [
  { id: "day1", label: "Monday", status: "Healthy", tone: "success" as const },
  { id: "day2", label: "Tuesday", status: "Maintenance", tone: "warning" as const },
  { id: "day3", label: "Wednesday", status: "Unavailable interval", disabled: true, tone: "muted" as const },
  { id: "day4", label: "Thursday", status: "Failure", tone: "danger" as const },
  { id: "day5", label: "Friday", status: "Unknown", tone: "muted" as const },
];
export function ChartFamiliesDemo() {
  const [sparse, setSparse] = useState(false);
  const [curve, setCurve] = useState<ChartCurve>("linear");
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [reject, setReject] = useState(false);
  const [visibilityCalls, setVisibilityCalls] = useState(0);
  const [mode, setMode] = useState("normal");
  const [duplicate, setDuplicate] = useState(false);
  const [horizontal, setHorizontal] = useState(false);
  const [barActive, setBarActive] = useState<string | null>(null);
  const [sort, setSort] = useState<"none" | "ascending" | "descending">("none");
  const [activated, setActivated] = useState("");
  const [rtl, setRtl] = useState(false);
  const [removeInterval, setRemoveInterval] = useState(false);
  const [staticCharts, setStaticCharts] = useState(false);
  const [legendDisabled, setLegendDisabled] = useState(false);
  const [mounted, setMounted] = useState(true);
  const extreme = mode === "extreme",
    adjacent = mode === "adjacent";
  const lines: readonly LineChartSeries[] =
    mode === "empty"
      ? []
      : mode === "single"
        ? [{ id: "in", label: "Incoming", data: [3] }]
        : extreme
          ? [{ id: "in", label: "Incoming", data: [-Number.MAX_VALUE, Number.MAX_VALUE, 0] }]
          : adjacent
            ? [
                {
                  id: "in",
                  label: "Incoming",
                  data: [Number.MAX_VALUE * (1 - Number.EPSILON), Number.MAX_VALUE],
                },
              ]
            : baseLines.map((row) => (sparse && row.id === "out" ? { ...row, data: [1, null, 2] } : row));
  const lineRows = duplicate ? [lines[0], lines[0]].filter((row) => row !== undefined) : lines;
  const barRows =
    mode === "empty"
      ? []
      : [
          {
            id: "in",
            label: "Incoming",
            data: extreme
              ? [-Number.MAX_VALUE, Number.MAX_VALUE, 0, null]
              : adjacent
                ? [Number.MAX_VALUE * (1 - Number.EPSILON), Number.MAX_VALUE]
                : sparse
                  ? [5, -3, 0, null]
                  : [5, -3, 0, 2],
          },
          { id: "out", label: "Outgoing", data: sparse ? [2, null, -1] : [2, 1, -1, 3] },
        ];
  const legendItems = [
    { id: "in", label: "Incoming", value: "5 requests" },
    { id: "out", label: "Outgoing", value: "3 requests", dashed: true },
    { id: "locked", label: "Locked series", value: "42", disabled: true },
  ];
  const changeHidden = (next: readonly string[]) => {
    setVisibilityCalls((n) => n + 1);
    if (!reject) setHidden(next);
  };
  return (
    <Stack gap={4}>
      <Stack direction="row" wrap>
        <Button onClick={() => setCurve("linear")}>Linear curves</Button>
        <Button onClick={() => setSparse(!sparse)}>Sparse chart samples</Button>
        <Button onClick={() => setCurve("smooth")}>Smooth curves</Button>
        <Button onClick={() => setCurve("step")}>Step curves</Button>
        <Button onClick={() => setReject(!reject)}>Reject chart changes: {String(reject)}</Button>
        <Button onClick={() => setMode("extreme")}>Extreme chart values</Button>
        <Button onClick={() => setMode("adjacent")}>Adjacent extreme bounds</Button>
        <Button onClick={() => setMode("empty")}>Empty charts</Button>
        <Button onClick={() => setMode("single")}>Single chart sample</Button>
        <Button onClick={() => setMode("normal")}>Restore chart data</Button>
        <Button onClick={() => setDuplicate(!duplicate)}>Duplicate chart IDs</Button>
        <Button onClick={() => setStaticCharts(!staticCharts)}>Static chart mode</Button>
        <Button onClick={() => setMounted(!mounted)}>{mounted ? "Unmount plots" : "Mount plots"}</Button>
      </Stack>
      <Heading level={3}>Series visibility</Heading>
      <Legend
        label="Standalone series legend"
        items={legendItems}
        hiddenSeries={hidden}
        onHiddenSeriesChange={changeHidden}
        interactive
        disabled={legendDisabled}
      />
      <Button onClick={() => setLegendDisabled(!legendDisabled)}>Disable standalone legend</Button>
      <Text as="p">
        Hidden IDs: <output aria-label="Hidden chart series">{JSON.stringify(hidden)}</output>. Requests:{" "}
        <output aria-label="Visibility change calls">{visibilityCalls}</output>
      </Text>
      {sparse && (
        <Text as="p">
          Outgoing skips 00:01 and ends at 00:02. Empty categories have no report; Gamma includes a real zero.
        </Text>
      )}
      {mounted && (
        <>
          <Heading level={3}>Line and area</Heading>
          <LineChart
            data-testid="family-line"
            label="Traffic lines"
            series={lineRows}
            labels={mode === "normal" ? ["00:00", "00:01", "00:02", "00:03", "00:04"] : undefined}
            curve={curve}
            hiddenSeries={hidden}
            onHiddenSeriesChange={changeHidden}
            legendInteractive
            interactive={!staticCharts}
            unit="requests"
            min={adjacent ? Number.MAX_VALUE * (1 - Number.EPSILON) : undefined}
            max={adjacent ? Number.MAX_VALUE : undefined}
          />
          <AreaChart
            data-testid="family-area"
            label="Traffic areas"
            series={lineRows.map((row) => ({ ...row, data: row.data.map((value) => value ?? Number.NaN) }))}
            curve={curve}
            min={-3}
            hiddenSeries={hidden}
            onHiddenSeriesChange={changeHidden}
            legendInteractive
            interactive={!staticCharts}
          />
          <Heading level={3}>Grouped categories</Heading>
          <Button onClick={() => setHorizontal(!horizontal)}>Horizontal bars</Button>
          <BarChart
            data-testid="family-bars"
            label="Route comparison"
            categories={
              duplicate
                ? [categories[0], categories[0]].filter((row) => row !== undefined)
                : mode === "empty"
                  ? []
                  : categories
            }
            series={barRows}
            orientation={horizontal ? "horizontal" : "vertical"}
            activeId={barActive}
            onActiveIdChange={(next) => {
              if (!reject) setBarActive(next);
            }}
            hiddenSeries={hidden}
            onHiddenSeriesChange={changeHidden}
            legendInteractive
            interactive={!staticCharts}
            unit="requests"
            min={adjacent ? Number.MAX_VALUE * (1 - Number.EPSILON) : undefined}
            max={adjacent ? Number.MAX_VALUE : undefined}
          />
          <output aria-label="Active bar category">{barActive ?? "none"}</output>
        </>
      )}
      <Heading level={3}>Ranking and status history</Heading>
      <Stack direction="row" wrap>
        <Button onClick={() => setSort("ascending")}>Sort ranking ascending</Button>
        <Button onClick={() => setSort("descending")}>Sort ranking descending</Button>
        <Button onClick={() => setSort("none")}>Restore ranking order</Button>
      </Stack>
      <BarsList
        label="Route ranking"
        items={
          mode === "empty"
            ? []
            : duplicate
              ? [ranked[0], ranked[0]].filter((row) => row !== undefined)
              : ranked
        }
        sort={sort}
        unit="requests"
        onItemActivate={setActivated}
      />
      <Stack direction="row" wrap>
        <Button onClick={() => setRtl(!rtl)}>RTL tracker</Button>
        <Button onClick={() => setRemoveInterval(!removeInterval)}>Remove inspected interval</Button>
      </Stack>
      <Tracker
        data-testid="family-tracker"
        label="Weekly availability"
        dir={rtl ? "rtl" : "ltr"}
        items={
          mode === "empty"
            ? []
            : duplicate
              ? [intervals[0], intervals[0]].filter((row) => row !== undefined)
              : intervals.filter((row) => !(removeInterval && row.id === "day2"))
        }
        onItemActivate={setActivated}
      />
      <Text as="p">
        Activated: <output aria-label="Activated chart item">{activated}</output>
      </Text>
    </Stack>
  );
}
