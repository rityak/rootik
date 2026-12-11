import { type HTMLAttributes, type ReactNode, type Ref, useEffect, useId, useRef, useState } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { type FloatingSide, useFloating } from "../lib/floating";
import { isElementInert } from "../lib/inert";
import { useMergedRefs } from "../lib/merge-refs";
import { useDismissableLayer } from "./dismissable-layer";
import { Portal, PortalScope } from "./portal";
export interface TourStep {
  readonly id: string;
  readonly title: string;
  readonly content: ReactNode;
  readonly target: () => HTMLElement | null;
  readonly side?: FloatingSide;
}
export interface TourProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "defaultValue"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly steps: readonly TourStep[];
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly value?: string | null;
  readonly defaultValue?: string | null;
  readonly onValueChange?: (id: string | null) => void;
  readonly onFinish?: () => void;
  readonly onSkip?: () => void;
  readonly previousLabel?: string;
  readonly nextLabel?: string;
  readonly finishLabel?: string;
  readonly skipLabel?: string;
  readonly missingTargetLabel?: string;
  readonly invalidStepsLabel?: string;
}
interface TargetBounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
export function Tour({
  ref,
  steps,
  open,
  defaultOpen = false,
  onOpenChange,
  value,
  defaultValue = null,
  onValueChange,
  onFinish,
  onSkip,
  previousLabel = "Previous",
  nextLabel = "Next",
  finishLabel = "Finish",
  skipLabel = "Skip tour",
  missingTargetLabel = "This target is currently unavailable",
  invalidStepsLabel = "Tour requires 1–100 unique steps",
  className,
  style,
  ...rest
}: TourProps) {
  const visibility = useControllableState(open, defaultOpen, onOpenChange),
    selection = useControllableState(value, defaultValue, onValueChange);
  const valid = steps.length > 0 && steps.length <= 100 && uniqueIds(steps.map((step) => step.id));
  const current = valid ? (steps.find((step) => step.id === selection.current) ?? steps[0]) : undefined;
  const index = current ? steps.indexOf(current) : -1;
  const [node, setNode] = useState<HTMLDivElement | null>(null),
    [bounds, setBounds] = useState<TargetBounds | null>(null);
  const anchor = useRef<HTMLElement | null>(null),
    mergedRef = useMergedRefs(setNode, ref),
    titleId = useId(),
    descriptionId = useId(),
    restore = useRef(true);
  useEffect(() => {
    if (!visibility.current) return;
    let frame = 0;
    let observed: HTMLElement | null = null;
    let resize: ResizeObserver | null = null;
    const update = () => {
      frame = 0;
      const element = current?.target() ?? null;
      const available =
        element?.isConnected &&
        !isElementInert(element) &&
        element.getClientRects().length > 0 &&
        getComputedStyle(element).visibility !== "hidden";
      anchor.current = available ? element : null;
      if (anchor.current !== observed) {
        if (observed) resize?.unobserve(observed);
        observed = anchor.current;
        if (observed) resize?.observe(observed);
      }
      const rect = anchor.current?.getBoundingClientRect();
      const next = rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null;
      setBounds((previous) =>
        previous?.x === next?.x &&
        previous?.y === next?.y &&
        previous?.width === next?.width &&
        previous?.height === next?.height
          ? previous
          : next,
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    resize = new ResizeObserver(schedule);
    resize.observe(document.documentElement);
    update();
    const observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden", "inert", "style", "class"],
    });
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
    return () => {
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
      cancelAnimationFrame(frame);
      anchor.current = null;
    };
  }, [visibility.current, current]);
  const position = useFloating({
    open: visibility.current && bounds !== null,
    anchorRef: anchor,
    floatingElement: node,
    side: current?.side ?? "bottom",
    align: "start",
    getAnchorRect: bounds ? () => new DOMRect(bounds.x, bounds.y, bounds.width, bounds.height) : undefined,
  });
  useEffect(() => {
    if (!node || !visibility.current) return;
    const previous = node.ownerDocument.activeElement;
    restore.current = true;
    (node.querySelector<HTMLElement>("button:not(:disabled)") ?? node).focus({ preventScroll: true });
    return () => {
      const active = node.ownerDocument.activeElement;
      if (
        restore.current &&
        (node.contains(active) || active === node.ownerDocument.body) &&
        previous instanceof HTMLElement &&
        previous.isConnected &&
        !isElementInert(previous)
      )
        previous.focus({ preventScroll: true });
    };
  }, [node, visibility.current]);
  const stepId = current?.id;
  useEffect(() => {
    if (stepId !== undefined && node && visibility.current && node.contains(node.ownerDocument.activeElement))
      node.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  }, [node, visibility.current, stepId]);
  useDismissableLayer({
    element: node,
    anchorRef: anchor,
    open: visibility.current,
    onEscape: () => visibility.set(false),
    onPointerOutside: () => {
      restore.current = false;
      visibility.set(false);
    },
  });
  if (!visibility.current) return null;
  return (
    <Portal>
      {bounds && current && (
        <div
          className="rk-tour-outline"
          aria-hidden="true"
          style={{ left: bounds.x, top: bounds.y, width: bounds.width, height: bounds.height }}
        />
      )}
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        {...rest}
        ref={mergedRef}
        className={cx("rk-popover rk-tour", className)}
        data-rk-ready={!bounds || position.ready || undefined}
        style={{ top: bounds ? position.top : 12, left: bounds ? position.left : 12, ...style }}
      >
        <PortalScope>
          <h2 id={titleId} tabIndex={-1} className="rk-tour-title">
            {current?.title ?? invalidStepsLabel}
          </h2>
          <div id={descriptionId}>
            {current?.content ?? invalidStepsLabel}
            {current && !bounds && <p role="status">{missingTargetLabel}</p>}
          </div>
          <div className="rk-tour-actions">
            <button
              type="button"
              disabled={index <= 0}
              onClick={() => selection.set(steps[index - 1]?.id ?? null)}
            >
              {previousLabel}
            </button>
            <span>{valid ? `${index + 1} / ${steps.length}` : "0 / 0"}</span>
            <button
              type="button"
              disabled={!valid}
              onClick={() => {
                const next = steps[index + 1];
                if (next) selection.set(next.id);
                else {
                  visibility.set(false);
                  onFinish?.();
                }
              }}
            >
              {index === steps.length - 1 ? finishLabel : nextLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                visibility.set(false);
                onSkip?.();
              }}
            >
              {skipLabel}
            </button>
          </div>
        </PortalScope>
      </div>
    </Portal>
  );
}
