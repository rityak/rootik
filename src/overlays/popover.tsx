import {
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cx } from "../lib/cx";
import { type FloatingAlign, type FloatingSide, useFloating } from "../lib/floating";
import { useMergedRefs } from "../lib/merge-refs";
import { useDismissableLayer } from "./dismissable-layer";
import { Portal } from "./portal";

export interface PopoverTriggerProps {
  readonly ref: Ref<HTMLButtonElement>;
  readonly onClick: () => void;
  readonly "aria-expanded": boolean;
  readonly "aria-controls"?: string;
  readonly "aria-haspopup": "dialog" | "menu";
}

export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly trigger: (props: PopoverTriggerProps) => ReactNode;
  readonly children: ReactNode | ((helpers: { readonly close: () => void }) => ReactNode);
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly side?: FloatingSide;
  readonly align?: FloatingAlign;
  readonly offset?: number;
  readonly matchTriggerWidth?: boolean;
  readonly hasPopup?: "dialog" | "menu";
  readonly autoFocus?: boolean;
}

export function Popover({
  ref,
  id,
  role,
  trigger,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  side = "bottom",
  align = "start",
  offset = 6,
  matchTriggerWidth = false,
  hasPopup = "dialog",
  autoFocus = true,
  className,
  style,
  tabIndex = -1,
  ...rest
}: PopoverProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const isOpen = open !== undefined ? open : internal;
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [floatingEl, setFloatingEl] = useState<HTMLDivElement | null>(null);
  const mergedFloatingRef = useMergedRefs<HTMLDivElement>(setFloatingEl, ref);
  const autoId = useId();
  const resolvedId = id ?? autoId;
  const [triggerWidth, setTriggerWidth] = useState<number | undefined>(undefined);

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) {
        setInternal(next);
      }
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );

  const close = useCallback(() => {
    setOpen(false);
    anchorRef.current?.focus({ preventScroll: true });
  }, [setOpen]);

  const pos = useFloating({
    open: isOpen,
    anchorRef,
    floatingElement: floatingEl,
    side,
    align,
    offset,
  });

  useDismissableLayer({
    element: floatingEl,
    anchorRef,
    open: isOpen,
    onEscape: close,
    onPointerOutside: () => setOpen(false),
  });

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!isOpen || !matchTriggerWidth || !anchor) {
      return;
    }
    const updateWidth = () => setTriggerWidth(anchor.getBoundingClientRect().width);
    updateWidth();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateWidth);
    observer?.observe(anchor);
    return () => observer?.disconnect();
  }, [isOpen, matchTriggerWidth]);

  useEffect(() => {
    if (!isOpen || !floatingEl || hasPopup !== "dialog" || !autoFocus) {
      return;
    }
    let active = true;
    queueMicrotask(() => {
      if (!active || !floatingEl.isConnected || floatingEl.contains(floatingEl.ownerDocument.activeElement)) {
        return;
      }
      const first = floatingEl.querySelector<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      (first ?? floatingEl).focus({ preventScroll: true });
    });
    return () => {
      active = false;
    };
  }, [isOpen, floatingEl, hasPopup, autoFocus]);

  return (
    <>
      {trigger({
        ref: anchorRef,
        onClick: () => setOpen(!isOpen),
        "aria-expanded": isOpen,
        "aria-controls": isOpen && floatingEl ? resolvedId : undefined,
        "aria-haspopup": hasPopup,
      })}
      {isOpen ? (
        <Portal>
          <div
            ref={mergedFloatingRef}
            id={resolvedId}
            role={role ?? (hasPopup === "dialog" ? "dialog" : undefined)}
            tabIndex={tabIndex}
            className={cx("rk-popover", className)}
            data-rk-side={pos.side}
            data-rk-ready={pos.ready ? "true" : undefined}
            style={{
              top: pos.top,
              left: pos.left,
              ...(matchTriggerWidth && triggerWidth ? { minWidth: `${triggerWidth}px` } : undefined),
              ...style,
            }}
            {...rest}
          >
            {typeof children === "function" ? children({ close }) : children}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
