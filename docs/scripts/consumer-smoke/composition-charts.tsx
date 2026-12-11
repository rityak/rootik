import { useState } from "react";
import { BulletChart, DonutChart, Gauge, StackedBarChart, WaffleChart } from "rootik";

const items = [
  { id: "local", label: "Installed local share", value: 3 },
  { id: "remote", label: "Installed remote share", value: 1 },
  { id: "missing", label: "Installed missing share", value: null },
];
export function ConsumerCompositionCharts() {
  const [hidden, setHidden] = useState<readonly string[]>([]);
  return (
    <section aria-label="Installed composition charts">
      <StackedBarChart
        label="Installed stacked routes"
        categories={[
          { id: "first", label: "Installed first category" },
          { id: "second", label: "Installed second category" },
        ]}
        series={[
          { id: "local", label: "Installed local share", data: [6, -4] },
          { id: "remote", label: "Installed remote share", data: [3, 2] },
        ]}
        mode="percent"
        hiddenSeries={hidden}
        onHiddenSeriesChange={setHidden}
        legendInteractive
      />
      <DonutChart
        label="Installed donut"
        items={items}
        hiddenSeries={hidden}
        onHiddenSeriesChange={setHidden}
        legendInteractive
      />
      <WaffleChart
        label="Installed waffle"
        items={items}
        cells={8}
        hiddenSeries={hidden}
        onHiddenSeriesChange={setHidden}
        legendInteractive
      />
      <BulletChart
        label="Installed bullet"
        value={150}
        target={80}
        ranges={[{ id: "budget", label: "Installed budget", from: 0, to: 100 }]}
        unit="GB"
      />
      <Gauge label="Installed gauge" value={null} target={80} />
    </section>
  );
}
