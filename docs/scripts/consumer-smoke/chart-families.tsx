import { useState } from "react";
import { BarChart, BarsList, Legend, LineChart, Tracker } from "rootik";

const series = [
  { id: "one", label: "Installed one", data: [2, 0, -1] },
  { id: "two", label: "Installed two", data: [1, null, 3] },
];
export function ConsumerChartFamilies() {
  const [hidden, setHidden] = useState<readonly string[]>([]),
    [activated, setActivated] = useState("");
  return (
    <section aria-label="Installed chart families">
      <Legend
        label="Installed chart legend"
        items={[
          { id: "one", label: "Installed one", value: "2 requests" },
          { id: "two", label: "Installed two", value: 0 },
        ]}
      />
      <LineChart
        label="Installed traffic lines"
        series={series}
        hiddenSeries={hidden}
        onHiddenSeriesChange={setHidden}
        legendInteractive
        labels={["Start", "Middle", "End"]}
      />
      <BarChart
        label="Installed category comparison"
        categories={[
          { id: "a", label: "Local" },
          { id: "b", label: "Proxy" },
          { id: "c", label: "Tunnel" },
        ]}
        series={series}
        hiddenSeries={hidden}
      />
      <BarsList
        label="Installed ranking"
        items={[
          { id: "plus", label: "Installed positive", value: 8 },
          { id: "minus", label: "Installed negative", value: -4 },
        ]}
        onItemActivate={setActivated}
      />
      <Tracker
        label="Installed intervals"
        items={[
          { id: "ok", label: "First interval", status: "Ready", tone: "success" },
          { id: "bad", label: "Second interval", status: "Failure", tone: "danger" },
        ]}
        onItemActivate={setActivated}
      />
      <output aria-label="Installed chart activation">{activated}</output>
    </section>
  );
}
