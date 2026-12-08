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
import { Portal } from "./portal";

export interface PopoverTriggerProps {
  readonly ref: Ref<HTMLButtonElement>;
  readonly onClick: () => void;
  readonly "aria-expanded": boolean;
  readonly "aria-controls": string;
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
  className,
  style,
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
    window.setTimeout(() => {
      anchorRef.current?.focus();
    }, 0);
  }, [setOpen]);

  const pos = useFloating({
    open: isOpen,
    anchorRef,
    floatingElement: floatingEl,
    side,
    align,
    offset,
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    if (matchTriggerWidth && anchorRef.current) {
      setTriggerWidth(anchorRef.current.getBoundingClientRect().width);
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) {
        return;
      }
      if (anchorRef.current?.contains(target) || floatingEl?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, floatingEl, matchTriggerWidth, setOpen, close]);

  return (
    <>
      {trigger({
        ref: anchorRef,
        onClick: () => setOpen(!isOpen),
        "aria-expanded": isOpen,
        "aria-controls": resolvedId,
        "aria-haspopup": hasPopup,
      })}
      {isOpen ? (
        <Portal>
          <div
            ref={mergedFloatingRef}
            id={resolvedId}
            role={role ?? (hasPopup === "dialog" ? "dialog" : undefined)}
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
