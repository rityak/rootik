import { useState } from "react";
import { Heatmap, Histogram, ScatterChart, Treemap } from "rootik";

export function ConsumerDistributionCharts() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <section aria-label="Installed distribution charts">
      <Histogram label="Installed histogram" data={[-2, -1, 0, 1, 2, 4, null]} binEdges={[-2, 0, 1, 4]} />
      <ScatterChart
        label="Installed scatter"
        legendInteractive
        series={[
          {
            id: "first",
            label: "Installed first series",
            data: [
              { id: "first-a", label: "Installed first point", x: 0, y: 1 },
              { id: "first-b", label: "Installed second point", x: 2, y: 3 },
            ],
          },
          {
            id: "second",
            label: "Installed second series",
            data: [
              { id: "second-a", label: "Installed third point", x: 3, y: 2 },
              { id: "missing", label: "Installed missing point", x: null, y: 99 },
            ],
          },
        ]}
      />
      <Heatmap
        label="Installed heatmap"
        interactive
        activeId={active}
        onActiveIdChange={setActive}
        rows={[
          { id: "cpu", label: "Installed CPU" },
          { id: "ram", label: "Installed RAM" },
        ]}
        columns={[
          { id: "am", label: "Morning" },
          { id: "pm", label: "Evening" },
        ]}
        cells={[
          { id: "cpu-am", rowId: "cpu", columnId: "am", value: 0 },
          { id: "cpu-pm", rowId: "cpu", columnId: "pm", value: 8 },
          { id: "ram-am", rowId: "ram", columnId: "am", value: null },
        ]}
      />
      <output aria-label="Installed active matrix cell">{active ?? "none"}</output>
      <Treemap
        label="Installed treemap"
        interactive
        legendInteractive
        nodes={[
          {
            id: "north",
            label: "Installed North",
            children: [
              { id: "main", label: "Installed Main", value: 6 },
              { id: "zero", label: "Installed Zero", value: 0 },
            ],
          },
          {
            id: "south",
            label: "Installed South",
            children: [
              { id: "backup", label: "Installed Backup", value: 2 },
              { id: "missing-leaf", label: "Installed Missing", value: null },
            ],
          },
        ]}
      />
    </section>
  );
}
