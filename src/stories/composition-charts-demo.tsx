import { useEffect, useRef, useState } from "react";
import {
  BulletChart,
  Button,
  DonutChart,
  Gauge,
  Heading,
  Stack,
  StackedBarChart,
  Text,
  WaffleChart,
} from "../index";

const categories = Object.freeze([
  { id: "a", label: "Alpha — локальный маршрут" },
  { id: "b", label: "Beta — внешний маршрут" },
  { id: "c", label: "Gamma — резервный маршрут" },
]);
const baseItems = Object.freeze([
  Object.freeze({ id: "one", label: "Primary route", value: 6 }),
  Object.freeze({ id: "two", label: "Secondary route", value: 3 }),
  Object.freeze({ id: "three", label: "Reserve route", value: 1 }),
  Object.freeze({ id: "zero", label: "Real zero", value: 0 }),
  Object.freeze({ id: "missing", label: "Missing route", value: null }),
  Object.freeze({ id: "negative", label: "Invalid negative", value: -2 }),
]);
export function CompositionChartsDemo() {
  const [mode, setMode] = useState("normal");
  const [percent, setPercent] = useState(false),
    [horizontal, setHorizontal] = useState(false);
  const [hidden, setHidden] = useState<readonly string[]>(["future"]);
  const [reject, setReject] = useState(false),
    [calls, setCalls] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const [staticCharts, setStaticCharts] = useState(false),
    [mounted, setMounted] = useState(true);
  const [bounds, setBounds] = useState("normal"),
    [tiny, setTiny] = useState(false);
  const [tags, setTags] = useState(""),
    [submits, setSubmits] = useState(0);
  const stacked = useRef<HTMLDivElement>(null),
    donut = useRef<HTMLDivElement>(null),
    waffle = useRef<HTMLDivElement>(null),
    bullet = useRef<HTMLDivElement>(null),
    gauge = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setTags([stacked, donut, waffle, bullet, gauge].map((entry) => entry.current?.tagName).join(","));
  }, []);
  const changeHidden = (next: readonly string[]) => {
    setCalls((n) => n + 1);
    if (!reject) setHidden(next);
  };
  const extreme = mode === "extreme",
    missing = mode === "missing",
    zero = mode === "zero";
  const items =
    mode === "empty"
      ? []
      : mode === "single"
        ? [{ id: "one", label: "Primary route", value: 1 }]
        : mode === "duplicate"
          ? [...baseItems.slice(0, 1), ...baseItems.slice(0, 1)]
          : baseItems.map((item, index) => ({
              ...item,
              value: extreme
                ? index < 3
                  ? Number.MAX_VALUE
                  : item.value
                : missing
                  ? Number.NaN
                  : zero
                    ? 0
                    : item.value,
            }));
  const series =
    mode === "empty"
      ? []
      : [
          {
            id: "one",
            label: "Primary route",
            data: extreme
              ? [Number.MAX_VALUE, -Number.MAX_VALUE, 0]
              : missing
                ? [null, Number.NaN, null]
                : zero
                  ? [0, 0, 0]
                  : [6, -4, 0],
          },
          {
            id: "two",
            label: "Secondary route",
            data: extreme
              ? [Number.MAX_VALUE, -Number.MAX_VALUE, 0]
              : missing
                ? []
                : zero
                  ? [0, 0, 0]
                  : [3, 2, null],
          },
          {
            id: "three",
            label: "Reserve route",
            data: extreme
              ? [Number.MAX_VALUE, -Number.MAX_VALUE, 0]
              : missing
                ? []
                : zero
                  ? [0, 0, 0]
                  : [1, -2, 1],
          },
        ];
  const min =
    bounds === "reverse" ? 100 : bounds === "equal" ? 50 : bounds === "extreme" ? -Number.MAX_VALUE : 0;
  const max =
    bounds === "reverse" ? 0 : bounds === "equal" ? 50 : bounds === "extreme" ? Number.MAX_VALUE : 100;
  const value = missing ? null : zero ? 0 : extreme ? Number.MAX_VALUE : bounds === "outside" ? 150 : 65;
  const target = bounds === "outside" ? -20 : 80;
  return (
    <Stack gap={4}>
      <Stack direction="row" wrap>
        {["normal", "extreme", "zero", "missing", "empty", "single", "duplicate"].map((value) => (
          <Button key={value} onClick={() => setMode(value)}>
            Composition {value}
          </Button>
        ))}
        <Button onClick={() => setPercent(!percent)}>Percent stacks: {String(percent)}</Button>
        <Button onClick={() => setHorizontal(!horizontal)}>Horizontal stacks: {String(horizontal)}</Button>
        <Button onClick={() => setReject(!reject)}>Reject changes: {String(reject)}</Button>
        <Button onClick={() => setStaticCharts(!staticCharts)}>Static stacked inspection</Button>
        <Button onClick={() => setTiny(!tiny)}>Seven waffle cells</Button>
        <Button onClick={() => setMounted(!mounted)}>
          {mounted ? "Unmount composition charts" : "Mount composition charts"}
        </Button>
      </Stack>
      <Text as="p">
        Hidden: <output aria-label="Composition hidden IDs">{JSON.stringify(hidden)}</output>. Requests:{" "}
        <output aria-label="Composition requests">{calls}</output>. Active:{" "}
        <output aria-label="Composition active ID">{active ?? "none"}</output>
      </Text>
      <output aria-label="Composition refs">{tags}</output>
      <output aria-label="Composition submits">{submits}</output>
      {mounted && (
        <>
          <Heading level={3}>Signed category composition</Heading>
          <Text as="p">
            Percent mode normalizes each positive and negative side independently. Missing samples keep their
            slots.
          </Text>
          <StackedBarChart
            ref={stacked}
            data-testid="composition-stacked"
            label="Route stacks"
            categories={
              mode === "empty"
                ? []
                : mode === "duplicate"
                  ? [...categories.slice(0, 1), ...categories.slice(0, 1)]
                  : categories
            }
            series={series}
            mode={percent ? "percent" : "absolute"}
            orientation={horizontal ? "horizontal" : "vertical"}
            activeId={active}
            onActiveIdChange={(id) => {
              if (!reject) setActive(id);
            }}
            hiddenSeries={hidden}
            onHiddenSeriesChange={changeHidden}
            legendInteractive
            interactive={!staticCharts}
            unit="requests"
          />
          <Heading level={3}>Proportions</Heading>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSubmits((n) => n + 1);
            }}
          >
            <Stack gap={4}>
              <DonutChart
                ref={donut}
                data-testid="composition-donut"
                label="Route shares"
                items={items}
                hiddenSeries={hidden}
                onHiddenSeriesChange={changeHidden}
                legendInteractive
                unit="requests"
              />
              <WaffleChart
                ref={waffle}
                data-testid="composition-waffle"
                label="Discrete route shares"
                items={items}
                hiddenSeries={hidden}
                onHiddenSeriesChange={changeHidden}
                legendInteractive
                cells={tiny ? 7 : 100}
                columns={tiny ? 4 : 10}
                unit="requests"
              />
            </Stack>
          </form>
          <Heading level={3}>Measurements and goals</Heading>
          <Stack direction="row" wrap>
            {["normal", "reverse", "equal", "extreme", "outside"].map((value) => (
              <Button key={value} onClick={() => setBounds(value)}>
                Target bounds {value}
              </Button>
            ))}
          </Stack>
          <BulletChart
            ref={bullet}
            data-testid="composition-bullet"
            label="Capacity target"
            value={value}
            target={target}
            min={min}
            max={max}
            unit="GB"
            ranges={
              mode === "duplicate"
                ? [
                    { id: "a", label: "First", from: 0, to: 50 },
                    { id: "a", label: "Duplicate", from: 50, to: 100 },
                  ]
                : [
                    { id: "low", label: "Reserved", from: 0, to: 50, tone: "secondary" },
                    { id: "high", label: "Available", from: 50, to: 100, tone: "success" },
                  ]
            }
          />
          <Gauge
            ref={gauge}
            data-testid="composition-gauge"
            label="Capacity gauge"
            value={value}
            target={target}
            min={min}
            max={max}
            unit="GB"
          />
        </>
      )}
    </Stack>
  );
}
