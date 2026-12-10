import {
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEventHandler,
  type ReactNode,
  type Ref,
  useId,
  useState,
} from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import type { FloatingAlign, FloatingSide } from "../lib/floating";
import { MenuList, useMenuContext } from "./menu-list";
import { Popover, type PopoverTriggerProps } from "./popover";

export interface MenuTriggerProps extends PopoverTriggerProps {
  readonly onKeyDown: KeyboardEventHandler<HTMLButtonElement>;
}

export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly trigger: (props: MenuTriggerProps) => ReactNode;
  readonly children: ReactNode;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly side?: FloatingSide;
  readonly align?: FloatingAlign;
  readonly offset?: number;
  readonly matchTriggerWidth?: boolean;
  readonly initialFocus?: "first" | "last" | "none";
}

export function Menu({
  ref,
  id,
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "start",
  offset = 6,
  matchTriggerWidth = false,
  initialFocus = "first",
  className,
  ...rest
}: MenuProps) {
  const autoId = useId();
  const popupId = id ?? autoId;
  const menuId = `${popupId}-menu`;
  const state = useControllableState(open, defaultOpen ?? false, onOpenChange);
  const [keyboardEntry, setKeyboardEntry] = useState<"first" | "last" | null>(null);
  return (
    <Popover
      ref={ref}
      id={popupId}
      trigger={(props) =>
        trigger({
          ...props,
          "aria-controls": props["aria-controls"] ? menuId : undefined,
          onClick: () => {
            setKeyboardEntry(null);
            props.onClick();
          },
          onKeyDown: (event) => {
            if (event.defaultPrevented || event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setKeyboardEntry(event.key === "ArrowUp" ? "last" : "first");
              state.set(true);
            }
          },
        })
      }
      open={state.current}
      onOpenChange={state.set}
      side={side}
      align={align}
      offset={offset}
      matchTriggerWidth={matchTriggerWidth}
      hasPopup="menu"
      className={cx("rk-menu-popover", className)}
      {...rest}
    >
      {({ close }) => (
        <MenuList
          id={menuId}
          close={close}
          initialFocus={keyboardEntry ?? initialFocus}
          label={rest["aria-label"]}
        >
          {children}
        </MenuList>
      )}
    </Popover>
  );
}

export interface MenuItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onSelect"> {
  readonly ref?: Ref<HTMLButtonElement>;
  readonly icon?: ReactNode;
  readonly shortcut?: ReactNode;
  readonly selected?: boolean;
  readonly tone?: "default" | "danger";
  readonly disabled?: boolean;
  readonly closeOnSelect?: boolean;
  readonly onSelect?: () => void;
}

export function MenuItem({
  ref,
  icon,
  shortcut,
  selected,
  tone = "default",
  disabled = false,
  tabIndex = -1,
  closeOnSelect = true,
  onSelect,
  onClick,
  children,
  className,
  ...rest
}: MenuItemProps) {
  const { closeRoot: close } = useMenuContext();
  const hasIcon = icon != null && icon !== false;
  const hasShortcut = shortcut != null && shortcut !== false;
  const isCheckable = selected !== undefined;

  const handleClick: MenuItemProps["onClick"] = (event) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) {
      return;
    }
    onSelect?.();
    if (closeOnSelect) {
      close();
    }
  };

  const content = (
    <>
      {hasIcon ? (
        <span className="rk-menu-item-icon">{icon}</span>
      ) : selected ? (
        <span className="rk-menu-item-check" aria-hidden="true">
          ✓
        </span>
      ) : null}
      <span className="rk-menu-item-label">{children}</span>
      {hasShortcut ? <span className="rk-menu-item-shortcut">{shortcut}</span> : null}
    </>
  );

  if (isCheckable) {
    return (
      <button
        ref={ref}
        type="button"
        role="menuitemcheckbox"
        aria-checked={selected}
        tabIndex={tabIndex}
        disabled={disabled}
        className={cx("rk-menu-item", className)}
        data-rk-selected={selected ? "true" : undefined}
        data-rk-tone={tone === "danger" ? "danger" : undefined}
        onClick={handleClick}
        {...rest}
      >
        {content}
      </button>
    );
  }

  return (
    <button
      ref={ref}
      type="button"
      role="menuitem"
      tabIndex={tabIndex}
      disabled={disabled}
      className={cx("rk-menu-item", className)}
      data-rk-tone={tone === "danger" ? "danger" : undefined}
      onClick={handleClick}
      {...rest}
    >
      {content}
    </button>
  );
}

export interface MenuSeparatorProps extends HTMLAttributes<HTMLHRElement> {
  readonly ref?: Ref<HTMLHRElement>;
}

export function MenuSeparator({ ref, className, ...rest }: MenuSeparatorProps) {
  return <hr ref={ref} className={cx("rk-menu-sep", className)} {...rest} />;
}

export interface MenuLabelProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
}

export function MenuLabel({ ref, className, ...rest }: MenuLabelProps) {
  return <div ref={ref} role="presentation" className={cx("rk-menu-label", className)} {...rest} />;
}
