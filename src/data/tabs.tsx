import {
  type ButtonHTMLAttributes,
  createContext,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";

export type TabsVariant = "line" | "bracket";

interface TabsContextValue {
  readonly baseId: string;
  readonly value: string;
  readonly variant: TabsVariant;
  readonly select: (next: string) => void;
}

const TabsContext = /*#__PURE__*/ createContext<TabsContextValue>({
  baseId: "rk-tabs",
  value: "",
  variant: "line",
  select: () => undefined,
});

function sanitizeIdPart(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly variant?: TabsVariant;
}

export function Tabs({
  ref,
  value,
  defaultValue = "",
  onValueChange,
  variant = "line",
  className,
  children,
  ...rest
}: TabsProps) {
  const baseId = useId();
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const select = useCallback(
    (next: string) => {
      if (value === undefined) {
        setInternal(next);
      }
      if (next !== current) {
        onValueChange?.(next);
      }
    },
    [value, current, onValueChange],
  );

  const ctx = useMemo<TabsContextValue>(
    () => ({ baseId, value: current, variant, select }),
    [baseId, current, variant, select],
  );

  return (
    <TabsContext value={ctx}>
      <div ref={ref} className={cx("rk-tabs", className)} data-rk-variant={variant} {...rest}>
        {children}
      </div>
    </TabsContext>
  );
}

export interface TabListProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
}

export function TabList({ ref, className, onKeyDown, ...rest }: TabListProps) {
  const { variant } = useContext(TabsContext);
  const listRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(listRef, ref);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }
    const tabs = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? [],
    );
    if (tabs.length === 0) {
      return;
    }
    const currentIdx = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (currentIdx === -1) {
      return;
    }
    let nextIdx = -1;
    if (event.key === "ArrowRight") {
      nextIdx = (currentIdx + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = tabs.length - 1;
    }
    if (nextIdx >= 0) {
      event.preventDefault();
      const target = tabs[nextIdx];
      target?.focus();
      target?.click();
    }
  };

  return (
    <div
      ref={mergedRef}
      role="tablist"
      className={cx("rk-tab-list", className)}
      data-rk-variant={variant}
      onKeyDown={handleKeyDown}
      {...rest}
    />
  );
}

export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "type"> {
  readonly ref?: Ref<HTMLButtonElement>;
  readonly value: string;
  readonly icon?: ReactNode;
  readonly badge?: ReactNode;
}

export function Tab({
  ref,
  id,
  value,
  icon,
  badge,
  disabled = false,
  tabIndex,
  className,
  onClick,
  children,
  ...rest
}: TabProps) {
  const ctx = useContext(TabsContext);
  const selected = ctx.value === value;
  const hasIcon = icon != null && icon !== false;
  const hasBadge = badge != null && badge !== false;
  const safeVal = sanitizeIdPart(value);
  const resolvedTabIndex = tabIndex ?? (disabled ? -1 : selected || ctx.value === "" ? 0 : -1);

  return (
    <button
      ref={ref}
      id={id ?? `${ctx.baseId}-tab-${safeVal}`}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={selected ? `${ctx.baseId}-panel-${safeVal}` : undefined}
      tabIndex={resolvedTabIndex}
      disabled={disabled}
      className={cx("rk-tab", className)}
      data-rk-variant={ctx.variant}
      data-rk-active={selected ? "true" : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) {
          ctx.select(value);
        }
      }}
      {...rest}
    >
      {hasIcon ? icon : null}
      <span className="rk-tab-label">{children}</span>
      {hasBadge ? <span className="rk-tab-badge">{badge}</span> : null}
    </button>
  );
}

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value: string;
  /** Keep mounted in DOM with `hidden` when inactive */
  readonly keepMounted?: boolean;
}

export function TabPanel({
  ref,
  id,
  value,
  keepMounted = false,
  tabIndex = 0,
  className,
  children,
  ...rest
}: TabPanelProps) {
  const ctx = useContext(TabsContext);
  const selected = ctx.value === value;
  const safeVal = sanitizeIdPart(value);

  if (!selected && !keepMounted) {
    return null;
  }

  return (
    <div
      ref={ref}
      id={id ?? `${ctx.baseId}-panel-${safeVal}`}
      role="tabpanel"
      aria-labelledby={`${ctx.baseId}-tab-${safeVal}`}
      tabIndex={selected ? tabIndex : -1}
      hidden={!selected}
      className={cx("rk-tab-panel", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
