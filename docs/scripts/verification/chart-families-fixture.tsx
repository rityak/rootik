import { useEffect, useRef, useState } from "react";
import { BarChart, BarsList, Button, Legend, LineChart, Stack, Tracker } from "../../../src";

const categories = [
  { id: "a", label: "First" },
  { id: "b", label: "Second" },
  { id: "c", label: "Third" },
];
const series = [
  { id: "a", label: "One", data: [-5, 0, 10] },
  { id: "b", label: "Two", data: [1, 2, 3] },
];
const frozen = Object.freeze(
  [
    { id: "plus", label: "Positive", value: 8 },
    { id: "minus", label: "Negative", value: -4 },
    { id: "zero", label: "Zero", value: 0 },
  ].map((item) => Object.freeze(item)),
);
export function ChartContracts() {
  const legend = useRef<HTMLFieldSetElement>(null),
    line = useRef<HTMLDivElement>(null),
    bar = useRef<HTMLDivElement>(null),
    list = useRef<HTMLUListElement>(null),
    tracker = useRef<HTMLDivElement>(null);
  const [tags, setTags] = useState("");
  const [payload, setPayload] = useState("");
  const [submitted, setSubmitted] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [staticBars, setStaticBars] = useState(false);
  const [barCalls, setBarCalls] = useState(0);
  useEffect(() => {
    setTags(
      [legend.current, line.current, bar.current, list.current, tracker.current]
        .map((node) => node?.tagName)
        .join(","),
    );
  }, []);
  return (
    <Stack gap={3}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted((n) => n + 1);
        }}
      >
        <Legend
          ref={legend}
          label="Contract legend"
          items={[
            { id: "a", label: "One", value: 0 },
            { id: "b", label: "Two", value: Number.NaN, disabled: true },
          ]}
          interactive
          defaultHiddenSeries={["future"]}
          onHiddenSeriesChange={(next) => setPayload(JSON.stringify(next))}
        />
        <Button type="submit">Submit contract form</Button>
      </form>
      <output aria-label="Contract refs">{tags}</output>
      <output aria-label="Contract hidden payload">{payload}</output>
      <output aria-label="Contract submit count">{submitted}</output>
      <LineChart
        ref={line}
        label="Uncontrolled line"
        series={series}
        defaultHiddenSeries={["b"]}
        legendInteractive
      />
      <BarChart
        ref={bar}
        label="Uncontrolled bars"
        interactive={!staticBars}
        onActiveIdChange={() => setBarCalls((n) => n + 1)}
        categories={categories}
        series={series}
        defaultActiveId="b"
        min={reverse ? 10 : -10}
        max={reverse ? -10 : 10}
      />
      <Button onClick={() => setReverse(!reverse)}>Reverse bar bounds</Button>
      <Button onClick={() => setStaticBars(!staticBars)}>Static contract bars</Button>
      <output aria-label="Contract bar calls">{barCalls}</output>
      <BarsList ref={list} label="Frozen ranking" items={frozen} sort="descending" />
      <fieldset disabled={disabled}>
        <legend>Native status scope</legend>
        <Tracker
          ref={tracker}
          label="Contract intervals"
          items={[
            { id: "a", label: "First", status: "Ready" },
            { id: "b", label: "Second", status: "Ready" },
          ]}
        />
      </fieldset>
      <Button onClick={() => setDisabled(!disabled)}>Disable all intervals</Button>
      <Button>After chart contracts</Button>
    </Stack>
  );
}
