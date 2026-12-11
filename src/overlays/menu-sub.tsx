import {
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { mergeRefs } from "../lib/merge-refs";
import { MenuItem } from "./menu";
import { MenuList, useMenuContext } from "./menu-list";
import { Popover } from "./popover";

export interface MenuSubProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onSelect"> {
  readonly ref?: Ref<HTMLButtonElement>;
  readonly label: ReactNode;
  readonly icon?: ReactNode;
  readonly children: ReactNode;
}
export function MenuSub({
  ref,
  label,
  icon,
  children,
  disabled = false,
  onKeyDown,
  onPointerEnter,
  onPointerLeave,
  ...rest
}: MenuSubProps) {
  const parent = useMenuContext();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [keyboard, setKeyboard] = useState(false);
  const [rtl, setRtl] = useState(false);
  const open = !disabled && parent.activeSub === id;
  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => {
    if (trigger.current) setRtl(getComputedStyle(trigger.current).direction === "rtl");
    return clear;
  }, [clear]);
  useEffect(() => {
    if (!open) clear();
  }, [open, clear]);
  const leave = () => {
    clear();
    timer.current = setTimeout(() => parent.setSub(null), 300);
  };
  return (
    <Popover
      id={id}
      open={open}
      onOpenChange={(next) => parent.setSub(next ? id : null)}
      hasPopup="menu"
      side={rtl ? "left" : "right"}
      offset={4}
      className="rk-menu-popover"
      onPointerEnter={clear}
      onPointerLeave={leave}
      trigger={(props) => (
        <MenuItem
          {...rest}
          {...props}
          aria-controls={props["aria-controls"] ? `${id}-menu` : undefined}
          ref={mergeRefs(ref, props.ref, trigger)}
          disabled={disabled}
          icon={icon}
          data-rk-sub-id={id}
          closeOnSelect={false}
          shortcut={<span aria-hidden="true">{rtl ? "‹" : "›"}</span>}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || event.nativeEvent.isComposing || disabled) return;
            if (
              event.key === (rtl ? "ArrowLeft" : "ArrowRight") ||
              event.key === "Enter" ||
              event.key === " "
            ) {
              event.preventDefault();
              setKeyboard(true);
              parent.setSub(id);
            }
          }}
          onPointerEnter={(event) => {
            onPointerEnter?.(event);
            clear();
            if (!disabled && event.pointerType !== "touch") {
              setKeyboard(false);
              parent.setSub(id);
            }
          }}
          onPointerLeave={(event) => {
            onPointerLeave?.(event);
            leave();
          }}
          onClick={(event) => {
            rest.onClick?.(event);
            if (!event.defaultPrevented) {
              setKeyboard(true);
              props.onClick();
            }
          }}
        >
          {label}
        </MenuItem>
      )}
    >
      {({ close }) => (
        <MenuList
          id={`${id}-menu`}
          close={close}
          closeRoot={parent.closeRoot}
          nested
          initialFocus={keyboard ? "first" : "none"}
          label={typeof label === "string" ? label : undefined}
        >
          {children}
        </MenuList>
      )}
    </Popover>
  );
}
