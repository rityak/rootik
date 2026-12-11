import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "../controls/button";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { PortalScope } from "../overlays/portal";

export interface SpoilerProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /** A nonnegative CSS height (numbers are pixels). Defaults to 8em. */
  readonly maxHeight?: number | string;
  readonly expanded?: boolean;
  readonly defaultExpanded?: boolean;
  readonly onExpandedChange?: (expanded: boolean) => void;
  readonly showLabel?: ReactNode;
  readonly hideLabel?: ReactNode;
}
/** Visual clamp; full text remains accessible, and focused content is always revealed. */
export function Spoiler({
  ref,
  maxHeight = "8em",
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  showLabel = "Show more",
  hideLabel = "Show less",
  children,
  className,
  style,
  ...rest
}: SpoilerProps) {
  const state = useControllableState(expanded, defaultExpanded, onExpandedChange);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [probe, setProbe] = useState<HTMLSpanElement | null>(null);
  const [overflow, setOverflow] = useState<boolean | null>(null);
  const [focused, setFocused] = useState(false);
  const requested = useRef(false);
  const id = useId();
  const open = state.current || focused;
  const limit =
    typeof maxHeight === "number"
      ? `${Number.isFinite(maxHeight) ? Math.max(0, maxHeight) : 0}px`
      : maxHeight;
  useEffect(() => {
    if (!content || !probe) return;
    const win = content.ownerDocument.defaultView;
    if (!win) return;
    let frame = 0;
    const measure = () => {
      setOverflow(
        win.CSS.supports("height", limit) && content.scrollHeight > probe.getBoundingClientRect().height + 1,
      );
      if (!content.contains(content.ownerDocument.activeElement)) {
        setFocused(false);
        requested.current = false;
      }
    };
    const schedule = () => {
      win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(measure);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(content);
    resize.observe(probe);
    const mutation = new MutationObserver(schedule);
    mutation.observe(content, { childList: true, subtree: true, characterData: true });
    content.ownerDocument.fonts.addEventListener("loadingdone", schedule);
    measure();
    return () => {
      resize.disconnect();
      mutation.disconnect();
      win.cancelAnimationFrame(frame);
      content.ownerDocument.fonts.removeEventListener("loadingdone", schedule);
    };
  }, [content, probe, limit]);
  return (
    <div
      {...rest}
      ref={ref}
      className={cx("rk-spoiler", className)}
      style={{ "--rk-spoiler-limit": limit, ...style } as CSSProperties}
      data-rk-expanded={open || undefined}
      data-rk-overflow={overflow ?? undefined}
    >
      <span ref={setProbe} aria-hidden="true" className="rk-spoiler-probe" />
      <div
        id={id}
        className="rk-spoiler-viewport"
        data-rk-clamped={(!open && overflow !== false) || undefined}
        onFocusCapture={() => {
          setFocused(true);
          if (!state.current && !requested.current) {
            requested.current = true;
            state.set(true);
          }
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setFocused(false);
            requested.current = false;
          }
        }}
      >
        <div ref={setContent} className="rk-spoiler-content">
          <PortalScope>{children}</PortalScope>
        </div>
      </div>
      {overflow !== false && (
        <Button
          className="rk-spoiler-toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => state.set(!open)}
        >
          {open ? hideLabel : showLabel}
        </Button>
      )}
    </div>
  );
}
