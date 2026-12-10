import {
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useId,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useFloating } from "../lib/floating";
import { isElementInert } from "../lib/inert";
import { useMergedRefs } from "../lib/merge-refs";
import { useDismissableLayer } from "./dismissable-layer";
import { MenuList } from "./menu-list";
import { Portal } from "./portal";
export interface ContextMenuTriggerProps<T extends HTMLElement = HTMLDivElement> {
  readonly ref: Ref<T>;
  readonly onContextMenu: (event: MouseEvent<T>) => void;
  readonly onKeyDown: (event: KeyboardEvent<T>) => void;
  readonly tabIndex: number;
  readonly "aria-haspopup": "menu";
  readonly "aria-expanded": boolean;
  readonly "aria-controls"?: string;
}
export interface ContextMenuProps<T extends HTMLElement = HTMLDivElement>
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly trigger: (props: ContextMenuTriggerProps<T>) => ReactNode;
  readonly children: ReactNode;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly disabled?: boolean;
  readonly label?: string;
}
export function ContextMenu<T extends HTMLElement = HTMLDivElement>({
  ref,
  trigger,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  label = "Context actions",
  id,
  className,
  style,
  ...rest
}: ContextMenuProps<T>) {
  const state = useControllableState(open, defaultOpen, onOpenChange);
  const anchor = useRef<T>(null);
  const origin = useRef<HTMLElement | null>(null);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const merged = useMergedRefs(ref, setPopup);
  const autoId = useId();
  const popupId = id ?? autoId;
  const menuId = `${popupId}-menu`;
  const visible = state.current && !disabled;
  const getAnchorRect = useCallback(
    () =>
      point
        ? new DOMRect(point.x, point.y, 0, 0)
        : (anchor.current?.getBoundingClientRect() ?? new DOMRect()),
    [point],
  );
  const position = useFloating({
    open: visible,
    anchorRef: anchor,
    floatingElement: popup,
    getAnchorRect,
    offset: 0,
  });
  const close = () => {
    state.set(false);
    (origin.current?.isConnected ? origin.current : anchor.current)?.focus({ preventScroll: true });
  };
  useDismissableLayer({
    element: popup,
    open: visible,
    onEscape: close,
    onPointerOutside: () => state.set(false),
  });
  const allowed = () => !disabled && !!anchor.current && !isElementInert(anchor.current);
  return (
    <>
      {trigger({
        ref: anchor,
        tabIndex: disabled ? -1 : 0,
        "aria-haspopup": "menu",
        "aria-expanded": visible,
        "aria-controls": visible && popup ? menuId : undefined,
        onContextMenu: (event) => {
          if (event.defaultPrevented || !allowed()) return;
          event.preventDefault();
          const target =
            event.target instanceof Element
              ? event.target.closest<HTMLElement>("button,a[href],input,textarea,select,[tabindex]")
              : null;
          origin.current = target ?? anchor.current;
          setPoint({ x: event.clientX, y: event.clientY });
          state.set(true);
        },
        onKeyDown: (event) => {
          if (
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            !allowed() ||
            !(event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey))
          )
            return;
          event.preventDefault();
          origin.current = event.target instanceof HTMLElement ? event.target : anchor.current;
          const rect = origin.current?.getBoundingClientRect();
          setPoint(rect ? { x: rect.left, y: rect.bottom } : null);
          state.set(true);
        },
      })}
      {visible ? (
        <Portal>
          <div
            {...rest}
            ref={merged}
            id={popupId}
            className={cx("rk-popover", "rk-menu-popover", className)}
            data-rk-ready={position.ready ? "true" : undefined}
            style={{ top: position.top, left: position.left, ...style }}
          >
            <MenuList id={menuId} close={close} label={label}>
              {children}
            </MenuList>
          </div>
        </Portal>
      ) : null}
    </>
  );
}
