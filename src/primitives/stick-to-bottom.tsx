import {
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../controls/button";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
export interface StickToBottomProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly following?: boolean;
  readonly defaultFollowing?: boolean;
  readonly onFollowingChange?: (following: boolean) => void;
  readonly resumeLabel?: ReactNode;
  readonly historyRemovedLabel?: string;
  readonly maxHeight?: string | number;
}
export function StickToBottom({
  ref,
  following,
  defaultFollowing = true,
  onFollowingChange,
  resumeLabel = "Jump to latest",
  historyRemovedLabel = "Earlier history was removed",
  maxHeight = "24em",
  children,
  className,
  style,
  ...rest
}: StickToBottomProps) {
  const state = useControllableState(following, defaultFollowing, onFollowingChange);
  const latest = useRef(state);
  latest.current = state;
  const node = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs(ref, node);
  const [removed, setRemoved] = useState(false);
  const anchor = useRef<{ id: string; offset: number } | null>(null);
  const programmatic = useRef(false);
  const capture = useCallback(() => {
    const viewport = node.current;
    if (!viewport) return;
    const top = viewport.getBoundingClientRect().top;
    const first = [...(content.current?.querySelectorAll<HTMLElement>("[data-rk-scroll-anchor]") ?? [])].find(
      (item) => item.getBoundingClientRect().bottom > top,
    );
    anchor.current = first
      ? { id: first.dataset.rkScrollAnchor ?? "", offset: first.getBoundingClientRect().top - top }
      : null;
  }, []);
  const adjust = useCallback(() => {
    const viewport = node.current;
    if (!viewport) return;
    const before = viewport.scrollTop;
    if (latest.current.current) viewport.scrollTop = viewport.scrollHeight;
    else if (anchor.current) {
      const old = anchor.current;
      const current = [
        ...(content.current?.querySelectorAll<HTMLElement>("[data-rk-scroll-anchor]") ?? []),
      ].find((item) => item.dataset.rkScrollAnchor === old.id);
      if (current)
        viewport.scrollTop +=
          current.getBoundingClientRect().top - viewport.getBoundingClientRect().top - old.offset;
      else setRemoved(true);
    }
    programmatic.current = viewport.scrollTop !== before;
    capture();
  }, [capture]);
  useLayoutEffect(() => {
    adjust();
  });
  useLayoutEffect(() => {
    if (!content.current) return;
    const observer = new ResizeObserver(() => adjust());
    observer.observe(content.current);
    return () => observer.disconnect();
  }, [adjust]);
  return (
    <div className="rk-stick-wrap">
      {/* biome-ignore lint/a11y/useSemanticElements: Public ref targets the scrolling div viewport. */}
      <div
        role="region"
        aria-label="Scrollable content"
        {...rest}
        ref={merged}
        className={cx("rk-stick-bottom", className)}
        style={{ maxHeight, overflow: "auto", ...style }}
        tabIndex={rest.tabIndex ?? 0}
        onScroll={(event) => {
          rest.onScroll?.(event);
          const el = event.currentTarget;
          const bottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 2;
          if (programmatic.current) {
            programmatic.current = false;
          } else if (bottom !== latest.current.current) latest.current.set(bottom);
          capture();
        }}
        onPointerDown={(event) => {
          rest.onPointerDown?.(event);
          programmatic.current = false;
        }}
        onWheel={(event) => {
          rest.onWheel?.(event);
          programmatic.current = false;
        }}
        onTouchStart={(event) => {
          rest.onTouchStart?.(event);
          programmatic.current = false;
        }}
        onKeyDown={(event) => {
          rest.onKeyDown?.(event);
          programmatic.current = false;
        }}
      >
        <div ref={content}>{children}</div>
      </div>
      {!state.current ? (
        <Button
          onClick={() => {
            state.set(true);
            setRemoved(false);
          }}
        >
          {resumeLabel}
        </Button>
      ) : null}
      {removed ? <span role="status">{historyRemovedLabel}</span> : null}
    </div>
  );
}
