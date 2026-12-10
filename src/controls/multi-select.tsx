import type { PickerProps } from "./picker";
import { Picker } from "./picker";

export interface MultiSelectProps<T extends string = string> extends PickerProps<T> {
  readonly value?: readonly T[];
  readonly defaultValue?: readonly T[];
  readonly onValueChange?: (value: T[]) => void;
  readonly removeLabel?: (label: string) => string;
}
const EMPTY: readonly never[] = [];
export function MultiSelect<T extends string = string>({
  value,
  defaultValue = EMPTY,
  onValueChange,
  ...rest
}: MultiSelectProps<T>) {
  return (
    <Picker {...rest} multiple values={value} defaultValues={defaultValue} onValuesChange={onValueChange} />
  );
}
