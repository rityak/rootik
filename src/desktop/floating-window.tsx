import {
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { isElementInert } from "../lib/inert";
import { useMergedRefs } from "../lib/merge-refs";
import { Portal, PortalScope } from "../overlays/portal";
import { type WindowRect, windowRect } from "./window-model";

export type { WindowRect } from "./window-model";
export interface FloatingWindowProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly title: ReactNode;
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly rect?: WindowRect;
  readonly defaultRect?: WindowRect;
  readonly onRectChange?: (rect: WindowRect) => void;
  readonly minWidth?: number;
  readonly minHeight?: number;
  readonly resizable?: boolean;
  readonly zIndex?: number;
  readonly onActivate?: () => void;
  readonly autoFocus?: boolean;
  readonly closeLabel?: string;
  readonly moveLabel?: string;
  readonly resizeLabel?: string;
}
const initialRect = { x: 32, y: 80, width: 360, height: 260 };
export function FloatingWindow({
  ref,
  title,
  open,
  defaultOpen = false,
  onOpenChange,
  rect,
  defaultRect = initialRect,
  onRectChange,
  minWidth = 200,
  minHeight = 120,
  resizable = true,
  zIndex = 40,
  onActivate,
  autoFocus = false,
  closeLabel = "Close window",
  moveLabel = "Move window; use arrow keys",
  resizeLabel = "Resize window; use arrow keys",
  className,
  style,
  children,
  onFocusCapture,
  onPointerDownCapture,
  ...rest
}: FloatingWindowProps) {
  const visibility = useControllableState(open, defaultOpen, onOpenChange),
    geometry = useControllableState(rect, defaultRect, onRectChange);
  const [viewport, setViewport] = useState({ width: 1024, height: 768 }),
    [node, setNode] = useState<HTMLDivElement | null>(null),
    [draft, setDraft] = useState<WindowRect | null>(null);
  const mergedRef = useMergedRefs(setNode, ref),
    titleId = useId();
  const drag = useRef<{
    pointer: number;
    element: HTMLButtonElement;
    startX: number;
    startY: number;
    rect: WindowRect;
    mode: "move" | "resize";
    accepted: WindowRect;
  } | null>(null);
  const shown = windowRect(draft ?? geometry.current, viewport, minWidth, minHeight);
  const cancel = useCallback(() => {
    const current = drag.current;
    drag.current = null;
    if (current?.element.hasPointerCapture(current.pointer))
      current.element.releasePointerCapture(current.pointer);
    setDraft(null);
  }, []);
  useEffect(() => {
    if (!visibility.current) return;
    const update = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    update();
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      const current = drag.current;
      drag.current = null;
      if (current?.element.hasPointerCapture(current.pointer))
        current.element.releasePointerCapture(current.pointer);
    };
  }, [visibility.current]);
  useEffect(() => {
    const previous = drag.current?.accepted;
    if (
      !visibility.current ||
      (previous &&
        (previous.x !== geometry.current.x ||
          previous.y !== geometry.current.y ||
          previous.width !== geometry.current.width ||
          previous.height !== geometry.current.height))
    )
      cancel();
  }, [visibility.current, geometry.current, cancel]);
  useEffect(() => {
    if (!node || !visibility.current || !autoFocus) return;
    const previous = node.ownerDocument.activeElement;
    node.focus({ preventScroll: true });
    return () => {
      const active = node.ownerDocument.activeElement;
      if (
        (node.contains(active) || active === node.ownerDocument.body) &&
        previous instanceof HTMLElement &&
        previous.isConnected &&
        !isElementInert(previous)
      )
        previous.focus({ preventScroll: true });
    };
  }, [node, visibility.current, autoFocus]);
  const start = (event: PointerEvent<HTMLButtonElement>, mode: "move" | "resize") => {
    if (event.button !== 0 || drag.current) return;
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointer: event.pointerId,
      element: event.currentTarget,
      startX: event.clientX,
      startY: event.clientY,
      rect: shown,
      mode,
      accepted: geometry.current,
    };
    setDraft(shown);
  };
  const handleProps = (mode: "move" | "resize") => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => start(event, mode),
    onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
      const current = drag.current;
      if (!current || current.pointer !== event.pointerId) return;
      const dx = event.clientX - current.startX,
        dy = event.clientY - current.startY;
      setDraft(
        windowRect(
          current.mode === "move"
            ? { ...current.rect, x: current.rect.x + dx, y: current.rect.y + dy }
            : { ...current.rect, width: current.rect.width + dx, height: current.rect.height + dy },
          viewport,
          minWidth,
          minHeight,
        ),
      );
    },
    onPointerUp: (event: PointerEvent<HTMLButtonElement>) => {
      if (!drag.current || drag.current.pointer !== event.pointerId) return;
      const next = shown;
      cancel();
      commit(next);
    },
    onPointerCancel: cancel,
    onLostPointerCapture: () => {
      if (drag.current) cancel();
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "Escape" && drag.current) {
        event.preventDefault();
        cancel();
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
      const step = event.shiftKey ? 1 : 10;
      const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0,
        dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
      if (!dx && !dy) return;
      event.preventDefault();
      commit(
        windowRect(
          mode === "move"
            ? { ...shown, x: shown.x + dx, y: shown.y + dy }
            : { ...shown, width: shown.width + dx, height: shown.height + dy },
          viewport,
          minWidth,
          minHeight,
        ),
      );
    },
  });
  const commit = (next: WindowRect) => {
    const accepted = windowRect(geometry.current, viewport, minWidth, minHeight);
    if (
      accepted.x !== next.x ||
      accepted.y !== next.y ||
      accepted.width !== next.width ||
      accepted.height !== next.height
    )
      geometry.set(next);
  };
  if (!visibility.current) return null;
  return (
    <Portal>
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        tabIndex={-1}
        {...rest}
        ref={mergedRef}
        className={cx("rk-floating-window", className)}
        style={
          {
            ...style,
            "--rk-window-x": `${shown.x}px`,
            "--rk-window-y": `${shown.y}px`,
            "--rk-window-width": `${shown.width}px`,
            "--rk-window-height": `${shown.height}px`,
            "--rk-window-z": Number.isFinite(zIndex) ? zIndex : 40,
          } as CSSProperties
        }
        onFocusCapture={(event) => {
          onFocusCapture?.(event);
          onActivate?.();
        }}
        onPointerDownCapture={(event) => {
          onPointerDownCapture?.(event);
          onActivate?.();
        }}
      >
        <PortalScope>
          <div className="rk-window-header">
            <button type="button" className="rk-window-move" aria-label={moveLabel} {...handleProps("move")}>
              <span id={titleId}>{title}</span>
            </button>
            <button
              type="button"
              className="rk-window-close"
              aria-label={closeLabel}
              onClick={() => {
                cancel();
                visibility.set(false);
              }}
            >
              ×
            </button>
          </div>
          <div className="rk-window-body">{children}</div>
          {resizable && (
            <button
              type="button"
              className="rk-window-resize"
              aria-label={resizeLabel}
              {...handleProps("resize")}
            >
              ↘
            </button>
          )}
        </PortalScope>
      </div>
    </Portal>
  );
}
