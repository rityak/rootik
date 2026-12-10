import { type HTMLAttributes, type ReactNode, type Ref, useEffect, useId, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { type FloatingAlign, type FloatingSide, useFloating } from "../lib/floating";
import { useMergedRefs } from "../lib/merge-refs";
import { useDismissableLayer } from "./dismissable-layer";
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
  id,
  className,
  style,
  ...rest
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [floatingEl, setFloatingEl] = useState<HTMLDivElement | null>(null);
  const mergedFloatingRef = useMergedRefs<HTMLDivElement>(setFloatingEl, ref);
  const generatedId = useId();
  const tipId = id ?? generatedId;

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
      // Check after focus has moved, and keep hover content reachable across the small gap.
      timer = window.setTimeout(() => {
        if (
          !node.contains(node.ownerDocument.activeElement) &&
          !node.matches(":hover") &&
          !floatingEl?.matches(":hover")
        ) {
          setOpen(false);
        }
      }, 100);
    };
    const showOnFocus = () => {
      clear();
      setOpen(true);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!node.contains(event.relatedTarget as Node | null)) {
        hide();
      }
    };

    node.addEventListener("pointerenter", show);
    node.addEventListener("pointerleave", hide);
    node.addEventListener("focusin", showOnFocus);
    node.addEventListener("focusout", onFocusOut);
    floatingEl?.addEventListener("pointerenter", clear);
    floatingEl?.addEventListener("pointerleave", hide);
    return () => {
      clear();
      node.removeEventListener("pointerenter", show);
      node.removeEventListener("pointerleave", hide);
      node.removeEventListener("focusin", showOnFocus);
      node.removeEventListener("focusout", onFocusOut);
      floatingEl?.removeEventListener("pointerenter", clear);
      floatingEl?.removeEventListener("pointerleave", hide);
    };
  }, [delay, disabled, floatingEl]);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!open || disabled || children == null || children === false || !anchor || !floatingEl) {
      return;
    }
    const triggers = Array.from(
      anchor.querySelectorAll<HTMLElement>(
        'button, a[href], input, select, textarea, [tabindex], [contenteditable="true"]',
      ),
    );
    const described = triggers.length > 0 ? triggers : [anchor];
    // Work on the actual DOM targets without cloning user components or replacing their refs.
    for (const trigger of described) {
      const tokens = new Set(trigger.getAttribute("aria-describedby")?.split(/\s+/).filter(Boolean));
      tokens.add(tipId);
      trigger.setAttribute("aria-describedby", Array.from(tokens).join(" "));
    }
    return () => {
      for (const trigger of described) {
        const remaining = trigger
          .getAttribute("aria-describedby")
          ?.split(/\s+/)
          .filter((token) => token && token !== tipId);
        if (remaining?.length) {
          trigger.setAttribute("aria-describedby", remaining.join(" "));
        } else {
          trigger.removeAttribute("aria-describedby");
        }
      }
    };
  }, [open, disabled, children, floatingEl, tipId]);

  useDismissableLayer({
    element: floatingEl,
    anchorRef,
    open: open && !disabled,
    onEscape: () => setOpen(false),
  });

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
      <span ref={anchorRef} className="rk-tooltip-anchor">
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
