import { useEffect, useState } from "react";
import { useRootikTheme } from "../theme/rootik-provider";
/** Deterministic first geometry; bind observers to the actual mounted plot. */
export function useChartDimensions(height: number) {
  const { fontSize } = useRootikTheme();
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 560, height, fontSize: 11 });
  useEffect(() => {
    if (!node) return;
    const win = node.ownerDocument.defaultView;
    if (!win) return;
    const measure = () => {
      const rect = node.getBoundingClientRect(),
        axis = node.querySelector(".rk-area-chart-axis,.rk-chart-axis");
      const next = {
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height)),
        fontSize: Number.parseFloat(win.getComputedStyle(axis ?? node).fontSize || fontSize) || 11,
      };
      setSize((previous) =>
        previous.width === next.width &&
        previous.height === next.height &&
        previous.fontSize === next.fontSize
          ? previous
          : next,
      );
    };
    const resize = new ResizeObserver(measure);
    resize.observe(node);
    win.addEventListener("resize", measure);
    node.ownerDocument.fonts.addEventListener("loadingdone", measure);
    measure();
    return () => {
      resize.disconnect();
      win.removeEventListener("resize", measure);
      node.ownerDocument.fonts.removeEventListener("loadingdone", measure);
    };
  }, [node, fontSize]);
  return { ...size, node, ref: setNode };
}
