import type { PickerProps } from "./picker";
import { Picker } from "./picker";

export type { SelectionOption } from "./picker";
export interface ComboboxProps<T extends string = string> extends PickerProps<T> {
  readonly value?: T | null;
  readonly defaultValue?: T | null;
  readonly onValueChange?: (value: T | null) => void;
}

export function Combobox<T extends string = string>({
  value,
  defaultValue = null,
  onValueChange,
  ...rest
}: ComboboxProps<T>) {
  return (
    <Picker
      {...rest}
      multiple={false}
      values={value === undefined ? undefined : value === null ? [] : [value]}
      defaultValues={defaultValue === null ? [] : [defaultValue]}
      onValuesChange={(values) => onValueChange?.(values[0] ?? null)}
    />
  );
}
