import { type RefObject, useCallback, useEffect, useLayoutEffect, useState } from "react";

export type FloatingSide = "top" | "bottom" | "left" | "right";
export type FloatingAlign = "start" | "center" | "end";

export interface FloatingPosition {
  readonly top: number;
  readonly left: number;
  readonly side: FloatingSide;
  readonly ready: boolean;
}

export interface UseFloatingOptions {
  readonly open: boolean;
  readonly anchorRef: RefObject<HTMLElement | null>;
  /** Live floating element node (from a callback ref / state) so positioning re-binds on Portal mount */
  readonly floatingElement: HTMLElement | null;
  readonly side?: FloatingSide;
  readonly align?: FloatingAlign;
  readonly offset?: number;
  readonly padding?: number;
  readonly getAnchorRect?: () => DOMRect;
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function clamp(value: number, min: number, max: number): number {
  if (max < min) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

function computePosition(
  anchor: DOMRect,
  floating: DOMRect,
  side: FloatingSide,
  align: FloatingAlign,
  offset: number,
  padding: number,
): FloatingPosition {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let resolvedSide = side;
  if (side === "bottom" && anchor.bottom + offset + floating.height > vh - padding) {
    if (anchor.top - offset - floating.height >= padding) {
      resolvedSide = "top";
    }
  } else if (side === "top" && anchor.top - offset - floating.height < padding) {
    if (anchor.bottom + offset + floating.height <= vh - padding) {
      resolvedSide = "bottom";
    }
  } else if (side === "right" && anchor.right + offset + floating.width > vw - padding) {
    if (anchor.left - offset - floating.width >= padding) {
      resolvedSide = "left";
    }
  } else if (side === "left" && anchor.left - offset - floating.width < padding) {
    if (anchor.right + offset + floating.width <= vw - padding) {
      resolvedSide = "right";
    }
  }

  let top = 0;
  let left = 0;

  if (resolvedSide === "bottom" || resolvedSide === "top") {
    top = resolvedSide === "bottom" ? anchor.bottom + offset : anchor.top - floating.height - offset;
    if (align === "start") {
      left = anchor.left;
    } else if (align === "end") {
      left = anchor.right - floating.width;
    } else {
      left = anchor.left + (anchor.width - floating.width) / 2;
    }
  } else {
    left = resolvedSide === "right" ? anchor.right + offset : anchor.left - floating.width - offset;
    if (align === "start") {
      top = anchor.top;
    } else if (align === "end") {
      top = anchor.bottom - floating.height;
    } else {
      top = anchor.top + (anchor.height - floating.height) / 2;
    }
  }

  return {
    top: Math.round(clamp(top, padding, vh - floating.height - padding)),
    left: Math.round(clamp(left, padding, vw - floating.width - padding)),
    side: resolvedSide,
    ready: true,
  };
}

/** Zero-dep floating viewport positioner with flip, clamping, and scroll/resize tracking. */
export function useFloating({
  open,
  anchorRef,
  floatingElement,
  side = "bottom",
  align = "start",
  offset = 6,
  padding = 8,
  getAnchorRect,
}: UseFloatingOptions): FloatingPosition {
  const [pos, setPos] = useState<FloatingPosition>({
    top: 0,
    left: 0,
    side,
    ready: false,
  });

  const update = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor || !floatingElement) {
      return;
    }
    const next = computePosition(
      getAnchorRect?.() ?? anchor.getBoundingClientRect(),
      floatingElement.getBoundingClientRect(),
      side,
      align,
      offset,
      padding,
    );
    setPos((prev) =>
      prev.ready === next.ready && prev.top === next.top && prev.left === next.left && prev.side === next.side
        ? prev
        : next,
    );
  }, [anchorRef, floatingElement, side, align, offset, padding, getAnchorRect]);

  useIsomorphicLayoutEffect(() => {
    if (!open || !floatingElement) {
      setPos((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(update);
      if (anchorRef.current) {
        ro.observe(anchorRef.current);
      }
      ro.observe(floatingElement);
    }

    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      ro?.disconnect();
    };
  }, [open, floatingElement, update, anchorRef]);

  return pos;
}
