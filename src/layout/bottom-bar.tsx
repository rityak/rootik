import { type HTMLAttributes, type KeyboardEvent, type Ref, useRef } from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";

export type BottomBarLayout = "inline" | "stacked";
export type BottomBarAlign = "center" | "stretch" | "start";
export type BottomBarVariant = "bar" | "dock";

export interface BottomBarProps extends HTMLAttributes<HTMLElement> {
  readonly ref?: Ref<HTMLElement>;
  /** When true, automatically appears only on compact/mobile AppShell widths (<= 680px). Defaults to false for desktop-first single-window apps. */
  readonly mobileOnly?: boolean;
  /** Item arrangement: icon + label side-by-side ("inline", desktop) or icon-over-label ("stacked", mobile) */
  readonly layout?: BottomBarLayout;
  /** Horizontal alignment of navigation items */
  readonly align?: BottomBarAlign;
  /** Grounded full-width bottom bar or floating capsule dock */
  readonly variant?: BottomBarVariant;
}

export function BottomBar({
  ref,
  mobileOnly = false,
  layout = "inline",
  align,
  variant = "bar",
  className,
  onKeyDown,
  ...rest
}: BottomBarProps) {
  const navRef = useRef<HTMLElement>(null);
  const mergedRef = useMergedRefs(navRef, ref);
  const resolvedAlign = align ?? (layout === "stacked" ? "stretch" : "center");

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }
    const items = Array.from(
      navRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href]:not([aria-disabled="true"]), [role="tab"]:not(:disabled)',
      ) ?? [],
    ).filter((item) => item.closest(".rk-bottom-bar") === navRef.current);
    if (items.length === 0) {
      return;
    }
    const currentIdx = items.indexOf(document.activeElement as HTMLElement);
    if (currentIdx === -1) {
      return;
    }
    let nextIdx = -1;
    if (event.key === "ArrowRight") {
      nextIdx = (currentIdx + 1) % items.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (currentIdx - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = items.length - 1;
    }
    if (nextIdx >= 0) {
      event.preventDefault();
      const target = items[nextIdx];
      target?.focus();
      if (target?.getAttribute("role") === "tab") {
        target.click();
      }
    }
  };

  return (
    <nav
      ref={mergedRef}
      className={cx("rk-bottom-bar", className)}
      data-rk-mobile-only={mobileOnly ? "true" : undefined}
      data-rk-layout={layout}
      data-rk-align={resolvedAlign}
      data-rk-variant={variant === "bar" ? undefined : variant}
      onKeyDown={handleKeyDown}
      {...rest}
    />
  );
}
