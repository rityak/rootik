import { useRef, useState } from "react";
import {
  Button,
  Calendar,
  ColumnsMenu,
  type DataColumn,
  DataTable,
  DatePicker,
  DateRange,
  Editable,
  FileDrop,
  JsonView,
  LogView,
  RangeSlider,
  RelativeTime,
  SelectionBar,
  SelectPanel,
  StickToBottom,
  TokenField,
  Tree,
} from "rootik";

interface Row {
  readonly id: string;
  readonly name: string;
}
const rows: readonly Row[] = [
  { id: "one", name: "First" },
  { id: "two", name: "Second" },
];
const columns: readonly DataColumn<Row>[] = [
  { id: "name", header: "Installed name", accessor: (row) => row.name, sortable: true },
];
const now = Date.parse("2026-12-09T08:00:00Z");
export function ConsumerStage8() {
  const [selected, setSelected] = useState<readonly string[]>(["one"]);
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [filter, setFilter] = useState<readonly string[]>(["one"]);
  const [result, setResult] = useState("");
  const table = useRef<HTMLTableElement>(null);
  return (
    <section aria-label="Installed stage 8">
      <ColumnsMenu
        label="Installed columns"
        columns={[{ id: "name", label: "Name" }]}
        hidden={hidden}
        onHiddenChange={setHidden}
      />
      <SelectionBar count={selected.length} onClear={() => setSelected([])} returnFocusRef={table} />
      <DataTable
        ref={table}
        aria-label="Installed data table"
        rows={rows}
        columns={columns}
        rowKey={(row) => row.id}
        selection
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
        hiddenColumnIds={hidden}
      />
      <Tree
        label="Installed resource tree"
        defaultExpandedIds={["root"]}
        items={[
          { id: "root", label: "Installed root", children: [{ id: "child", label: "Installed child" }] },
        ]}
      />
      <SelectPanel
        label="Installed deferred filter"
        options={[
          { value: "one", label: "One" },
          { value: "two", label: "Two" },
        ]}
        value={filter}
        onValueChange={setFilter}
      />
      <Editable defaultValue="Installed editable" label="Installed edit field" />
      <JsonView label="Installed JSON" value={{ ok: true, version: 2 }} />
      <LogView
        label="Installed log"
        referenceNow={now}
        entries={[{ id: "start", message: "Installed log entry", time: now - 60000, level: "info" }]}
      />
      <StickToBottom aria-label="Installed scrolling area">
        <span>Installed viewport</span>
      </StickToBottom>
      <RelativeTime date={now - 3600000} now={now} />
      <Calendar label="Installed calendar" referenceDate="2024-02-29" />
      <form
        id="stage8-consumer-form"
        onSubmit={(event) => {
          event.preventDefault();
          setResult(
            JSON.stringify(
              [...new FormData(event.currentTarget).entries()].map(([key, value]) => [
                key,
                typeof value === "string" ? value : value.name,
              ]),
            ),
          );
        }}
      >
        <TokenField aria-label="Installed tokens" name="tag" defaultValue={["tcp"]} required />
        <DatePicker
          aria-label="Installed date"
          name="date"
          referenceDate="2026-12-09"
          defaultValue="2026-12-09"
        />
        <DateRange
          label="Installed period"
          referenceDate="2026-12-09"
          startName="start"
          endName="end"
          defaultValue={{ start: "2026-12-01", end: "2026-12-31" }}
        />
        <RangeSlider
          label="Installed numeric interval"
          lowerName="low"
          upperName="high"
          defaultValue={[10, 80]}
        />
        <FileDrop label="Installed files" name="file" accept=".json" />
        <Button type="submit">Submit stage 8 package</Button>
      </form>
      <output aria-label="Installed stage 8 result">{result}</output>
    </section>
  );
}
