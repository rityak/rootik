import type { ReactNode } from "react";
import { Button } from "../controls/button";
import { Menu, MenuItem } from "../overlays/menu";
import { Callout } from "../typography/callout";
import { uniqueIds } from "./table-model";
export interface ColumnOption {
  readonly id: string;
  readonly label: ReactNode;
  readonly hideable?: boolean;
}
export interface ColumnsMenuProps {
  readonly columns: readonly ColumnOption[];
  readonly hidden: readonly string[];
  readonly onHiddenChange: (ids: readonly string[]) => void;
  readonly label?: string;
  readonly invalidDataLabel?: string;
}
export function ColumnsMenu({
  columns,
  hidden,
  onHiddenChange,
  label = "Columns",
  invalidDataLabel = "Column IDs must be unique",
}: ColumnsMenuProps) {
  if (!uniqueIds(columns.map((column) => column.id)))
    return (
      <Callout role="alert" tone="danger">
        {invalidDataLabel}
      </Callout>
    );
  const visible = columns.filter((column) => !hidden.includes(column.id) || column.hideable === false);
  return (
    <Menu trigger={(props) => <Button {...props}>{label}</Button>}>
      {columns.map((column) => {
        const checked =
          column.hideable === false ||
          !hidden.includes(column.id) ||
          (!visible.length && column === columns[0]);
        return (
          <MenuItem
            key={column.id}
            selected={checked}
            closeOnSelect={false}
            disabled={column.hideable === false || (checked && visible.length <= 1)}
            onSelect={() =>
              onHiddenChange(
                checked ? [...new Set([...hidden, column.id])] : hidden.filter((id) => id !== column.id),
              )
            }
          >
            {column.label}
          </MenuItem>
        );
      })}
    </Menu>
  );
}
