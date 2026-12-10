import {
  type ButtonHTMLAttributes,
  Children,
  createContext,
  type HTMLAttributes,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";

export type TabsVariant = "line" | "bracket";

interface TabRegistration {
  readonly value: string;
  readonly id: string;
  readonly disabled: boolean;
}

interface TabsContextValue {
  readonly baseId: string;
  readonly value: string | undefined;
  readonly focusValue: string | undefined;
  readonly tabs: readonly TabRegistration[];
  readonly panels: ReadonlyMap<string, string>;
  readonly variant: TabsVariant;
  readonly select: (next: string) => void;
  readonly registerTab: (tab: TabRegistration) => () => void;
  readonly registerPanel: (value: string, id: string) => () => void;
}

const TabsContext = /*#__PURE__*/ createContext<TabsContextValue>({
  baseId: "rk-tabs",
  value: undefined,
  focusValue: undefined,
  tabs: [],
  panels: new Map(),
  variant: "line",
  select: () => undefined,
  registerTab: () => () => undefined,
  registerPanel: () => () => undefined,
});

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Codepoint encoding is injective for Unicode values, including punctuation and whitespace. */
function encodeIdPart(raw: string): string {
  return Array.from(raw, (character) => character.codePointAt(0)?.toString(16)).join("-") || "empty";
}

/** Resolve declared relationships on the server without invoking consumer components. */
function collectInitialItems(children: ReactNode, baseId: string) {
  const tabs: TabRegistration[] = [];
  const panels = new Map<string, string>();
  const visit = (nodes: ReactNode) => {
    Children.forEach(nodes, (node) => {
      if (!isValidElement<{ readonly children?: ReactNode }>(node) || node.type === Tabs) {
        return;
      }
      if (isValidElement<TabProps>(node) && node.type === Tab) {
        const { value, id, disabled = false } = node.props;
        tabs.push({ value, id: id ?? `${baseId}-tab-${encodeIdPart(value)}`, disabled });
      } else if (isValidElement<TabPanelProps>(node) && node.type === TabPanel) {
        const { value, id } = node.props;
        panels.set(value, id ?? `${baseId}-panel-${encodeIdPart(value)}`);
      } else {
        visit(node.props.children);
      }
    });
  };
  visit(children);
  return { tabs, panels };
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value?: string;
  /** Defaults to the first enabled declared tab, with opaque component children resolved after mount. */
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly variant?: TabsVariant;
}

export function Tabs({
  ref,
  value,
  defaultValue,
  onValueChange,
  variant = "line",
  className,
  children,
  ...rest
}: TabsProps) {
  const baseId = useId();
  const initialItems = useMemo(() => collectInitialItems(children, baseId), [children, baseId]);
  const [internal, setInternal] = useState(defaultValue);
  const [registeredTabs, setTabs] = useState<readonly TabRegistration[]>([]);
  const [registeredPanels, setPanels] = useState<ReadonlyMap<string, string>>(() => new Map());
  const [mounted, setMounted] = useState(false);
  useIsomorphicLayoutEffect(() => setMounted(true), []);
  const tabs = mounted ? registeredTabs : initialItems.tabs;
  const panels = mounted ? registeredPanels : initialItems.panels;
  const firstEnabled = tabs.find((tab) => !tab.disabled)?.value;
  const requested = value !== undefined ? value : internal;
  const current =
    value !== undefined || tabs.length === 0 || tabs.some((tab) => tab.value === requested && !tab.disabled)
      ? requested
      : firstEnabled;
  const focusValue =
    tabs.length === 0 || tabs.some((tab) => tab.value === current && !tab.disabled) ? current : firstEnabled;

  const registerTab = useCallback((tab: TabRegistration) => {
    setTabs((previous) => [...previous.filter((entry) => entry.value !== tab.value), tab]);
    return () => {
      setTabs((previous) => previous.filter((entry) => entry !== tab));
    };
  }, []);

  const registerPanel = useCallback((panelValue: string, id: string) => {
    setPanels((previous) => new Map(previous).set(panelValue, id));
    return () => {
      setPanels((previous) => {
        if (previous.get(panelValue) !== id) return previous;
        const next = new Map(previous);
        next.delete(panelValue);
        return next;
      });
    };
  }, []);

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
    () => ({ baseId, value: current, focusValue, tabs, panels, variant, select, registerTab, registerPanel }),
    [baseId, current, focusValue, tabs, panels, variant, select, registerTab, registerPanel],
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
    ).filter((tab) => tab.closest('[role="tablist"]') === listRef.current);
    if (tabs.length === 0) {
      return;
    }
    const currentIdx = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (currentIdx === -1) {
      return;
    }
    let nextIdx = -1;
    const vertical = rest["aria-orientation"] === "vertical";
    if (event.key === (vertical ? "ArrowDown" : "ArrowRight")) {
      nextIdx = (currentIdx + 1) % tabs.length;
    } else if (event.key === (vertical ? "ArrowUp" : "ArrowLeft")) {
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
  const encodedValue = encodeIdPart(value);
  const resolvedId = id ?? `${ctx.baseId}-tab-${encodedValue}`;
  const { registerTab } = ctx;
  useIsomorphicLayoutEffect(
    () => registerTab({ value, id: resolvedId, disabled }),
    [registerTab, value, resolvedId, disabled],
  );

  return (
    <button
      ref={ref}
      id={resolvedId}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={selected ? ctx.panels.get(value) : undefined}
      tabIndex={tabIndex ?? (!disabled && ctx.focusValue === value ? 0 : -1)}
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
  const encodedValue = encodeIdPart(value);
  const resolvedId = id ?? `${ctx.baseId}-panel-${encodedValue}`;
  const { registerPanel } = ctx;
  useIsomorphicLayoutEffect(() => registerPanel(value, resolvedId), [registerPanel, value, resolvedId]);

  if (!selected && !keepMounted) {
    return null;
  }

  return (
    <div
      ref={ref}
      id={resolvedId}
      role="tabpanel"
      aria-labelledby={ctx.tabs.find((tab) => tab.value === value)?.id}
      tabIndex={selected ? tabIndex : -1}
      hidden={!selected}
      className={cx("rk-tab-panel", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
