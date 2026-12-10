import { type HTMLAttributes, type Ref, useCallback, useState } from "react";
import { CopyButton } from "../controls/copy-button";
import { Tree, type TreeNode } from "../data/tree";
import { cx } from "../lib/cx";
import { Highlight } from "./highlight";
export interface JsonViewProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value: unknown;
  readonly query?: string;
  readonly label?: string;
  readonly defaultExpandedPaths?: readonly string[];
  readonly maxDepth?: number;
  readonly maxNodes?: number;
  readonly copyValueLabel?: string;
  readonly copyPathLabel?: string;
  readonly copiedLabel?: string;
  readonly copyErrorLabel?: string;
  readonly limitLabel?: string;
}
function entries(value: unknown): readonly [string, PropertyDescriptor][] | null {
  if (!value || typeof value !== "object") return null;
  const proto = Object.getPrototypeOf(value);
  if (!Array.isArray(value) && proto !== Object.prototype && proto !== null) return null;
  return Object.entries(Object.getOwnPropertyDescriptors(value)).filter(
    ([key, descriptor]) => key !== "length" && descriptor.enumerable,
  );
}
function scalar(value: unknown): string {
  return typeof value === "string"
    ? JSON.stringify(value)
    : value === null
      ? "null"
      : (typeof value === "number" && Number.isFinite(value)) || typeof value === "boolean"
        ? String(value)
        : "[Unsupported value]";
}
function copyJson(value: unknown, maxDepth: number, maxNodes: number) {
  let remaining = maxNodes;
  const ancestors = new Set<object>();
  const visit = (entry: unknown, depth: number): unknown => {
    if (--remaining < 0 || depth > maxDepth) throw new Error("JSON limit reached");
    if (
      entry === null ||
      typeof entry === "string" ||
      typeof entry === "boolean" ||
      (typeof entry === "number" && Number.isFinite(entry))
    )
      return entry;
    if (Array.isArray(entry)) {
      if (entry.length > remaining) throw new Error("JSON limit reached");
      for (let index = 0; index < entry.length; index++)
        if (!Object.hasOwn(entry, index)) throw new Error("Sparse JSON array");
    }
    const fields = entries(entry);
    if (!fields || !entry || typeof entry !== "object") throw new Error("Unsupported JSON value");
    if (ancestors.has(entry)) throw new Error("Circular JSON");
    ancestors.add(entry);
    const target: Record<string, unknown> | unknown[] = Array.isArray(entry) ? [] : Object.create(null);
    for (const [key, descriptor] of fields) {
      if (!("value" in descriptor)) throw new Error("JSON accessor");
      Object.defineProperty(target, key, {
        value: visit(descriptor.value, depth + 1),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    ancestors.delete(entry);
    return target;
  };
  return JSON.stringify(visit(value, 0), null, 2);
}
export function JsonView({
  ref,
  value,
  query = "",
  label = "JSON inspector",
  defaultExpandedPaths = [""],
  maxDepth = 12,
  maxNodes = 1000,
  copyValueLabel = "Copy value",
  copyPathLabel = "Copy path",
  copiedLabel = "Copied",
  copyErrorLabel = "Unable to copy JSON",
  limitLabel = "JSON depth or node limit reached",
  className,
  ...rest
}: JsonViewProps) {
  const [expanded, setExpanded] = useState<readonly string[]>(
    defaultExpandedPaths.map((path) => `v:${path}`),
  );
  const [selected, setSelected] = useState("v:");
  const values = new Map<string, unknown>();
  const paths = new Map<string, string>();
  const nodeLimit = Number.isFinite(maxNodes) ? Math.min(2000, Math.max(1, Math.floor(maxNodes))) : 1000;
  const depthLimit = Number.isFinite(maxDepth) ? Math.min(50, Math.max(0, Math.floor(maxDepth))) : 12;
  let remaining = nodeLimit;
  let limited = false;
  const ancestors = new Set<object>();
  const build = (entry: unknown, path: string, key: string, depth: number): TreeNode => {
    const id = `v:${path}`;
    values.set(id, entry);
    paths.set(id, path);
    if (--remaining < 0 || depth > depthLimit) {
      limited = true;
      return { id, label: `${key}: [Limit]` };
    }
    let fields: readonly [string, PropertyDescriptor][] | null = null;
    try {
      fields = entries(entry);
    } catch {
      return { id, label: `${key}: [Unsupported object]` };
    }
    if (!fields) return { id, label: `${key}: ${scalar(entry)}` };
    if (ancestors.has(entry as object)) return { id, label: `${key}: [Circular]` };
    const summary = Array.isArray(entry) ? `Array(${fields.length})` : `Object(${fields.length})`;
    if (!fields.length) return { id, label: `${key}: ${summary}` };
    if (!expanded.includes(id))
      return { id, label: `${key}: ${summary}`, children: [{ id: `p:${path}`, label: "" }] };
    ancestors.add(entry as object);
    const children: TreeNode[] = [];
    for (const [child, descriptor] of fields) {
      if (remaining <= 0) {
        limited = true;
        break;
      }
      const next = `${path}/${child.replace(/~/g, "~0").replace(/\//g, "~1")}`;
      children.push(
        "value" in descriptor
          ? build(descriptor.value, next, child, depth + 1)
          : { id: `v:${next}`, label: `${child}: [Accessor not evaluated]` },
      );
    }
    ancestors.delete(entry as object);
    return { id, label: `${key}: ${summary}`, children };
  };
  const root = build(value, "", "$", 0);
  const current = values.has(selected) ? selected : "v:";
  const selectedValue = values.get(current);
  const factory = useCallback(
    () => copyJson(selectedValue, depthLimit, nodeLimit),
    [selectedValue, depthLimit, nodeLimit],
  );
  return (
    <div {...rest} ref={ref} className={cx("rk-json-view", className)}>
      <div className="rk-workspace-actions">
        <CopyButton value={factory} copiedLabel={copiedLabel} errorLabel={copyErrorLabel}>
          {copyValueLabel}
        </CopyButton>
        <CopyButton value={paths.get(current) ?? ""} copiedLabel={copiedLabel}>
          {copyPathLabel}
        </CopyButton>
      </div>
      <Tree
        label={label}
        renderLabel={(node) => <Highlight text={node.label} query={query} />}
        items={[root]}
        expandedIds={expanded}
        onExpandedIdsChange={setExpanded}
        selectedId={current}
        onSelectionChange={setSelected}
      />
      {limited ? <span role="status">{limitLabel}</span> : null}
    </div>
  );
}
