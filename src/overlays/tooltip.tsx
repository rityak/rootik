import { type HTMLAttributes, type ReactNode, type Ref, useEffect, useId, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { type FloatingAlign, type FloatingSide, useFloating } from "../lib/floating";
import { useMergedRefs } from "../lib/merge-refs";
import { Portal } from "./portal";

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, "content" | "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly content: ReactNode;
  readonly shortcut?: ReactNode;
  readonly side?: FloatingSide;
  readonly align?: FloatingAlign;
  readonly offset?: number;
  readonly delay?: number;
  readonly disabled?: boolean;
  readonly children: ReactNode;
}

export function Tooltip({
  ref,
  content,
  shortcut,
  side = "top",
  align = "center",
  offset = 6,
  delay = 220,
  disabled = false,
  children,
  className,
  style,
  ...rest
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [floatingEl, setFloatingEl] = useState<HTMLDivElement | null>(null);
  const mergedFloatingRef = useMergedRefs<HTMLDivElement>(setFloatingEl, ref);
  const tipId = useId();

  useEffect(() => {
    const node = anchorRef.current;
    if (!node || disabled) {
      setOpen(false);
      return;
    }
    let timer: number | null = null;
    const clear = () => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    };
    const show = () => {
      clear();
      if (delay <= 0) {
        setOpen(true);
        return;
      }
      timer = window.setTimeout(() => {
        setOpen(true);
      }, delay);
    };
    const hide = () => {
      clear();
      setOpen(false);
    };

    node.addEventListener("pointerenter", show);
    node.addEventListener("pointerleave", hide);
    node.addEventListener("focusin", show);
    node.addEventListener("focusout", hide);
    return () => {
      clear();
      node.removeEventListener("pointerenter", show);
      node.removeEventListener("pointerleave", hide);
      node.removeEventListener("focusin", show);
      node.removeEventListener("focusout", hide);
    };
  }, [delay, disabled]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pos = useFloating({
    open: open && !disabled,
    anchorRef,
    floatingElement: floatingEl,
    side,
    align,
    offset,
  });

  const hasShortcut = shortcut != null && shortcut !== false;

  return (
    <>
      <span
        ref={anchorRef}
        className="rk-tooltip-anchor"
        aria-describedby={open && !disabled ? tipId : undefined}
      >
        {children}
      </span>
      {open && !disabled ? (
        <Portal>
          <div
            ref={mergedFloatingRef}
            id={tipId}
            role="tooltip"
            className={cx("rk-tooltip", className)}
            data-rk-side={pos.side}
            data-rk-ready={pos.ready ? "true" : undefined}
            style={{ top: pos.top, left: pos.left, ...style }}
            {...rest}
          >
            <span className="rk-tooltip-content">{content}</span>
            {hasShortcut ? <span className="rk-tooltip-shortcut">{shortcut}</span> : null}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
