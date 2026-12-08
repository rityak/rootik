import {
  createContext,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { cx } from "../lib/cx";
import type { FloatingAlign, FloatingSide } from "../lib/floating";
import { Popover, type PopoverTriggerProps } from "./popover";

interface MenuContextValue {
  readonly close: () => void;
}

const MenuContext = /*#__PURE__*/ createContext<MenuContextValue>({
  close: () => undefined,
});

export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly trigger: (props: PopoverTriggerProps) => ReactNode;
  readonly children: ReactNode;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly side?: FloatingSide;
  readonly align?: FloatingAlign;
  readonly offset?: number;
  readonly matchTriggerWidth?: boolean;
}

const MENU_ITEM_SELECTOR = '[role="menuitem"]:not(:disabled), [role="menuitemcheckbox"]:not(:disabled)';

function MenuList({ children, close }: { readonly children: ReactNode; readonly close: () => void }) {
  const listRef = useRef<HTMLDivElement>(null);
  const ctx = useMemo<MenuContextValue>(() => ({ close }), [close]);

  useEffect(() => {
    const first = listRef.current?.querySelector<HTMLButtonElement>(MENU_ITEM_SELECTOR);
    first?.focus();
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>(MENU_ITEM_SELECTOR) ?? []);
    if (items.length === 0) {
      return;
    }
    const active = document.activeElement as HTMLButtonElement | null;
    const idx = active ? items.indexOf(active) : -1;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(idx + 1 + items.length) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Tab") {
      close();
    }
  };

  return (
    <MenuContext value={ctx}>
      <div ref={listRef} role="menu" className="rk-menu" onKeyDown={handleKeyDown}>
        {children}
      </div>
    </MenuContext>
  );
}

export function Menu({
  ref,
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "start",
  offset = 6,
  matchTriggerWidth = false,
  className,
  ...rest
}: MenuProps) {
  return (
    <Popover
      ref={ref}
      trigger={trigger}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      side={side}
      align={align}
      offset={offset}
      matchTriggerWidth={matchTriggerWidth}
      hasPopup="menu"
      className={cx("rk-menu-popover", className)}
      {...rest}
    >
      {({ close }) => <MenuList close={close}>{children}</MenuList>}
    </Popover>
  );
}

export interface MenuItemProps extends Omit<HTMLAttributes<HTMLButtonElement>, "onSelect"> {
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
  closeOnSelect = true,
  onSelect,
  onClick,
  children,
  className,
  ...rest
}: MenuItemProps) {
  const { close } = useContext(MenuContext);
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
