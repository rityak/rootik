export interface WindowRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
const finite = (value: number, fallback: number) => (Number.isFinite(value) ? value : fallback);
export function windowRect(
  rect: WindowRect,
  viewport: { width: number; height: number },
  minWidth = 200,
  minHeight = 120,
): WindowRect {
  const vw = Math.max(1, finite(viewport.width, 1024)),
    vh = Math.max(1, finite(viewport.height, 768));
  const width = Math.min(
    vw,
    Math.max(Math.min(vw, Math.max(1, finite(minWidth, 200))), finite(rect.width, 360)),
  );
  const height = Math.min(
    vh,
    Math.max(Math.min(vh, Math.max(1, finite(minHeight, 120))), finite(rect.height, 260)),
  );
  return {
    x: Math.max(0, Math.min(vw - width, finite(rect.x, 0))),
    y: Math.max(0, Math.min(vh - height, finite(rect.y, 0))),
    width,
    height,
  };
}
