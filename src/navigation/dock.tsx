import { type HTMLAttributes, type Ref, useLayoutEffect, useRef } from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Toolbar, type ToolbarProps } from "./toolbar";

export interface DockProps extends ToolbarProps {
  /** Slide a shared background under the direct child with aria-current="page". Use transparent controls. */
  readonly glide?: boolean;
}

export function Dock({ className, glide, ref, ...rest }: DockProps) {
  const root = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs(ref, root);
  useLayoutEffect(() => {
    const dock = root.current;
    if (!glide || !dock) return;
    const measure = () => {
      const current = dock.querySelector<HTMLElement>(':scope > [aria-current="page"]');
      if (!current?.offsetWidth || !current.offsetHeight) {
        dock.removeAttribute("data-rk-current");
        return;
      }
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = current;
      const geometry = { x: offsetLeft, y: offsetTop, width: offsetWidth, height: offsetHeight };
      // The style observer also sees our own writes. Only publish changed measurements.
      for (const [key, value] of Object.entries(geometry)) {
        const name = `--rk-dock-${key}`;
        if (dock.style.getPropertyValue(name) !== `${value}px`) dock.style.setProperty(name, `${value}px`);
      }
      dock.dataset.rkCurrent = "true";
    };
    const resize = new ResizeObserver(measure);
    const observe = () => {
      resize.disconnect();
      resize.observe(dock);
      for (const child of dock.children) resize.observe(child);
      measure();
    };
    const changes = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList" && record.target === dock)) observe();
      else measure();
    });
    changes.observe(dock, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-current", "aria-orientation", "dir", "hidden", "class", "style"],
    });
    observe();
    return () => {
      changes.disconnect();
      resize.disconnect();
      dock.removeAttribute("data-rk-current");
      for (const key of ["x", "y", "width", "height"]) dock.style.removeProperty(`--rk-dock-${key}`);
    };
  }, [glide]);
  return <Toolbar {...rest} ref={merged} className={cx("rk-dock", glide && "rk-dock-glide", className)} />;
}
export interface DockSeparatorProps extends HTMLAttributes<HTMLHRElement> {
  readonly ref?: Ref<HTMLHRElement>;
  readonly orientation?: "horizontal" | "vertical";
}
export function DockSeparator({ ref, orientation = "vertical", className, ...rest }: DockSeparatorProps) {
  return (
    <hr {...rest} ref={ref} aria-orientation={orientation} className={cx("rk-dock-separator", className)} />
  );
}
