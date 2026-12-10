import { createContext, type HTMLAttributes, type ReactNode, type Ref, useContext } from "react";
import { useControllableState } from "../lib/controllable";
import { MenuItem, type MenuItemProps } from "./menu";

const RadioContext = /*#__PURE__*/ createContext<{
  value: string;
  set: (value: string) => void;
  disabled: boolean;
} | null>(null);
export interface MenuRadioGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly disabled?: boolean;
  readonly label?: string;
  readonly children?: ReactNode;
}
export function MenuRadioGroup({
  ref,
  value,
  defaultValue = "",
  onValueChange,
  disabled = false,
  label,
  children,
  ...rest
}: MenuRadioGroupProps) {
  const state = useControllableState(value, defaultValue, onValueChange);
  return (
    <RadioContext value={{ value: state.current, set: state.set, disabled }}>
      {/* biome-ignore lint/a11y/useSemanticElements: ARIA menu groups are not native form fieldsets. */}
      <div {...rest} ref={ref} role="group" aria-label={label} aria-disabled={disabled || undefined}>
        {children}
      </div>
    </RadioContext>
  );
}
export interface MenuRadioItemProps extends Omit<MenuItemProps, "selected" | "role" | "value"> {
  readonly value: string;
}
export function MenuRadioItem({ value, disabled, onSelect, ...rest }: MenuRadioItemProps) {
  const group = useContext(RadioContext);
  if (!group) throw new Error("MenuRadioItem requires MenuRadioGroup");
  return (
    <MenuItem
      {...rest}
      selected={group.value === value}
      role="menuitemradio"
      disabled={disabled || group.disabled}
      onSelect={() => {
        group.set(value);
        onSelect?.();
      }}
    />
  );
}
