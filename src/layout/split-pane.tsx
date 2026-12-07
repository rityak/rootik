import {
  type HTMLAttributes,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type Ref,
  useCallback,
  useRef,
  useState,
} from "react";
import { cx, type RkStyle } from "../lib/cx";

export interface PaneProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
}

export function Pane({ ref, className, ...rest }: PaneProps) {
  return <div ref={ref} className={cx("rk-pane", className)} {...rest} />;
}

export interface SplitPaneProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly direction?: "horizontal" | "vertical";
  /** First (master / leading) pane content */
  readonly primary: ReactNode;
  /** Second (detail / main) pane content */
  readonly secondary: ReactNode;
  /** Controlled size of primary pane in px */
  readonly size?: number;
  /** Initial uncontrolled size of primary pane in px (default: 296) */
  readonly defaultSize?: number;
  readonly minSize?: number;
  readonly maxSize?: number;
  readonly resizable?: boolean;
  /** Accessible label for the interactive resize handle (default: "Resize panels") */
  readonly handleLabel?: string;
  /** Stacks horizontal panes vertically when AppShell width <= 680px */
  readonly stackOnCompact?: boolean;
  readonly onSizeChange?: (nextSize: number) => void;
}

export function SplitPane({
  ref,
  direction = "horizontal",
  primary,
  secondary,
  size,
  defaultSize = 296,
  minSize = 200,
  maxSize = 520,
  resizable = false,
  handleLabel = "Resize panels",
  stackOnCompact = true,
  onSizeChange,
  className,
  ...rest
}: SplitPaneProps) {
  const [internalSize, setInternalSize] = useState(() =>
    Math.min(maxSize, Math.max(minSize, Math.round(defaultSize))),
  );
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ pointer: number; startSize: number } | null>(null);

  const currentSize = Math.min(maxSize, Math.max(minSize, Math.round(size ?? internalSize)));

  const commitSize = useCallback(
    (next: number) => {
      const clamped = Math.min(maxSize, Math.max(minSize, Math.round(next)));
      if (size === undefined) {
        setInternalSize(clamped);
      }
      onSizeChange?.(clamped);
    },
    [maxSize, minSize, onSizeChange, size],
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLHRElement>) => {
    if (!resizable) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = {
      pointer: direction === "horizontal" ? event.clientX : event.clientY,
      startSize: currentSize,
    };
    setDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLHRElement>) => {
    if (!dragStartRef.current) {
      return;
    }
    const pos = direction === "horizontal" ? event.clientX : event.clientY;
    const delta = pos - dragStartRef.current.pointer;
    commitSize(dragStartRef.current.startSize + delta);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLHRElement>) => {
    if (!dragStartRef.current) {
      return;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragStartRef.current = null;
    setDragging(false);
  };

  const primaryStyle: RkStyle = {
    "--rk-split-size": `${currentSize}px`,
  };

  return (
    <div
      ref={ref}
      className={cx("rk-split-pane", className)}
      data-rk-dir={direction}
      data-rk-stack-compact={stackOnCompact ? "true" : undefined}
      {...rest}
    >
      <div className="rk-pane" data-rk-role="primary" style={primaryStyle}>
        {primary}
      </div>
      <hr
        aria-label={resizable ? handleLabel : undefined}
        aria-orientation={direction === "horizontal" ? "vertical" : "horizontal"}
        aria-valuenow={resizable ? currentSize : undefined}
        aria-valuemin={resizable ? minSize : undefined}
        aria-valuemax={resizable ? maxSize : undefined}
        tabIndex={resizable ? 0 : undefined}
        className="rk-split-handle"
        data-rk-resizable={resizable ? "true" : undefined}
        data-rk-dragging={dragging ? "true" : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(event) => {
          if (!resizable) {
            return;
          }
          const step = event.shiftKey ? 32 : 12;
          if (
            (direction === "horizontal" && event.key === "ArrowLeft") ||
            (direction === "vertical" && event.key === "ArrowUp")
          ) {
            event.preventDefault();
            commitSize(currentSize - step);
          } else if (
            (direction === "horizontal" && event.key === "ArrowRight") ||
            (direction === "vertical" && event.key === "ArrowDown")
          ) {
            event.preventDefault();
            commitSize(currentSize + step);
          }
        }}
      />
      <div className="rk-pane" data-rk-role="secondary">
        {secondary}
      </div>
    </div>
  );
}
