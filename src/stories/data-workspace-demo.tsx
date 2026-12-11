import "./data-workspace-demo.css";
import { useEffect, useRef, useState } from "react";
import {
  Button,
  ColumnsMenu,
  type DataColumn,
  DataTable,
  Drawer,
  Editable,
  FileDrop,
  Highlight,
  Input,
  JsonView,
  type LogEntry,
  LogView,
  Popover,
  RelativeTime,
  SelectionBar,
  SelectPanel,
  Stack,
  Tree,
} from "../index";

interface Resource {
  readonly id: string;
  readonly name: string;
  readonly cpu: number | null;
  readonly region: string;
}
const initial: readonly Resource[] = Array.from({ length: 24 }, (_, index) => ({
  id: `node-${index + 1}`,
  name: `Node ${index + 1}`,
  cpu: index === 3 ? null : (index * 13) % 100,
  region: index % 2 ? "west" : "east",
}));
const reference = Date.parse("2026-12-09T08:00:00Z");
export function DataWorkspaceDemo() {
  const [rows, setRows] = useState(initial);
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [regions, setRegions] = useState<readonly string[]>(["east", "west"]);
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<Resource | null>(null);
  const [tree, setTree] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [logs, setLogs] = useState<readonly LogEntry[]>([
    { id: "started", message: "Workspace loaded", level: "info", time: reference - 60000 },
  ]);
  const table = useRef<HTMLTableElement>(null);
  const alive = useRef(false);
  const generation = useRef(0);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      generation.current++;
    };
  }, []);
  const rename = (row: Resource, name: string) => {
    setRows((all) => all.map((entry) => (entry.id === row.id ? { ...entry, name } : entry)));
  };
  const columns: readonly DataColumn<Resource>[] = [
    {
      id: "name",
      header: "Name",
      accessor: (row) => row.name,
      sortable: true,
      hideable: false,
      cell: (row) => (
        <Editable
          label={`Rename ${row.id}`}
          value={row.name}
          onValueChange={(next) => rename(row, next)}
          validate={(next) => (next.trim() ? null : "Name is required")}
        />
      ),
    },
    { id: "cpu", header: "CPU", numeric: true, accessor: (row) => row.cpu, sortable: true },
    { id: "region", header: "Region", accessor: (row) => row.region, sortable: true },
    {
      id: "actions",
      header: "Actions",
      cell: (row) => <Button onClick={() => setDetail(row)}>Inspect {row.id}</Button>,
    },
  ];
  const shown = rows.filter(
    (row) =>
      regions.includes(row.region) &&
      row.name.toLowerCase().includes(query.toLowerCase()) &&
      (!tree || tree === row.region),
  );
  const append = () =>
    setLogs((all) => [
      ...all,
      {
        id: `event-${all.length}`,
        message: `Updated ${all.length} resources`,
        level: "info",
        time: reference + all.length * 1000,
      },
    ]);
  const importFiles = async (files: readonly File[]) => {
    const token = ++generation.current;
    const file = files[0];
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (
        !Array.isArray(parsed) ||
        !parsed.every(
          (row: unknown) =>
            typeof row === "object" &&
            row !== null &&
            "id" in row &&
            typeof row.id === "string" &&
            "name" in row &&
            typeof row.name === "string" &&
            "cpu" in row &&
            (typeof row.cpu === "number" || row.cpu === null) &&
            "region" in row &&
            typeof row.region === "string",
        )
      )
        throw new Error("Expected resource records");
      if (alive.current && token === generation.current) {
        setRows(parsed as Resource[]);
        setMessage(`Imported ${parsed.length} records`);
      }
    } catch (error) {
      if (alive.current && token === generation.current)
        setMessage(error instanceof Error ? error.message : "Import failed");
    }
  };
  return (
    <Stack gap={4} style={{ minWidth: 0 }}>
      <Stack direction="row" wrap gap={2}>
        <Input
          aria-label="Resource search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
        <ColumnsMenu
          columns={columns.map((column) => ({
            id: column.id,
            label: column.header,
            hideable: column.hideable,
          }))}
          hidden={hidden}
          onHiddenChange={setHidden}
        />
        <Popover trigger={(props) => <Button {...props}>Region filters</Button>}>
          {({ close }) => (
            <SelectPanel
              label="Regions"
              options={[
                { value: "east", label: "East", count: 12 },
                { value: "west", label: "West", count: 12 },
              ]}
              value={regions}
              onValueChange={setRegions}
              onApply={close}
              onCancel={close}
            />
          )}
        </Popover>
        <Button onClick={append}>Append log</Button>
        <Button onClick={() => setRows(initial)}>Restore resources</Button>
      </Stack>
      <div className="rk-workspace-demo-grid">
        <Tree
          label="Resource groups"
          selectedId={tree}
          onSelectionChange={(id) => setTree(id === "all" ? null : id)}
          defaultExpandedIds={["all"]}
          items={[
            {
              id: "all",
              label: "All resources",
              children: [
                { id: "east", label: "East" },
                { id: "west", label: "West" },
              ],
            },
          ]}
        />
        <Stack gap={3} style={{ minWidth: 0 }}>
          <SelectionBar count={selected.length} onClear={() => setSelected([])} returnFocusRef={table}>
            <Button
              onClick={() => {
                setRows((all) => all.filter((row) => !selected.includes(row.id)));
                setSelected([]);
              }}
            >
              Delete selected
            </Button>
          </SelectionBar>
          <DataTable
            ref={table}
            aria-label="Resources"
            rows={shown}
            columns={columns}
            rowKey={(row) => row.id}
            hiddenColumnIds={hidden}
            selection
            selectedIds={selected}
            onSelectedIdsChange={setSelected}
            isRowSelectable={(row) => row.id !== "node-2"}
            paginationMode="client"
            pageSize={5}
            stickyHeader
            maxHeight="25em"
          />
        </Stack>
      </div>
      <FileDrop
        label="Import resource JSON"
        accept=".json,application/json"
        maxSize={1024 * 1024}
        onFilesChange={(files) => void importFiles(files)}
      />
      <output aria-label="Import result">{message}</output>
      <LogView label="Workspace events" entries={logs} referenceNow={reference} maxHeight="12em" />
      <RelativeTime date={reference - 3600000} now={reference} />
      <Drawer
        open={!!detail}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
        title="Resource inspector"
      >
        <JsonView value={detail} label="Resource JSON" />
        <Highlight text="Inspect the current resource" query="resource" />
      </Drawer>
    </Stack>
  );
}
