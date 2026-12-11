import {
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx } from "../lib/cx";
import { isElementInert } from "../lib/inert";
import { useMergedRefs } from "../lib/merge-refs";
import { PortalScope } from "../overlays/portal";
import { Callout } from "../typography/callout";
import { uniqueIds } from "./table-model";

export interface OverflowListProps<T> extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
  readonly ref?: Ref<HTMLUListElement>;
  readonly items: readonly T[];
  readonly getKey: (item: T) => string;
  readonly renderItem: (item: T, index: number) => ReactNode;
  readonly renderOverflow: (items: readonly T[]) => ReactNode;
  readonly getPriority?: (item: T) => number;
  readonly onVisibleIdsChange?: (ids: readonly string[]) => void;
  readonly label?: string;
  readonly invalidDataLabel?: string;
}
export function OverflowList<T>({
  ref,
  items,
  getKey,
  renderItem,
  renderOverflow,
  getPriority,
  onVisibleIdsChange,
  label = "Available actions",
  invalidDataLabel = "Item IDs must be unique",
  className,
  ...rest
}: OverflowListProps<T>) {
  const keys = items.map(getKey);
  const keyText = JSON.stringify(keys);
  const valid = uniqueIds(keys);
  const root = useRef<HTMLUListElement>(null);
  const more = useRef<HTMLLIElement>(null);
  const wrappers = useRef(new Map<string, HTMLLIElement>());
  const currentKeys = useRef(new Set(keys));
  currentKeys.current = new Set(keys);
  const [visible, setVisible] = useState<readonly string[] | null>(null);
  const visibleKeys = visible ?? keys;
  const hidden = items.filter((_, index) => !visibleKeys.includes(keys[index] ?? ""));
  const overflow = hidden.length > 0;
  const merged = useMergedRefs(ref, root);
  const focusFrom = useRef<Element | null>(null);
  const reported = useRef<string | null>(null);
  const measure = useRef<() => void>(() => {});
  const validRef = useRef(valid);
  validRef.current = valid;
  measure.current = () => {
    const node = root.current;
    if (!node || !valid) return;
    const computed = getComputedStyle(node);
    const gap = Number.parseFloat(computed.columnGap) || 0;
    const available = Math.max(
      0,
      node.clientWidth -
        (Number.parseFloat(computed.paddingLeft) || 0) -
        (Number.parseFloat(computed.paddingRight) || 0),
    );
    const widths = keys.map((key) => wrappers.current.get(key)?.getBoundingClientRect().width ?? 0);
    const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, keys.length - 1);
    let next = keys;
    if (total > available) {
      const reserve = more.current?.getBoundingClientRect().width ?? 0;
      const modalOwners = keys.filter((key) =>
        wrappers.current.get(key)?.querySelector("dialog:modal,dialog.rk-modal"),
      );
      const chosen = new Set<string>(modalOwners);
      let used = reserve + modalOwners.reduce((sum, key) => sum + (widths[keys.indexOf(key)] ?? 0) + gap, 0);
      const ranked = items
        .map((item, index) => {
          const priority = getPriority?.(item) ?? 0;
          return { index, priority: Number.isFinite(priority) ? priority : 0 };
        })
        .sort((a, b) => b.priority - a.priority || a.index - b.index);
      for (const { index } of ranked) {
        if (chosen.has(keys[index] ?? "")) continue;
        const width = widths[index] ?? 0;
        if (used + width + gap <= available) {
          chosen.add(keys[index] ?? "");
          used += width + gap;
        }
      }
      next = keys.filter((key) => chosen.has(key));
    }
    const active = node.ownerDocument.activeElement;
    const hiddenFocus = keys.some(
      (key) => !next.includes(key) && wrappers.current.get(key)?.contains(active),
    );
    if (hiddenFocus || (more.current?.contains(active) && next.length === keys.length))
      focusFrom.current = active;
    if (JSON.stringify(visibleKeys) !== JSON.stringify(next)) setVisible(next);
    const nextText = JSON.stringify(next);
    if (reported.current !== nextText) {
      reported.current = nextText;
      onVisibleIdsChange?.(next);
    }
  };
  useLayoutEffect(() => {
    measure.current();
    const origin = focusFrom.current;
    if (!origin) return;
    if (
      origin.isConnected &&
      !isElementInert(origin as HTMLElement) &&
      !origin.closest('[data-rk-hidden="true"]')
    )
      return;
    focusFrom.current = null;
    const active = root.current?.ownerDocument.activeElement;
    if (active && active !== origin && active !== root.current?.ownerDocument.body) return;
    const targets = (overflow ? more.current : root.current)?.querySelectorAll<HTMLElement>(
      'button:not(:disabled),a[href],input:not(:disabled),[tabindex="0"]',
    );
    const target = [...(targets ?? [])].find(
      (node) => !isElementInert(node) && !node.closest('[aria-hidden="true"]'),
    );
    (target ?? root.current)?.focus({ preventScroll: true });
  });
  useEffect(() => {
    const node = root.current;
    if (!node || !validRef.current) return;
    let alive = true;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (alive) measure.current();
      });
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(node);
    const mutations = new MutationObserver(schedule);
    mutations.observe(node, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] });
    if (more.current) observer.observe(more.current);
    for (const key of JSON.parse(keyText) as string[]) {
      const item = wrappers.current.get(key);
      if (item) observer.observe(item);
    }
    const fonts = node.ownerDocument.fonts;
    fonts?.addEventListener("loadingdone", schedule);
    void fonts?.ready.then(() => {
      if (alive) schedule();
    });
    return () => {
      alive = false;
      observer.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(frame);
      fonts?.removeEventListener("loadingdone", schedule);
    };
  }, [keyText]);
  if (!valid)
    return (
      <Callout role="alert" tone="danger">
        {invalidDataLabel}
      </Callout>
    );
  return (
    <ul
      {...rest}
      ref={merged}
      tabIndex={rest.tabIndex ?? -1}
      aria-label={rest["aria-label"] ?? label}
      className={cx("rk-overflow-list", className)}
    >
      {items.map((item, index) => {
        const key = keys[index] ?? "";
        const hiddenItem = !visibleKeys.includes(key);
        return (
          <li
            key={key}
            data-rk-overflow-id={key}
            data-rk-hidden={hiddenItem ? "true" : undefined}
            aria-hidden={hiddenItem || undefined}
            inert={hiddenItem}
            ref={(node) => {
              if (node) wrappers.current.set(key, node);
              return () => {
                if (!currentKeys.current.has(key) && node?.contains(node.ownerDocument.activeElement))
                  focusFrom.current = node.ownerDocument.activeElement;
                wrappers.current.delete(key);
              };
            }}
          >
            <PortalScope>{renderItem(item, index)}</PortalScope>
          </li>
        );
      })}
      <li
        ref={more}
        className="rk-overflow-more"
        data-rk-hidden={!overflow ? "true" : undefined}
        aria-hidden={!overflow || undefined}
        inert={!overflow}
      >
        <PortalScope>{renderOverflow(hidden)}</PortalScope>
      </li>
    </ul>
  );
}
