export interface CollectionNode {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
  readonly children?: readonly CollectionNode[];
}
export interface CollectionRow<T> {
  readonly node: T;
  readonly parent: string | null;
  readonly depth: number;
  readonly position: number;
  readonly size: number;
  readonly disabled: boolean;
  readonly visible: boolean;
}
/** Iterative bounded traversal: validates hidden branches too, without following cycles forever. */
export function treeRows<T extends CollectionNode>(
  items: readonly T[],
  expanded: ReadonlySet<string>,
  maxNodes = 5000,
) {
  if (items.length > maxNodes) return null;
  const rows: CollectionRow<T>[] = [];
  const ids = new Set<string>();
  const pending = items
    .map((node, index) => ({
      node,
      parent: null as string | null,
      depth: 1,
      position: index + 1,
      size: items.length,
      disabled: !!node.disabled,
      visible: true,
    }))
    .reverse();
  while (pending.length) {
    const row = pending.pop();
    if (!row) break;
    if (ids.has(row.node.id) || ids.size >= maxNodes || row.depth > 100) return null;
    ids.add(row.node.id);
    rows.push(row);
    const children = row.node.children ?? [];
    if (children.length + pending.length + ids.size > maxNodes) return null;
    for (let index = children.length - 1; index >= 0; index--) {
      const child = children[index] as T | undefined;
      if (child)
        pending.push({
          node: child,
          parent: row.node.id,
          depth: row.depth + 1,
          position: index + 1,
          size: children.length,
          disabled: row.disabled || !!child.disabled,
          visible: row.visible && expanded.has(row.node.id),
        });
    }
  }
  return rows;
}
