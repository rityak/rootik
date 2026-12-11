import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "../controls/button";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { isElementInert } from "../lib/inert";
import { useMergedRefs } from "../lib/merge-refs";
import { PortalScope } from "../overlays/portal";
import { SplitPane, type SplitPaneProps } from "./split-pane";

type View = "master" | "detail";
export interface MasterDetailProps
  extends Omit<SplitPaneProps, "primary" | "secondary" | "direction" | "stackOnCompact" | "children"> {
  readonly master: ReactNode;
  readonly detail: ReactNode;
  readonly detailOpen?: boolean;
  readonly defaultDetailOpen?: boolean;
  readonly onDetailOpenChange?: (open: boolean) => void;
  readonly compactAt?: number;
  readonly masterLabel?: string;
  readonly detailLabel?: string;
  readonly backLabel?: string;
}
export function MasterDetail({
  ref,
  master,
  detail,
  detailOpen,
  defaultDetailOpen = false,
  onDetailOpenChange,
  compactAt = 680,
  masterLabel = "Items",
  detailLabel = "Details",
  backLabel = "Back to list",
  className,
  onFocusCapture,
  onBlurCapture,
  ...rest
}: MasterDetailProps) {
  const state = useControllableState(detailOpen, defaultDetailOpen, onDetailOpenChange);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const merged = useMergedRefs(ref, setNode);
  const [compact, setCompact] = useState(false);
  const [pin, setPin] = useState<View | null>(null);
  const masterRef = useRef<HTMLElement>(null),
    detailRef = useRef<HTMLElement>(null);
  const saved = useRef<Partial<Record<View, HTMLElement>>>({});
  const inside = useRef(false);
  const previous = useRef<{ compact: boolean; view: View } | null>(null);
  const view = pin ?? (state.current ? "detail" : "master");
  const threshold = Number.isFinite(compactAt) ? Math.max(0, compactAt) : 680;
  useEffect(() => {
    if (!node) return;
    const win = node.ownerDocument.defaultView;
    if (!win) return;
    let frame = 0;
    const measure = () => {
      setCompact(node.getBoundingClientRect().width <= threshold);
      const active = node.ownerDocument.activeElement;
      const owns = (part: HTMLElement | null) => !!part?.querySelector("dialog:modal,dialog.rk-modal");
      const masterModal = owns(masterRef.current),
        detailModal = owns(detailRef.current);
      setPin(
        masterModal && masterRef.current?.contains(active)
          ? "master"
          : detailModal
            ? "detail"
            : masterModal
              ? "master"
              : null,
      );
    };
    const schedule = () => {
      win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(measure);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(node);
    const mutations = new MutationObserver(schedule);
    mutations.observe(node, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] });
    measure();
    return () => {
      resize.disconnect();
      mutations.disconnect();
      win.cancelAnimationFrame(frame);
    };
  }, [node, threshold]);
  useEffect(() => {
    const before = previous.current;
    previous.current = { compact, view };
    if (!node || !compact || (before?.compact && before.view === view)) return;
    const target = view === "master" ? masterRef.current : detailRef.current;
    const hidden = view === "master" ? detailRef.current : masterRef.current;
    const active = node.ownerDocument.activeElement;
    if (!target || !(hidden?.contains(active) || (inside.current && active === node.ownerDocument.body)))
      return;
    const modal = [...target.querySelectorAll<HTMLDialogElement>("dialog:modal")].at(-1);
    if (modal && !modal.contains(active)) {
      // A dialog can mount in the same commit that hides its owner pane. Restore its
      // native initial focus once the modal pin makes that pane visible again.
      const candidates = [
        ...modal.querySelectorAll<HTMLElement>("[autofocus],button,input,select,textarea,a[href],[tabindex]"),
      ];
      const available = candidates.filter(
        (item) => !item.matches(":disabled") && !isElementInert(item) && item.getClientRects().length,
      );
      (available.find((item) => item.hasAttribute("autofocus")) ?? available[0] ?? modal).focus({
        preventScroll: true,
      });
      return;
    }
    const last = saved.current[view];
    const usable =
      last?.isConnected &&
      target.contains(last) &&
      !last.matches(":disabled") &&
      !last.closest("[hidden]") &&
      !isElementInert(last);
    (usable ? last : target)?.focus({ preventScroll: true });
  }, [node, compact, view]);
  return (
    <SplitPane
      {...rest}
      ref={merged}
      direction="horizontal"
      stackOnCompact={false}
      className={cx("rk-master-detail", className)}
      data-rk-compact={compact || undefined}
      data-rk-view={view}
      onFocusCapture={(event) => {
        onFocusCapture?.(event);
        inside.current = true;
        const target = event.target;
        if (target instanceof HTMLElement) {
          if (masterRef.current?.contains(target)) saved.current.master = target;
          if (detailRef.current?.contains(target)) saved.current.detail = target;
        }
      }}
      onBlurCapture={(event) => {
        onBlurCapture?.(event);
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) inside.current = false;
      }}
      primary={
        <section
          ref={masterRef}
          className="rk-master-view"
          aria-label={masterLabel}
          tabIndex={-1}
          hidden={compact && view !== "master"}
          inert={(compact && view !== "master") || undefined}
        >
          <PortalScope>{master}</PortalScope>
        </section>
      }
      secondary={
        <section
          ref={detailRef}
          className="rk-master-view"
          aria-label={detailLabel}
          tabIndex={-1}
          hidden={compact && view !== "detail"}
          inert={(compact && view !== "detail") || undefined}
        >
          <Button className="rk-master-back" onClick={() => state.set(false)}>
            {backLabel}
          </Button>
          <PortalScope>{detail}</PortalScope>
        </section>
      }
    />
  );
}
