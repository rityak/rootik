import { compositionSample } from "./composition-model";
import type { TelemetryTone } from "./sparkline";

export interface TreemapNode {
  readonly id: string;
  readonly label: string;
  readonly value?: number | null;
  /** Cohort tone on top-level nodes; descendant tones are ignored. */
  readonly tone?: TelemetryTone;
  readonly children?: readonly TreemapNode[];
}
export interface TreemapRow {
  readonly node: TreemapNode;
  readonly root: number;
  readonly depth: number;
  readonly path: readonly string[];
  readonly children: number[];
  readonly branch: boolean;
  readonly sample: number | undefined;
  hasValue: boolean;
  weight: number;
}
export interface TreemapRect {
  readonly row: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Validate every branch before layout, with bounded iterative traversal and depth. */
export function treemapModel(nodes: readonly TreemapNode[], maxNodes: number) {
  const rows: TreemapRow[] = [],
    roots: number[] = [],
    ids = new Set<string>(),
    objects = new Set<TreemapNode>();
  const limit = Number.isFinite(maxNodes) ? Math.min(10000, Math.max(1, Math.floor(maxNodes))) : 1000;
  if (nodes.length > limit) return null;
  const pending = nodes
    .map((node) => ({ node, parent: -1, root: -1, depth: 1, path: [] as readonly string[] }))
    .reverse();
  let maximum = 0;
  while (pending.length) {
    const item = pending.pop();
    if (!item) break;
    if (rows.length >= limit || item.depth > 100 || ids.has(item.node.id) || objects.has(item.node))
      return null;
    ids.add(item.node.id);
    objects.add(item.node);
    const children = item.node.children ?? [],
      position = rows.length,
      root = item.root < 0 ? position : item.root,
      branch = item.node.children !== undefined,
      sample = branch ? undefined : compositionSample(item.node.value),
      path = [...item.path, item.node.label];
    rows.push({
      node: item.node,
      root,
      depth: item.depth,
      path,
      children: [],
      branch,
      sample,
      hasValue: sample !== undefined,
      weight: 0,
    });
    if (item.parent < 0) roots.push(position);
    else rows[item.parent]?.children.push(position);
    if (sample !== undefined) maximum = Math.max(maximum, sample);
    if (rows.length + pending.length + children.length > limit) return null;
    for (let index = children.length - 1; index >= 0; index -= 1) {
      const node = children[index];
      if (node) pending.push({ node, parent: position, root, depth: item.depth + 1, path });
    }
  }
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    const row = rows[index];
    if (!row) continue;
    if (row.branch) row.hasValue = row.children.some((child) => rows[child]?.hasValue);
    row.weight = row.branch
      ? row.children.reduce((sum, child) => sum + (rows[child]?.weight ?? 0), 0)
      : maximum > 0
        ? (row.sample ?? 0) / maximum
        : 0;
  }
  return { rows, roots, maximum };
}

/** Input-order recursive slice/dice, executed iteratively to avoid stack growth. */
export function treemapLayout(rows: readonly TreemapRow[], roots: readonly number[]) {
  const result: TreemapRect[] = [];
  const pending: {
    children: readonly number[];
    depth: number;
    x: number;
    y: number;
    width: number;
    height: number;
  }[] = [{ children: roots, depth: 0, x: 0, y: 0, width: 100, height: 100 }];
  while (pending.length) {
    const frame = pending.pop();
    if (!frame) break;
    const children = frame.children.filter((index) => (rows[index]?.weight ?? 0) > 0),
      total = children.reduce((sum, index) => sum + (rows[index]?.weight ?? 0), 0);
    let cursor = 0;
    const next: (typeof pending)[number][] = [];
    children.forEach((index, position) => {
      const row = rows[index];
      if (!row) return;
      const end = position === children.length - 1 ? 1 : Math.min(1, cursor + row.weight / total),
        horizontal = frame.depth % 2 === 0,
        rect = {
          row: index,
          x: horizontal ? frame.x + frame.width * cursor : frame.x,
          y: horizontal ? frame.y : frame.y + frame.height * cursor,
          width: horizontal ? frame.width * (end - cursor) : frame.width,
          height: horizontal ? frame.height : frame.height * (end - cursor),
        };
      cursor = end;
      if (!(rect.width > 0 && rect.height > 0)) return;
      if (row.children.length) next.push({ ...rect, depth: frame.depth + 1, children: row.children });
      else result.push(rect);
    });
    for (let index = next.length - 1; index >= 0; index -= 1) {
      const child = next[index];
      if (child) pending.push(child);
    }
  }
  return result.sort((a, b) => a.row - b.row);
}

export function treemapWeightText(weight: number, maximum: number, format: (value: number) => string) {
  const raw = weight * maximum;
  if (Number.isFinite(raw)) return format(raw);
  const scaleExponent = Math.floor(Math.log10(maximum)),
    exponent = Math.floor(Math.log10(weight) + Math.log10(maximum)),
    coefficient = weight * (maximum / 10 ** scaleExponent) * 10 ** (scaleExponent - exponent);
  return `${Number(coefficient.toPrecision(6))}e+${exponent}`;
}
