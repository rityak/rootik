import {
  createContext,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useContext,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Toolbar } from "../navigation/toolbar";
import { Menu, type MenuProps } from "./menu";

const BarContext = /*#__PURE__*/ createContext<{
  value: string | null;
  set: (value: string | null) => void;
  move: (step: number) => void;
} | null>(null);
export interface MenubarProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly label?: string;
  readonly value?: string | null;
  readonly defaultValue?: string | null;
  readonly onValueChange?: (value: string | null) => void;
}
export function Menubar({
  ref,
  label = "Application menu",
  value,
  defaultValue = null,
  onValueChange,
  className,
  children,
  ...rest
}: MenubarProps) {
  const state = useControllableState(value, defaultValue, onValueChange);
  const root = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs(ref, root);
  const move = (step: number) => {
    const items = [
      ...(root.current?.querySelectorAll<HTMLButtonElement>("[data-rk-menu-id]:not(:disabled)") ?? []),
    ];
    const index = items.findIndex((item) => item.dataset.rkMenuId === state.current);
    const next = items[(index + step + items.length) % items.length];
    if (next) {
      next.focus({ preventScroll: true });
    }
  };
  return (
    <BarContext value={{ value: state.current, set: state.set, move }}>
      <Toolbar
        {...rest}
        ref={merged}
        role="menubar"
        label={label}
        className={cx("rk-menubar", className)}
        onFocusCapture={(event) => {
          rest.onFocusCapture?.(event);
          if (
            state.current !== null &&
            event.target instanceof HTMLButtonElement &&
            event.target.dataset.rkMenuId &&
            event.target.dataset.rkMenuId !== state.current &&
            event.currentTarget.contains(event.target)
          )
            state.set(event.target.dataset.rkMenuId);
        }}
      >
        {children}
      </Toolbar>
    </BarContext>
  );
}
export interface MenubarMenuProps
  extends Omit<MenuProps, "trigger" | "open" | "defaultOpen" | "onOpenChange" | "initialFocus"> {
  readonly value: string;
  readonly label: ReactNode;
  readonly disabled?: boolean;
}
export function MenubarMenu({ value, label, disabled = false, onKeyDown, ...rest }: MenubarMenuProps) {
  const bar = useContext(BarContext);
  const [entry, setEntry] = useState<"first" | "last">("first");
  if (!bar) throw new Error("MenubarMenu requires Menubar");
  return (
    <Menu
      {...rest}
      open={!disabled && bar.value === value}
      onOpenChange={(open) => bar.set(open ? value : null)}
      initialFocus={entry}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.nativeEvent.isComposing) return;
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          bar.move((event.key === "ArrowRight") !== rtl ? 1 : -1);
        }
      }}
      trigger={(props) => (
        <button
          {...props}
          type="button"
          role="menuitem"
          className="rk-menubar-trigger"
          disabled={disabled}
          tabIndex={-1}
          data-rk-menu-id={value}
          onPointerEnter={(event) => {
            if (!disabled && bar.value !== null && event.pointerType !== "touch") {
              setEntry("first");
              event.currentTarget.focus();
            }
          }}
          onClick={() => {
            setEntry("first");
            props.onClick();
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setEntry(event.key === "ArrowUp" ? "last" : "first");
              bar.set(value);
            }
          }}
        >
          {label}
        </button>
      )}
    />
  );
}
