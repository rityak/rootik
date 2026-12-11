import { type HTMLAttributes, type ReactNode, useEffect, useMemo, useRef } from "react";
import { Checkbox } from "../controls/checkbox";
import { useControllableState } from "../lib/controllable";
import { useMergedRefs } from "../lib/merge-refs";
import { Pagination } from "../navigation/pagination";
import { Callout } from "../typography/callout";
import {
  Table,
  type TableAlign,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  type TableProps,
  TableRow,
} from "./table";
import { type DataSortValue, type DataTableSort, sortedRows, uniqueIds } from "./table-model";

export interface DataColumn<T> {
  readonly id: string;
  readonly header: ReactNode;
  readonly label?: string;
  readonly accessor?: (row: T) => DataSortValue;
  readonly cell?: (row: T, index: number) => ReactNode;
  readonly sortable?: boolean;
  readonly align?: TableAlign;
  readonly numeric?: boolean;
  readonly hideable?: boolean;
}
export interface DataTableProps<T> extends Omit<TableProps, "children"> {
  readonly rows: readonly T[];
  readonly columns: readonly DataColumn<T>[];
  readonly rowKey: (row: T) => string;
  readonly rowProps?: (row: T) => HTMLAttributes<HTMLTableRowElement>;
  readonly sort?: DataTableSort | null;
  readonly defaultSort?: DataTableSort | null;
  readonly onSortChange?: (sort: DataTableSort | null) => void;
  readonly sortingMode?: "client" | "manual";
  readonly paginationMode?: "none" | "client" | "manual";
  readonly page?: number;
  readonly defaultPage?: number;
  readonly onPageChange?: (page: number) => void;
  readonly pageSize?: number;
  readonly totalRowCount?: number;
  readonly selection?: boolean;
  readonly selectedIds?: readonly string[];
  readonly defaultSelectedIds?: readonly string[];
  readonly onSelectedIdsChange?: (ids: readonly string[]) => void;
  readonly isRowSelectable?: (row: T) => boolean;
  readonly hiddenColumnIds?: readonly string[];
  readonly locale?: string;
  readonly emptyContent?: ReactNode;
  readonly invalidDataLabel?: string;
  readonly selectPageLabel?: string;
  readonly getRowSelectLabel?: (row: T) => string;
  readonly paginationLabel?: string;
  readonly previousLabel?: string;
  readonly nextLabel?: string;
  readonly getPageLabel?: (page: number) => string;
}
export function DataTable<T>({
  ref,
  rows,
  columns,
  rowKey,
  rowProps,
  sort,
  defaultSort = null,
  onSortChange,
  sortingMode = "client",
  paginationMode = "none",
  page,
  defaultPage = 1,
  onPageChange,
  pageSize = 20,
  totalRowCount = 0,
  selection = false,
  selectedIds,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  isRowSelectable,
  hiddenColumnIds = [],
  locale = "en",
  emptyContent = "No rows",
  invalidDataLabel = "Row and column IDs must be unique; at least one column is required.",
  selectPageLabel = "Select available rows on this page",
  getRowSelectLabel,
  paginationLabel = "Table pages",
  previousLabel,
  nextLabel,
  getPageLabel,
  ...rest
}: DataTableProps<T>) {
  const sorting = useControllableState(sort, defaultSort, onSortChange);
  const paging = useControllableState(page, defaultPage, onPageChange);
  const selected = useControllableState<readonly string[]>(
    selectedIds,
    defaultSelectedIds,
    onSelectedIdsChange,
  );
  const tableRef = useRef<HTMLTableElement>(null);
  const mergedRef = useMergedRefs(tableRef, ref);
  const focused = useRef<{ id: string; index: number } | null>(null);
  const valid =
    uniqueIds(rows.map(rowKey)) && uniqueIds(columns.map((column) => column.id)) && columns.length > 0;
  const visible = columns.filter(
    (column) => column.hideable === false || !hiddenColumnIds.includes(column.id),
  );
  if (!visible.length && columns[0]) visible.push(columns[0]);
  const ordered = useMemo(() => {
    const column = columns.find((entry) => entry.id === sorting.current?.columnId);
    return sortingMode === "client" && sorting.current && column?.sortable && column.accessor
      ? sortedRows(rows, column.accessor, sorting.current.direction, locale)
      : rows;
  }, [rows, columns, sortingMode, sorting.current, locale]);
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 20;
  const count =
    paginationMode === "manual"
      ? Number.isFinite(totalRowCount)
        ? Math.max(0, totalRowCount)
        : 0
      : ordered.length;
  const pages = Math.ceil(count / size);
  const currentPage = Math.min(
    Math.max(1, pages),
    Math.max(1, Number.isFinite(paging.current) ? Math.floor(paging.current) : 1),
  );
  const shown =
    paginationMode === "client" ? ordered.slice((currentPage - 1) * size, currentPage * size) : ordered;
  const eligible = shown.filter((row) => isRowSelectable?.(row) !== false).map(rowKey);
  const selectedSet = new Set(selected.current);
  const chosen = eligible.filter((id) => selectedSet.has(id)).length;
  useEffect(() => {
    const previous = focused.current;
    const table = tableRef.current;
    if (!previous || !table || shown.some((row) => rowKey(row) === previous.id)) return;
    focused.current = null;
    if (table.ownerDocument.activeElement !== table.ownerDocument.body) return;
    const remaining = table.querySelectorAll<HTMLElement>("tbody [data-rk-row]");
    const nearest = remaining[Math.min(previous.index, remaining.length - 1)];
    (
      nearest?.querySelector<HTMLElement>("input:not(:disabled), button:not(:disabled), a[href]") ?? table
    ).focus({ preventScroll: true });
  });
  if (!valid)
    return (
      <Callout role="alert" tone="danger">
        {invalidDataLabel}
      </Callout>
    );
  return (
    <div className="rk-data-table">
      <Table
        {...rest}
        ref={mergedRef}
        tabIndex={rest.tabIndex ?? -1}
        onFocusCapture={(event) => {
          rest.onFocusCapture?.(event);
          const row = (event.target as HTMLElement).closest<HTMLElement>("[data-rk-row]");
          if (row)
            focused.current = {
              id: row.dataset.rkRow ?? "",
              index: shown.findIndex((entry) => rowKey(entry) === row.dataset.rkRow),
            };
        }}
        onBlurCapture={(event) => {
          rest.onBlurCapture?.(event);
          if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget))
            focused.current = null;
        }}
      >
        <TableHead>
          <TableRow>
            {selection ? (
              <TableHeaderCell>
                <Checkbox
                  aria-label={selectPageLabel}
                  disabled={!eligible.length}
                  checked={eligible.length > 0 && chosen === eligible.length}
                  indeterminate={chosen > 0 && chosen < eligible.length}
                  onCheckedChange={(checked) => {
                    const next = new Set(selected.current);
                    for (const id of eligible) {
                      if (checked) next.add(id);
                      else next.delete(id);
                    }
                    selected.set([...next]);
                  }}
                />
              </TableHeaderCell>
            ) : null}
            {visible.map((column) => (
              <TableHeaderCell
                key={column.id}
                align={column.align}
                numeric={column.numeric}
                sortable={!!column.sortable && !!column.accessor}
                sortDirection={sorting.current?.columnId === column.id ? sorting.current.direction : "none"}
                onSort={() =>
                  sorting.set(
                    sorting.current?.columnId !== column.id
                      ? { columnId: column.id, direction: "asc" }
                      : sorting.current.direction === "asc"
                        ? { columnId: column.id, direction: "desc" }
                        : null,
                  )
                }
              >
                {column.header}
              </TableHeaderCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {shown.length ? (
            shown.map((row, index) => {
              const id = rowKey(row);
              return (
                <TableRow {...rowProps?.(row)} key={id} data-rk-row={id} active={selectedSet.has(id)}>
                  {selection ? (
                    <TableCell>
                      <Checkbox
                        aria-label={getRowSelectLabel?.(row) ?? `Select ${id}`}
                        disabled={isRowSelectable?.(row) === false}
                        checked={selectedSet.has(id)}
                        onCheckedChange={(checked) => {
                          const next = new Set(selected.current);
                          if (checked) next.add(id);
                          else next.delete(id);
                          selected.set([...next]);
                        }}
                      />
                    </TableCell>
                  ) : null}
                  {visible.map((column) => (
                    <TableCell key={column.id} align={column.align} numeric={column.numeric}>
                      {column.cell ? column.cell(row, index) : (column.accessor?.(row) ?? "—")}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={visible.length + Number(selection)}>{emptyContent}</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {paginationMode !== "none" ? (
        <Pagination
          label={paginationLabel}
          page={currentPage}
          pageCount={pages}
          onPageChange={paging.set}
          previousLabel={previousLabel}
          nextLabel={nextLabel}
          getPageLabel={getPageLabel}
        />
      ) : null}
    </div>
  );
}
export type { DataTableSort } from "./table-model";
