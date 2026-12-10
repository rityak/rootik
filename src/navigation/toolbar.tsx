import { type HTMLAttributes, type Ref, useEffect, useRef } from "react";
import { cx } from "../lib/cx";
import { isElementInert } from "../lib/inert";
import { useMergedRefs } from "../lib/merge-refs";

const controls =
  'button,a[href],input:not([type="hidden"]),select,textarea,[tabindex],[contenteditable="true"]';
function itemsOf(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(controls)].filter(
    (element) =>
      element.closest('[role="toolbar"],[role="menubar"]') === root &&
      !element.matches(':disabled,[aria-disabled="true"]') &&
      !element.closest("[hidden]") &&
      !isElementInert(element),
  );
}
export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly orientation?: "horizontal" | "vertical";
  readonly loop?: boolean;
  readonly label?: string;
}
export function Toolbar({
  ref,
  orientation = "horizontal",
  loop = true,
  label,
  className,
  onKeyDown,
  onFocusCapture,
  ...rest
}: ToolbarProps) {
  const inner = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs(ref, inner);
  const last = useRef<HTMLElement | null>(null);
  const owned = useRef(false);
  useEffect(() => {
    const root = inner.current;
    if (!root) return;
    const original = new Map<HTMLElement, string | null>();
    const repair = () => {
      const available = itemsOf(root);
      for (const element of root.querySelectorAll<HTMLElement>(controls)) {
        if (element.closest('[role="toolbar"],[role="menubar"]') !== root) continue;
        if (!original.has(element)) original.set(element, element.getAttribute("tabindex"));
        element.tabIndex = -1;
      }
      const next = last.current && available.includes(last.current) ? last.current : available[0];
      if (next) next.tabIndex = 0;
      if (
        owned.current &&
        last.current &&
        !available.includes(last.current) &&
        root.ownerDocument.activeElement === root.ownerDocument.body
      )
        next?.focus({ preventScroll: true });
      last.current = next ?? null;
    };
    repair();
    const observer = new MutationObserver(repair);
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["disabled", "hidden", "aria-disabled", "inert"],
    });
    let ancestor = root.parentElement;
    while (ancestor) {
      observer.observe(ancestor, { attributes: true, attributeFilter: ["disabled", "hidden", "inert"] });
      ancestor = ancestor.parentElement;
    }
    return () => {
      observer.disconnect();
      for (const [element, value] of original) {
        if (value === null) element.removeAttribute("tabindex");
        else element.setAttribute("tabindex", value);
      }
    };
  }, []);
  return (
    <div
      role="toolbar"
      {...rest}
      ref={merged}
      aria-label={rest["aria-label"] ?? label}
      aria-orientation={orientation}
      className={cx("rk-toolbar", className)}
      onFocusCapture={(event) => {
        onFocusCapture?.(event);
        if (
          !(event.target instanceof HTMLElement) ||
          !event.currentTarget.contains(event.target) ||
          !itemsOf(event.currentTarget).includes(event.target)
        )
          return;
        owned.current = true;
        last.current = event.target;
        for (const item of itemsOf(event.currentTarget)) item.tabIndex = item === event.target ? 0 : -1;
      }}
      onBlurCapture={(event) => {
        rest.onBlurCapture?.(event);
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget))
          owned.current = false;
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const root = event.currentTarget;
        if (
          event.defaultPrevented ||
          event.nativeEvent.isComposing ||
          !(event.target instanceof HTMLElement) ||
          !root.contains(event.target) ||
          event.target.closest('[role="toolbar"],[role="menubar"],[role="menu"]') !== root ||
          event.target.matches('input,textarea,select,[contenteditable="true"]')
        )
          return;
        const items = itemsOf(root),
          index = items.indexOf(event.target);
        if (index < 0 || !items.length) return;
        const rtl = getComputedStyle(root).direction === "rtl";
        const nextKey = orientation === "vertical" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
        const prevKey = orientation === "vertical" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
        let wanted: number;
        if (event.key === nextKey) wanted = index + 1;
        else if (event.key === prevKey) wanted = index - 1;
        else if (event.key === "Home") wanted = 0;
        else if (event.key === "End") wanted = items.length - 1;
        else return;
        event.preventDefault();
        items[
          loop ? (wanted + items.length) % items.length : Math.max(0, Math.min(items.length - 1, wanted))
        ]?.focus();
      }}
    />
  );
}
