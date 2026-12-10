import { useRef, useState } from "react";
import {
  Button,
  Calendar,
  ColumnsMenu,
  CopyButton,
  DataTable,
  type DataTableSort,
  DatePicker,
  Drawer,
  Editable,
  JsonView,
  type LogEntry,
  LogView,
  RangeSlider,
  RelativeTime,
  Stack,
  Tree,
} from "../../../src";

const base = Date.parse("2026-12-09T08:00:00Z");
const data = [
  { id: "one", name: "Node 10", n: 10 },
  { id: "two", name: "Node 2", n: 2 },
  { id: "three", name: "Empty", n: null },
  { id: "four", name: "Tie", n: 2 },
];
const columns = [
  { id: "name", header: "Name", accessor: (row: (typeof data)[number]) => row.name, sortable: true },
  { id: "n", header: "Number", accessor: (row: (typeof data)[number]) => row.n, sortable: true },
];
const cyclic: Record<string, unknown> = { safe: "<img src=x onerror=alert(1)>", "a/b": { "~key": 42 } };
cyclic.self = cyclic;
Object.defineProperty(cyclic, "getter", {
  enumerable: true,
  get() {
    throw new Error("Getter must not run");
  },
});
export function Stage8Contracts() {
  const [dateDrawer, setDateDrawer] = useState(false);
  const [page, setPage] = useState(3);
  const [sort, setSort] = useState<DataTableSort | null>(null);
  const [selected, setSelected] = useState<readonly string[]>(["remote"]);
  const [duplicate, setDuplicate] = useState(false);
  const [remove, setRemove] = useState(false);
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [month] = useState("2024-02");
  const [value, setValue] = useState("Initial");
  const [mode, setMode] = useState("accept");
  const [calls, setCalls] = useState(0);
  const resolver = useRef<((accepted: boolean) => void) | null>(null);
  const [factoryValue, setFactoryValue] = useState("first");
  const factoryResolver = useRef<(() => void) | null>(null);
  const [clock, setClock] = useState(false);
  const [logs, setLogs] = useState<readonly LogEntry[]>(
    Array.from({ length: 80 }, (_, i) => ({
      id: `event-${i}`,
      message: `Log entry ${i} ${"content ".repeat(5)}`,
      level: "info",
      time: base + i * 1000,
    })),
  );
  const [autoFollow, setAutoFollow] = useState(true);
  return (
    <Stack gap={4}>
      <Button onClick={() => setDateDrawer(true)}>Open date drawer</Button>
      <Drawer open={dateDrawer} onOpenChange={setDateDrawer} title="Date drawer">
        <DatePicker referenceDate="2026-12-09" aria-label="Drawer day" calendarLabel="Drawer calendar" />
      </Drawer>
      <Button onClick={() => setDuplicate(!duplicate)}>Duplicate IDs</Button>
      <Button onClick={() => setRemove(!remove)}>Remove tree branch</Button>
      <DataTable
        aria-label="Client table"
        columns={columns}
        rows={data}
        rowKey={(row) => row.id}
        selection
        defaultSelectedIds={["remote"]}
        sortingMode="client"
        sort={sort}
        onSortChange={setSort}
        selectedIds={selected}
        onSelectedIdsChange={setSelected}
      />
      <output aria-label="Selected IDs">{selected.join(",")}</output>
      <DataTable
        aria-label="Manual table"
        columns={columns}
        rows={duplicate && data[0] ? [data[0], data[0]] : data.slice(0, 2)}
        rowKey={(row) => row.id}
        paginationMode="manual"
        page={page}
        onPageChange={setPage}
        pageSize={2}
        totalRowCount={20}
        sortingMode="manual"
      />
      <output aria-label="Manual page">{page}</output>
      <ColumnsMenu
        label="Column visibility"
        columns={columns.map((column) => ({ id: column.id, label: column.header }))}
        hidden={hidden}
        onHiddenChange={setHidden}
      />
      <Tree
        label="Mutable tree"
        defaultExpandedIds={["root"]}
        items={
          remove
            ? [{ id: "other", label: "Other" }]
            : [
                {
                  id: "root",
                  label: "Root",
                  children: [
                    { id: "child", label: "Child" },
                    { id: "disabled", label: "Unavailable", disabled: true },
                  ],
                },
              ]
        }
      />
      <Calendar label="Leap calendar" referenceDate="2024-02-29" min="2023-01-01" max="2026-12-31" />
      <Calendar label="Controlled calendar" referenceDate="2024-02-29" month={month} />
      <Calendar label="Disabled calendar" referenceDate="2024-02-29" disabledDate={() => true} />
      <Calendar label="Invalid calendar" referenceDate="2024-02-31" />
      <RangeSlider
        data-testid="extreme-range"
        label="Extreme range"
        min={-Number.MAX_VALUE}
        max={Number.MAX_VALUE}
        defaultValue={[-Number.MAX_VALUE, Number.MAX_VALUE]}
      />
      <Button onClick={() => setMode("reject")}>Reject editor</Button>
      <Button onClick={() => setMode("pending")}>Delay editor</Button>
      <Button onClick={() => resolver.current?.(true)}>Resolve editor</Button>
      <Button onClick={() => setValue("External")}>Change editor owner</Button>
      <Editable
        value={value}
        onValueChange={(next) => {
          setValue(next);
          setCalls((n) => n + 1);
        }}
        onCommit={() =>
          mode === "reject"
            ? false
            : mode === "pending"
              ? new Promise<boolean>((resolve) => {
                  resolver.current = resolve;
                })
              : true
        }
        validate={(next) => (next.trim() ? null : "Required editor")}
      />
      <output aria-label="Editor calls">{calls}</output>
      <CopyButton
        value={async () => {
          await new Promise<void>((resolve) => {
            factoryResolver.current = resolve;
          });
          return factoryValue;
        }}
      >
        Lazy copy
      </CopyButton>
      <Button onClick={() => setFactoryValue("second")}>Change lazy source</Button>
      <Button onClick={() => factoryResolver.current?.()}>Resolve lazy source</Button>
      <JsonView label="Cyclic JSON" value={cyclic} query="img" />
      <JsonView label="Limited JSON" value={{ a: { b: { c: 1 } } }} maxDepth={0} />
      <Button onClick={() => setClock(!clock)}>Mount clocks</Button>
      {clock ? (
        <>
          <RelativeTime date={base - 60000} now={base} autoUpdate />
          <RelativeTime date={base - 3600000} now={base} autoUpdate />
        </>
      ) : null}
      <Button
        onClick={() =>
          setLogs((all) => [
            ...all,
            { id: `event-${all.length}`, message: `Log entry ${all.length}`, level: "info" },
          ])
        }
      >
        Append contract log
      </Button>
      <Button onClick={() => setLogs((all) => all.slice(-10))}>Trim logs</Button>
      <LogView
        label="Streaming log"
        entries={logs}
        referenceNow={base}
        maxHeight={180}
        maxEntries={100}
        following={autoFollow}
        onFollowingChange={setAutoFollow}
        formatNewEntries={(count) => (count ? `${count} new entries` : "")}
      />
    </Stack>
  );
}
