import { useState } from "react";
import {
  BulletChart,
  Button,
  DonutChart,
  Gauge,
  RootikProvider,
  Stack,
  StackedBarChart,
  WaffleChart,
} from "../../../src";

const categories = Object.freeze([
  Object.freeze({ id: "a", label: "First" }),
  Object.freeze({ id: "b", label: "Second" }),
]);
const thirds = Object.freeze([
  Object.freeze({ id: "a", label: "One", value: 1 }),
  Object.freeze({ id: "b", label: "Two", value: 1 }),
  Object.freeze({ id: "c", label: "Three", value: 1 }),
]);
const plainSeries = Object.freeze([
  Object.freeze({ id: "a", label: "One", data: Object.freeze([6, 4]) }),
  Object.freeze({ id: "b", label: "Two", data: Object.freeze([3, -4]) }),
]);

export function CompositionChartsFixture() {
  const [data, setData] = useState("thirds"),
    [config, setConfig] = useState("default"),
    [staticInspection, setStaticInspection] = useState(true),
    [calls, setCalls] = useState(0),
    [payload, setPayload] = useState("");
  const items =
    data === "tiny"
      ? thirds.slice(0, 2).map((item) => ({ ...item, value: Number.MIN_VALUE }))
      : data === "fractions"
        ? thirds.map((item, index) => ({ ...item, value: [0.125, 0.375, 0.5][index] ?? 0 }))
        : thirds;
  const cells =
      config === "maximum" ? 100_000 : config === "minimum" ? -5 : config === "nonfinite" ? Infinity : 7,
    columns =
      config === "maximum" ? 1000 : config === "minimum" ? -2 : config === "nonfinite" ? Number.NaN : 4;
  return (
    <Stack gap={4}>
      <Stack direction="row" wrap>
        <Button onClick={() => setData("tiny")}>Subnormal composition quantities</Button>
        <Button onClick={() => setData("fractions")}>Exact fractional quantities</Button>
        <Button onClick={() => setConfig("maximum")}>Maximum waffle config</Button>
        <Button onClick={() => setConfig("minimum")}>Minimum waffle config</Button>
        <Button onClick={() => setConfig("nonfinite")}>Nonfinite waffle config</Button>
        <Button onClick={() => setStaticInspection(!staticInspection)}>Toggle contract inspection</Button>
      </Stack>
      <DonutChart
        data-testid="contract-donut"
        label="Uncontrolled composition"
        items={items}
        defaultHiddenSeries={["future", "b"]}
        onHiddenSeriesChange={(next) => setPayload(JSON.stringify(next))}
        legendInteractive
        formatValue={String}
      />
      <output aria-label="Composition default payload">{payload}</output>
      <WaffleChart
        data-testid="contract-waffle"
        label="Exact allocation"
        items={items}
        cells={cells}
        columns={columns}
        formatValue={String}
      />
      <StackedBarChart
        data-testid="contract-stacked"
        label="Default stack inspection"
        categories={categories}
        series={plainSeries}
        defaultActiveId="b"
        min={10}
        max={-10}
        interactive={!staticInspection}
        onActiveIdChange={() => setCalls((n) => n + 1)}
      />
      <output aria-label="Composition default inspection calls">{calls}</output>
      <StackedBarChart
        data-testid="sign-stacked"
        label="Unequal magnitude signs"
        mode="percent"
        categories={[{ id: "a", label: "Tiny negative with huge positive" }]}
        series={[
          { id: "positive", label: "Huge positive", data: [1e200] },
          { id: "negative", label: "Tiny negative", data: [-1e-200] },
        ]}
        interactive={false}
      />
      <StackedBarChart
        data-testid="tiny-stacked"
        label="Subnormal absolute stack"
        categories={[{ id: "a", label: "Two smallest quantities" }]}
        series={[
          { id: "one", label: "First tiny", data: [Number.MIN_VALUE] },
          { id: "two", label: "Second tiny", data: [Number.MIN_VALUE] },
        ]}
        interactive={false}
        formatValue={String}
      />
      <BulletChart
        data-testid="invalid-target-bullet"
        label="Missing goal and reversed intervals"
        value={-3}
        target={Number.NaN}
        min={10}
        max={-10}
        ranges={[
          { id: "missing", label: "Missing interval endpoint", from: Number.NaN, to: 5 },
          { id: "reversed", label: "Reversed interval", from: 8, to: -8 },
        ]}
      />
      <Gauge
        data-testid="tiny-target-gauge"
        label="Subnormal measurement"
        value={Number.MIN_VALUE}
        min={0}
        max={Number.MIN_VALUE}
        target={null}
        formatValue={String}
      />
      <RootikProvider mode="light" clarity="minimal" data-testid="outer-composition-provider">
        <DonutChart items={thirds} label="Outer proportions" />
        <RootikProvider mode="dark" clarity="rich" data-testid="inner-composition-provider">
          <DonutChart items={thirds} label="Inner proportions" />
        </RootikProvider>
      </RootikProvider>
      <Button>After composition contracts</Button>
    </Stack>
  );
}
