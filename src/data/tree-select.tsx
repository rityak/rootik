import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../controls/button";
import { Input, type InputProps } from "../controls/form";
import { useFormReset, useNativeDisabled } from "../controls/form-control";
import { useControllableState } from "../lib/controllable";
import { useMergedRefs } from "../lib/merge-refs";
import { Popover } from "../overlays/popover";
import { Callout } from "../typography/callout";
import { treeRows } from "./collection-model";
import { Tree, type TreeNode } from "./tree";

export interface TreeSelectProps
  extends Omit<InputProps, "value" | "defaultValue" | "onChange" | "type" | "end"> {
  readonly items: readonly TreeNode[];
  readonly value?: string | null;
  readonly defaultValue?: string | null;
  readonly onValueChange?: (value: string | null) => void;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly query?: string;
  readonly defaultQuery?: string;
  readonly onQueryChange?: (query: string) => void;
  readonly expandedIds?: readonly string[];
  readonly defaultExpandedIds?: readonly string[];
  readonly onExpandedIdsChange?: (ids: readonly string[]) => void;
  readonly searchable?: boolean;
  readonly selectBranches?: boolean;
  readonly treeLabel?: string;
  readonly openLabel?: string;
  readonly clearLabel?: string;
  readonly emptyLabel?: string;
  readonly requiredLabel?: string;
  readonly invalidDataLabel?: string;
}
function filteredTree(items: readonly TreeNode[], query: string): readonly TreeNode[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return items;
  return items.flatMap((node) => {
    if (node.label.toLocaleLowerCase().includes(needle)) return [node];
    const children = filteredTree(node.children ?? [], query);
    return children.length ? [{ ...node, children }] : [];
  });
}
export function TreeSelect({
  ref,
  items,
  value,
  defaultValue = null,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  query,
  defaultQuery = "",
  onQueryChange,
  expandedIds,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  searchable = true,
  selectBranches = true,
  treeLabel = "Choose an item",
  openLabel = "Open tree",
  clearLabel = "Clear selection",
  emptyLabel = "No matching items",
  requiredLabel = "Choose an available item",
  invalidDataLabel = "Tree IDs must be unique and the collection bounded",
  name,
  form,
  disabled = false,
  readOnly = false,
  required,
  clearable = false,
  onClear,
  onClick,
  onKeyDown,
  ...rest
}: TreeSelectProps) {
  const selected = useControllableState(value, defaultValue, onValueChange);
  const shown = useControllableState(open, defaultOpen, onOpenChange);
  const search = useControllableState(query, defaultQuery, onQueryChange);
  const expanded = useControllableState<readonly string[]>(
    expandedIds,
    defaultExpandedIds,
    onExpandedIdsChange,
  );
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const merged = useMergedRefs(ref, setInput);
  const inactive = useNativeDisabled(input, disabled);
  const root = useRef<HTMLDivElement>(null);
  const tree = useRef<HTMLDivElement>(null);
  const enter = useRef<"first" | "last" | null>(null);
  const restore = useRef(false);
  const id = useId();
  const all = treeRows(items, new Set(expanded.current));
  const chosen = all?.find((row) => row.node.id === selected.current);
  const accepted =
    chosen && !chosen.disabled && (selectBranches || !chosen.node.children?.length) ? chosen : null;
  const isOpen = shown.current && !inactive && !readOnly;
  const filtered = all ? filteredTree(items, search.current) : [];
  const filteredRows = treeRows(filtered, new Set());
  const visibleExpanded = search.current.trim()
    ? (filteredRows ?? []).filter((row) => row.node.children?.length).map((row) => row.node.id)
    : expanded.current;
  const message = !all ? invalidDataLabel : required && !accepted ? requiredLabel : "";
  useEffect(() => {
    input?.setCustomValidity(message);
  }, [input, message]);
  const setOpenRef = useRef(shown.set);
  setOpenRef.current = shown.set;
  useEffect(() => {
    if (inactive || readOnly) setOpenRef.current(false);
  }, [inactive, readOnly]);
  useLayoutEffect(() => {
    if (!isOpen && restore.current) {
      restore.current = false;
      input?.focus({ preventScroll: true });
    }
    if (isOpen && popup && enter.current) {
      const entries = [...(tree.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])];
      const target =
        enter.current === "last"
          ? entries.at(-1)
          : (entries.find((node) => node.dataset.rkId === selected.current) ?? entries[0] ?? tree.current);
      enter.current = null;
      target?.focus({ preventScroll: true });
    }
  });
  useFormReset(input, () => {
    const next = selected.reset();
    const nextQuery = search.reset();
    const nextOpen = shown.reset(false);
    if (input) {
      const row = all?.find(
        (entry) =>
          entry.node.id === next && !entry.disabled && (selectBranches || !entry.node.children?.length),
      );
      input.value = nextOpen && !inactive && !readOnly ? nextQuery : (row?.node.label ?? "");
      input.setCustomValidity(!all ? invalidDataLabel : required && !row ? requiredLabel : "");
    }
  });
  const openTree = (edge: "first" | "last" | null) => {
    if (!input || input.matches(":disabled") || readOnly) return;
    if (chosen) {
      const parents: string[] = [];
      let parent = chosen.parent;
      while (parent) {
        parents.push(parent);
        parent = all?.find((row) => row.node.id === parent)?.parent ?? null;
      }
      if (parents.some((parentId) => !expanded.current.includes(parentId)))
        expanded.set([...new Set([...expanded.current, ...parents])]);
    }
    enter.current = edge;
    shown.set(true);
    if (isOpen && popup && edge) {
      const entries = [...(tree.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])];
      (edge === "last"
        ? entries.at(-1)
        : (entries.find((node) => node.dataset.rkId === selected.current) ?? entries[0] ?? tree.current)
      )?.focus();
      enter.current = null;
    }
  };
  return (
    <div
      ref={root}
      className="rk-tree-select"
      onBlurCapture={(event) => {
        const next = event.relatedTarget;
        if (next instanceof Node && !root.current?.contains(next) && !popup?.contains(next)) shown.set(false);
      }}
    >
      <Input
        {...rest}
        ref={merged}
        type="text"
        form={form}
        disabled={disabled}
        readOnly={readOnly}
        aria-required={required || undefined}
        value={isOpen ? search.current : (chosen?.node.label ?? "")}
        role="combobox"
        aria-autocomplete={searchable ? "list" : "none"}
        aria-readonly={!searchable || readOnly || undefined}
        aria-haspopup="dialog"
        aria-expanded={isOpen && !!popup}
        aria-controls={isOpen && popup ? id : undefined}
        aria-invalid={rest["aria-invalid"] || !!message || undefined}
        autoComplete={rest.autoComplete ?? "off"}
        onChange={(event) => {
          if (searchable && !readOnly) {
            search.set(event.currentTarget.value);
            shown.set(true);
          }
        }}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) openTree(null);
        }}
        onKeyDown={(event) => {
          if (isOpen && event.key === "Escape" && !event.nativeEvent.isComposing) restore.current = true;
          onKeyDown?.(event);
          if (event.defaultPrevented || event.nativeEvent.isComposing || inactive || readOnly) return;
          if (
            event.key === "ArrowDown" ||
            event.key === "ArrowUp" ||
            event.key === "Enter" ||
            (!searchable && event.key === " ")
          ) {
            event.preventDefault();
            openTree(event.key === "ArrowUp" ? "last" : "first");
          }
        }}
        end={
          <>
            {clearable && selected.current !== null && !readOnly ? (
              <Button
                aria-label={clearLabel}
                size="xs"
                variant="ghost"
                tabIndex={-1}
                disabled={inactive}
                onClick={() => {
                  if (input?.matches(":disabled")) return;
                  selected.set(null);
                  search.set("");
                  onClear?.();
                  input?.focus();
                }}
              >
                ×
              </Button>
            ) : null}
            <Popover
              ref={setPopup}
              id={id}
              open={isOpen}
              onOpenChange={shown.set}
              autoFocus={false}
              onKeyDown={(event) => {
                if (event.key === "Escape" && !event.defaultPrevented && !event.nativeEvent.isComposing)
                  restore.current = true;
                if (event.key === "Tab" && popup?.contains(event.target as Node)) {
                  shown.set(false);
                  input?.focus({ preventScroll: true });
                }
              }}
              aria-label={treeLabel}
              className="rk-tree-select-popup"
              trigger={(props) => (
                <Button
                  {...props}
                  aria-label={openLabel}
                  tabIndex={-1}
                  size="xs"
                  variant="ghost"
                  disabled={inactive || readOnly}
                  onClick={() => {
                    if (isOpen) {
                      shown.set(false);
                      input?.focus();
                    } else openTree("first");
                  }}
                >
                  ⌄
                </Button>
              )}
            >
              {({ close }) =>
                all ? (
                  <Tree
                    ref={tree}
                    items={filtered}
                    label={treeLabel}
                    selectedId={selected.current}
                    expandedIds={visibleExpanded}
                    onExpandedIdsChange={expanded.set}
                    emptyLabel={emptyLabel}
                    onItemActivate={(next) => {
                      if (!input || input.matches(":disabled") || readOnly) return;
                      const row = all.find((entry) => entry.node.id === next);
                      if (!row || row.disabled) return;
                      if (!selectBranches && row.node.children?.length) {
                        expanded.set(
                          expanded.current.includes(next)
                            ? expanded.current.filter((entry) => entry !== next)
                            : [...expanded.current, next],
                        );
                        return;
                      }
                      selected.set(next);
                      search.set("");
                      restore.current = true;
                      close();
                    }}
                  />
                ) : (
                  <Callout role="alert" tone="danger">
                    {invalidDataLabel}
                  </Callout>
                )
              }
            </Popover>
          </>
        }
      />
      <input
        type="hidden"
        name={name}
        form={form}
        value={accepted?.node.id ?? ""}
        disabled={inactive || !accepted}
      />
    </div>
  );
}
