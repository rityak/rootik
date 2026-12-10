import {
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../lib/controllable";
import { cx, type RkStyle } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Callout } from "../typography/callout";
import { uniqueIds } from "./table-model";

export interface SortableAnnouncement<T> {
  readonly action: "lift" | "move" | "drop" | "cancel";
  readonly item: T;
  readonly index: number;
  readonly count: number;
}
export interface SortableListProps<T>
  extends Omit<HTMLAttributes<HTMLOListElement>, "children" | "defaultValue" | "onChange"> {
  readonly ref?: Ref<HTMLOListElement>;
  readonly items: readonly T[];
  readonly getKey: (item: T) => string;
  readonly renderItem: (item: T, index: number) => ReactNode;
  readonly order?: readonly string[];
  readonly defaultOrder?: readonly string[];
  readonly onOrderChange?: (order: readonly string[]) => void;
  readonly disabled?: boolean;
  readonly isItemDisabled?: (item: T) => boolean;
  readonly orientation?: "vertical" | "horizontal";
  readonly label?: string;
  readonly getHandleLabel?: (item: T, index: number) => string;
  readonly formatAnnouncement?: (event: SortableAnnouncement<T>) => string;
  readonly instructions?: string;
  readonly invalidDataLabel?: string;
  readonly cancelledLabel?: string;
}
interface Drag {
  readonly id: string;
  readonly order: readonly string[];
  readonly original: readonly string[];
  readonly source: string;
  readonly input: "keyboard" | "pointer";
  readonly pointerId?: number;
}
function moveEnabled(order: readonly string[], id: string, target: string, disabled: ReadonlySet<string>) {
  const movable = order.filter((key) => !disabled.has(key));
  const from = movable.indexOf(id),
    to = movable.indexOf(target);
  if (from < 0 || to < 0 || from === to) return order;
  movable.splice(from, 1);
  movable.splice(to, 0, id);
  let index = 0;
  return order.map((key) => (disabled.has(key) ? key : (movable[index++] ?? key)));
}
export function SortableList<T>({
  ref,
  items,
  getKey,
  renderItem,
  order,
  defaultOrder,
  onOrderChange,
  disabled = false,
  isItemDisabled,
  orientation = "vertical",
  label = "Sortable items",
  getHandleLabel,
  formatAnnouncement,
  instructions = "Space to pick up. Arrow keys to move. Enter or Space to drop. Escape to cancel.",
  invalidDataLabel = "Item and order IDs must be unique",
  cancelledLabel = "Reordering cancelled",
  className,
  ...rest
}: SortableListProps<T>) {
  const keys = items.map(getKey);
  const state = useControllableState<readonly string[]>(order, defaultOrder ?? keys, onOrderChange);
  const valid = uniqueIds(keys) && uniqueIds(state.current);
  const itemMap = new Map(items.map((item, index) => [keys[index] ?? "", { item }]));
  const known = new Set(keys);
  const base = [
    ...state.current.filter((id) => known.has(id)),
    ...keys.filter((id) => !state.current.includes(id)),
  ];
  const fixed = new Set(items.filter((item) => disabled || isItemDisabled?.(item)).map(getKey));
  const source = JSON.stringify([keys, base, [...fixed]]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const live = useRef<Drag | null>(null);
  const [message, setMessage] = useState("");
  const root = useRef<HTMLOListElement>(null);
  const merged = useMergedRefs(ref, root);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const handles = useRef(new Map<string, HTMLButtonElement>());
  const capture = useRef<{ node: HTMLButtonElement; id: number } | null>(null);
  const focusPending = useRef<string | null>(null);
  const pendingAnnouncement = useRef<{ action: SortableAnnouncement<T>["action"]; key: string } | null>(null);
  const id = useId();
  const shown = drag?.source === source ? drag.order : base;
  const update = (next: Drag | null) => {
    live.current = next;
    setDrag(next);
  };
  const announce = (action: SortableAnnouncement<T>["action"], key: string, list: readonly string[]) => {
    const entry = itemMap.get(key);
    if (!entry) {
      setMessage(cancelledLabel);
      return;
    }
    const item = entry.item;
    const index = list.indexOf(key);
    setMessage(
      formatAnnouncement?.({ action, item, index, count: list.length }) ??
        `${action}: ${getHandleLabel?.(item, index) ?? key}. Position ${index + 1} of ${list.length}.`,
    );
  };
  const release = useCallback(() => {
    const entry = capture.current;
    capture.current = null;
    if (entry?.node.hasPointerCapture(entry.id)) entry.node.releasePointerCapture(entry.id);
  }, []);
  const finish = (commit: boolean, restoreFocus = true) => {
    const current = live.current;
    if (!current) return;
    update(null);
    release();
    const accepted = current.source === source && !disabled && !fixed.has(current.id);
    if (commit && accepted && JSON.stringify(current.order) !== JSON.stringify(current.original))
      state.set(current.order);
    pendingAnnouncement.current = { action: commit && accepted ? "drop" : "cancel", key: current.id };
    if (restoreFocus) focusPending.current = current.id;
  };
  useLayoutEffect(() => {
    if (live.current && live.current.source !== source) finish(false);
    if (pendingAnnouncement.current) {
      const { action, key } = pendingAnnouncement.current;
      pendingAnnouncement.current = null;
      announce(action, key, base);
    }
    const wanted = focusPending.current;
    if (!wanted) return;
    focusPending.current = null;
    const active = root.current?.ownerDocument.activeElement;
    if (active && active !== root.current?.ownerDocument.body && !root.current?.contains(active)) return;
    (
      handles.current.get(wanted) ??
      [...handles.current.values()].find((node) => !node.disabled) ??
      root.current
    )?.focus({ preventScroll: true });
  });
  useLayoutEffect(
    () => () => {
      live.current = null;
      release();
    },
    [release],
  );
  const lift = (key: string, input: Drag["input"], pointerId?: number) => {
    if (!valid || disabled || fixed.has(key) || live.current) return;
    const next: Drag = { id: key, order: base, original: base, source, input, pointerId };
    update(next);
    announce("lift", key, base);
  };
  const move = (target: string) => {
    const current = live.current;
    if (!current || current.source !== source) return;
    const next = moveEnabled(current.order, current.id, target, fixed);
    if (next === current.order) return;
    update({ ...current, order: next });
    focusPending.current = current.id;
    announce("move", current.id, next);
  };
  if (!valid)
    return (
      <Callout role="alert" tone="danger">
        {invalidDataLabel}
      </Callout>
    );
  return (
    <>
      <ol
        {...rest}
        ref={merged}
        tabIndex={rest.tabIndex ?? -1}
        aria-label={rest["aria-label"] ?? label}
        className={cx("rk-sortable-list", className)}
        data-rk-orientation={orientation}
        onBlurCapture={(event) => {
          rest.onBlurCapture?.(event);
          if (
            live.current?.input === "keyboard" &&
            event.relatedTarget instanceof Node &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            finish(false, false);
        }}
      >
        {(drag?.input === "pointer" ? base : shown).map((key) => {
          const index = shown.indexOf(key);
          const entry = itemMap.get(key);
          if (!entry) return null;
          const item = entry.item;
          return (
            <li
              key={key}
              ref={(node) => {
                if (node) rows.current.set(key, node);
                return () => {
                  rows.current.delete(key);
                };
              }}
              data-rk-sort-id={key}
              style={{ "--rk-sort-position": String(index) } as RkStyle}
              aria-posinset={index + 1}
              aria-setsize={shown.length}
              data-rk-dragging={drag?.id === key ? "true" : undefined}
            >
              <button
                type="button"
                className="rk-sortable-handle"
                ref={(node) => {
                  if (node) handles.current.set(key, node);
                  return () => {
                    handles.current.delete(key);
                  };
                }}
                disabled={disabled || fixed.has(key)}
                aria-label={getHandleLabel?.(item, index) ?? `Move ${key}`}
                aria-describedby={`${id}-instructions`}
                aria-pressed={drag?.id === key}
                onClick={(event) => {
                  if (event.detail === 0 && !live.current) lift(key, "keyboard");
                }}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
                  if (!live.current && (event.key === " " || event.key === "Enter")) {
                    event.preventDefault();
                    event.stopPropagation();
                    lift(key, "keyboard");
                    return;
                  }
                  const current = live.current;
                  if (current?.input !== "keyboard" || current.id !== key) return;
                  if (event.key === "Tab") {
                    finish(false);
                    return;
                  }
                  if (event.key === "Escape" || event.key === " " || event.key === "Enter") {
                    event.preventDefault();
                    event.stopPropagation();
                    finish(event.key !== "Escape");
                    return;
                  }
                  const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
                  const nextKey = orientation === "vertical" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
                  const prevKey = orientation === "vertical" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
                  if (
                    event.key !== nextKey &&
                    event.key !== prevKey &&
                    event.key !== "Home" &&
                    event.key !== "End"
                  )
                    return;
                  event.preventDefault();
                  event.stopPropagation();
                  const movable = current.order.filter((entry) => !fixed.has(entry));
                  const position = movable.indexOf(key);
                  const target =
                    event.key === "Home"
                      ? movable[0]
                      : event.key === "End"
                        ? movable.at(-1)
                        : movable[
                            Math.max(
                              0,
                              Math.min(movable.length - 1, position + (event.key === nextKey ? 1 : -1)),
                            )
                          ];
                  if (target) move(target);
                }}
                onPointerDown={(event) => {
                  if (event.button !== 0 || !event.isPrimary || live.current) return;
                  event.currentTarget.focus();
                  lift(key, "pointer", event.pointerId);
                  if (live.current) {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    capture.current = { node: event.currentTarget, id: event.pointerId };
                  }
                }}
                onPointerMove={(event) => {
                  const current = live.current;
                  if (current?.input !== "pointer" || current.pointerId !== event.pointerId) return;
                  const point = orientation === "vertical" ? event.clientY : event.clientX;
                  const target = current.order
                    .filter((entry) => !fixed.has(entry))
                    .map((entry) => {
                      const rect = rows.current.get(entry)?.getBoundingClientRect();
                      return {
                        key: entry,
                        distance: rect
                          ? Math.abs(
                              point -
                                (orientation === "vertical"
                                  ? rect.top + rect.height / 2
                                  : rect.left + rect.width / 2),
                            )
                          : Infinity,
                      };
                    })
                    .sort((a, b) => a.distance - b.distance)[0];
                  if (target) move(target.key);
                }}
                onPointerUp={(event) => {
                  if (live.current?.pointerId === event.pointerId) finish(true);
                }}
                onPointerCancel={(event) => {
                  if (live.current?.pointerId === event.pointerId) finish(false);
                }}
                onLostPointerCapture={(event) => {
                  if (live.current?.pointerId === event.pointerId) finish(false);
                }}
              >
                <span aria-hidden="true">↕</span>
              </button>
              <div className="rk-sortable-content">{renderItem(item, index)}</div>
            </li>
          );
        })}
      </ol>
      <span id={`${id}-instructions`} className="rk-sr-only">
        {instructions}
      </span>
      <span role="status" className="rk-sr-only">
        {message}
      </span>
    </>
  );
}
