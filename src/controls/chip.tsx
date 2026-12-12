import {
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useRef,
} from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";

export type ChipTone = "accent" | "neutral" | "success" | "info" | "warning" | "danger";

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  readonly ref?: Ref<HTMLButtonElement>;
  readonly active?: boolean;
  readonly tone?: ChipTone;
  readonly size?: "sm" | "md";
  readonly icon?: ReactNode;
  /** Quiet trailing count or secondary label (e.g. "11") */
  readonly meta?: ReactNode;
  readonly type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
}

/**
 * Pill-shaped interactive choice/filter chip with soft borderless fill at rest
 * and semantic container highlight when active.
 */
export function Chip({
  ref,
  active,
  tone = "accent",
  size = "sm",
  icon,
  meta,
  type = "button",
  className,
  children,
  "aria-pressed": ariaPressed,
  ...rest
}: ChipProps) {
  const hasIcon = icon != null && icon !== false;
  const hasMeta = meta != null && meta !== false;

  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={ariaPressed ?? (active !== undefined ? active : undefined)}
      className={cx("rk-chip", className)}
      data-rk-active={active ? "true" : undefined}
      data-rk-tone={tone === "accent" ? undefined : tone}
      data-rk-size={size === "sm" ? undefined : size}
      {...rest}
    >
      {hasIcon ? <span className="rk-chip-icon">{icon}</span> : null}
      <span className="rk-chip-label">{children}</span>
      {hasMeta ? <span className="rk-chip-meta">{meta}</span> : null}
    </button>
  );
}

export interface ChipGroupProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /** Allow horizontal scrolling instead of wrapping (useful for compact quick-exit strips) */
  readonly scrollable?: boolean;
}

/**
 * Horizontal group of `Chip` controls with arrow-key navigation.
 */
export function ChipGroup({ ref, scrollable = false, className, onKeyDown, ...rest }: ChipGroupProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(groupRef, ref);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }
    const items = Array.from(
      groupRef.current?.querySelectorAll<HTMLButtonElement>(".rk-chip:not(:disabled)") ?? [],
    ).filter((item) => item.closest(".rk-chip-group") === groupRef.current);
    if (items.length === 0) {
      return;
    }
    const currentIdx = items.indexOf(document.activeElement as HTMLButtonElement);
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
      items[nextIdx]?.focus();
    }
  };

  return (
    <div
      ref={mergedRef}
      role="toolbar"
      className={cx("rk-chip-group", className)}
      data-rk-scrollable={scrollable ? "true" : undefined}
      onKeyDown={handleKeyDown}
      {...rest}
    />
  );
}
