import { type HTMLAttributes, type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { useControllableState } from "../lib/controllable";
import { cx, type RkStyle } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Callout } from "../typography/callout";
import { type CollectionNode, treeRows } from "./collection-model";
export interface TreeNode extends CollectionNode {
  readonly children?: readonly TreeNode[];
}
export interface TreeProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "defaultValue"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly items: readonly TreeNode[];
  readonly selectedId?: string | null;
  readonly defaultSelectedId?: string | null;
  readonly onSelectionChange?: (id: string) => void;
  readonly onItemActivate?: (id: string) => void;
  readonly expandedIds?: readonly string[];
  readonly defaultExpandedIds?: readonly string[];
  readonly onExpandedIdsChange?: (ids: readonly string[]) => void;
  readonly label?: string;
  readonly renderLabel?: (node: TreeNode) => ReactNode;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}
export function Tree({
  ref,
  items,
  selectedId,
  defaultSelectedId = null,
  onSelectionChange,
  onItemActivate,
  expandedIds,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  label = "Resources",
  renderLabel,
  emptyLabel = "No resources",
  invalidDataLabel = "Tree IDs must be unique and the collection bounded",
  className,
  ...rest
}: TreeProps) {
  const selected = useControllableState(selectedId, defaultSelectedId, (id) => {
    if (id !== null) onSelectionChange?.(id);
  });
  const expanded = useControllableState<readonly string[]>(
    expandedIds,
    defaultExpandedIds,
    onExpandedIdsChange,
  );
  const [active, setActive] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs(root, ref);
  const ownedFocus = useRef(false);
  const lineage = useRef<readonly string[]>([]);
  const previousPosition = useRef(0);
  const search = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const all = treeRows(items, new Set(expanded.current));
  const rows = all?.filter((row) => row.visible) ?? [];
  const currentId = rows.some((row) => row.node.id === active) ? active : rows[0]?.node.id;
  const remember = (id: string) => {
    previousPosition.current = Math.max(
      0,
      rows.findIndex((row) => row.node.id === id),
    );
    const parents: string[] = [];
    let parent = all?.find((row) => row.node.id === id)?.parent;
    while (parent) {
      parents.push(parent);
      parent = all?.find((row) => row.node.id === parent)?.parent;
    }
    lineage.current = parents;
  };
  const focus = (id: string) => {
    remember(id);
    setActive(id);
    const node = [...(root.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])].find(
      (item) => item.dataset.rkId === id,
    );
    node?.focus();
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!active || rows.some((row) => row.node.id === active)) return;
    let parent = all?.find((row) => row.node.id === active)?.parent;
    while (parent && !rows.some((row) => row.node.id === parent))
      parent = all?.find((row) => row.node.id === parent)?.parent;
    const next =
      parent ??
      lineage.current.find((id) => rows.some((row) => row.node.id === id)) ??
      rows[Math.min(previousPosition.current, rows.length - 1)]?.node.id;
    if (
      ownedFocus.current &&
      root.current?.ownerDocument.activeElement === root.current?.ownerDocument.body
    ) {
      if (next) focus(next);
      else root.current?.focus();
    } else setActive(next ?? null);
  });
  if (!all)
    return (
      <Callout role="alert" tone="danger">
        {invalidDataLabel}
      </Callout>
    );
  const toggle = (id: string) =>
    expanded.set(
      expanded.current.includes(id)
        ? expanded.current.filter((entry) => entry !== id)
        : [...expanded.current, id],
    );
  return (
    <div
      {...rest}
      ref={merged}
      role="tree"
      aria-label={label}
      tabIndex={rows.length ? undefined : 0}
      className={cx("rk-tree", className)}
      onFocusCapture={(event) => {
        rest.onFocusCapture?.(event);
        ownedFocus.current = true;
      }}
      onBlurCapture={(event) => {
        rest.onBlurCapture?.(event);
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget))
          ownedFocus.current = false;
      }}
    >
      {!rows.length ? <span>{emptyLabel}</span> : null}
      {rows.map((row, index) => (
        <div
          key={row.node.id}
          role="treeitem"
          data-rk-id={row.node.id}
          aria-level={row.depth}
          aria-posinset={row.position}
          aria-setsize={row.size}
          aria-selected={selected.current === row.node.id}
          aria-disabled={row.disabled || undefined}
          aria-expanded={row.node.children?.length ? expanded.current.includes(row.node.id) : undefined}
          tabIndex={row.node.id === currentId ? 0 : -1}
          style={{ "--rk-depth": String(row.depth - 1) } as RkStyle}
          className="rk-tree-row"
          onFocus={() => {
            remember(row.node.id);
            setActive(row.node.id);
          }}
          onClick={() => {
            focus(row.node.id);
            if (!row.disabled) {
              selected.set(row.node.id);
              onItemActivate?.(row.node.id);
            }
          }}
          onDoubleClick={() => {
            if (!row.disabled && row.node.children?.length) toggle(row.node.id);
          }}
          onKeyDown={(event) => {
            if (
              event.defaultPrevented ||
              event.nativeEvent.isComposing ||
              event.altKey ||
              event.ctrlKey ||
              event.metaKey
            )
              return;
            let target: string | undefined;
            if (event.key === "ArrowDown") target = rows[Math.min(rows.length - 1, index + 1)]?.node.id;
            else if (event.key === "ArrowUp") target = rows[Math.max(0, index - 1)]?.node.id;
            else if (event.key === "Home") target = rows[0]?.node.id;
            else if (event.key === "End") target = rows[rows.length - 1]?.node.id;
            else if (event.key === "ArrowRight") {
              if (!row.disabled && row.node.children?.length) {
                if (!expanded.current.includes(row.node.id)) toggle(row.node.id);
                else target = rows[index + 1]?.node.id;
              }
            } else if (event.key === "ArrowLeft") {
              if (!row.disabled && expanded.current.includes(row.node.id)) toggle(row.node.id);
              else target = row.parent ?? undefined;
            } else if (event.key === "Enter" || event.key === " ") {
              if (!row.disabled) {
                selected.set(row.node.id);
                onItemActivate?.(row.node.id);
              }
            } else if (event.key.length === 1) {
              search.current += event.key.toLocaleLowerCase();
              clearTimeout(timer.current);
              timer.current = setTimeout(() => {
                search.current = "";
              }, 600);
              const ordered = [...rows.slice(index + 1), ...rows.slice(0, index + 1)];
              target = ordered.find((entry) =>
                entry.node.label.toLocaleLowerCase().startsWith(search.current),
              )?.node.id;
            } else return;
            event.preventDefault();
            event.stopPropagation();
            if (target) focus(target);
          }}
        >
          <span aria-hidden="true" className="rk-tree-toggle">
            {row.node.children?.length ? (expanded.current.includes(row.node.id) ? "▾" : "▸") : "·"}
          </span>
          <span>{renderLabel?.(row.node) ?? row.node.label}</span>
        </div>
      ))}
    </div>
  );
}
