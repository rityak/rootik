import {
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useRef,
  useState,
} from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Callout } from "../typography/callout";
export interface TableOfContentsItem {
  readonly id: string;
  readonly label: ReactNode;
  readonly level?: number;
}
export interface TableOfContentsProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  readonly ref?: Ref<HTMLElement>;
  readonly items: readonly TableOfContentsItem[];
  readonly label?: string;
  readonly activeId?: string | null;
  readonly defaultActiveId?: string | null;
  readonly onActiveIdChange?: (id: string | null) => void;
  readonly scrollContainer?: HTMLElement | null;
  readonly scrollSpy?: boolean;
  readonly offset?: number;
  readonly onNavigate?: (id: string, event: MouseEvent<HTMLAnchorElement>) => void;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}
function scrollToTarget(target: HTMLElement, root: HTMLElement | null, offset: number) {
  const win = target.ownerDocument.defaultView;
  if (!win) return;
  const top = target.getBoundingClientRect().top;
  if (root)
    root.scrollTo({
      top: root.scrollTop + top - root.getBoundingClientRect().top - root.clientTop - offset,
      behavior: "instant",
    });
  else win.scrollTo({ top: win.scrollY + top - offset, behavior: "instant" });
}
export function TableOfContents({
  ref,
  items,
  label = "Contents",
  activeId,
  defaultActiveId,
  onActiveIdChange,
  scrollContainer = null,
  scrollSpy = true,
  offset = 0,
  onNavigate,
  emptyLabel = "No sections",
  invalidDataLabel = "Section IDs must be unique",
  className,
  ...rest
}: TableOfContentsProps) {
  const state = useControllableState(activeId, defaultActiveId ?? items[0]?.id ?? null, onActiveIdChange);
  const latest = useRef(state);
  latest.current = state;
  const [node, setNode] = useState<HTMLElement | null>(null);
  const merged = useMergedRefs(ref, setNode);
  const valid = uniqueIds(items.map((item) => item.id));
  const keys = JSON.stringify(items.map((item) => item.id));
  const gap = Number.isFinite(offset) ? Math.max(0, offset) : 0;
  const reported = useRef<string | null | undefined>(undefined);
  const temporary = useRef(new Map<HTMLElement, () => void>());
  const targetFor = (id: string) => {
    const target = node?.ownerDocument.getElementById(id);
    return target && (!scrollContainer || scrollContainer.contains(target)) ? target : null;
  };
  useEffect(() => {
    const previous = temporary.current;
    return () => {
      for (const restore of previous.values()) restore();
      previous.clear();
    };
  }, []);
  useEffect(() => {
    if (!node || !scrollSpy || !valid) return;
    const doc = node.ownerDocument,
      win = doc.defaultView;
    if (!win) return;
    const ids = JSON.parse(keys) as string[];
    let frame = 0;
    const observed = new Set<Element>();
    const scan = () => {
      const targets = ids
        .map((id) => doc.getElementById(id))
        .filter(
          (target): target is HTMLElement =>
            !!target && (!scrollContainer || scrollContainer.contains(target)),
        );
      const next = new Set<Element>(targets);
      if (scrollContainer) next.add(scrollContainer);
      for (const item of observed)
        if (!next.has(item)) {
          resize.unobserve(item);
          observed.delete(item);
        }
      for (const item of next)
        if (!observed.has(item)) {
          observed.add(item);
          resize.observe(item);
        }
      const top = scrollContainer
        ? scrollContainer.getBoundingClientRect().top + scrollContainer.clientTop
        : 0;
      const rows = targets
        .filter((target) => target.getClientRects().length > 0)
        .map((target) => ({ target, top: target.getBoundingClientRect().top }))
        .sort((a, b) => a.top - b.top);
      const scrolling = scrollContainer ?? doc.scrollingElement;
      const end =
        !!scrolling &&
        scrolling.scrollHeight > scrolling.clientHeight + 1 &&
        scrolling.scrollHeight - scrolling.clientHeight - scrolling.scrollTop <= 1;
      const current = (end ? rows.at(-1) : rows.filter((row) => row.top <= top + gap + 1).at(-1)) ?? rows[0];
      const id = current?.target.id ?? null;
      if (reported.current !== id) {
        reported.current = id;
        latest.current.set(id);
      }
    };
    const schedule = () => {
      win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(scan);
    };
    const resize = new ResizeObserver(schedule);
    const mutations = new MutationObserver(schedule);
    mutations.observe(scrollContainer ?? doc.body, { childList: true, subtree: true, characterData: true });
    const source = scrollContainer ?? win;
    source.addEventListener("scroll", schedule, { passive: true });
    win.addEventListener("resize", schedule);
    scan();
    return () => {
      resize.disconnect();
      mutations.disconnect();
      source.removeEventListener("scroll", schedule);
      win.removeEventListener("resize", schedule);
      win.cancelAnimationFrame(frame);
    };
  }, [node, keys, scrollContainer, scrollSpy, valid, gap]);
  useEffect(() => {
    if (!node || !valid) return;
    const win = node.ownerDocument.defaultView;
    if (!win) return;
    const ids = JSON.parse(keys) as string[];
    let frame = 0;
    const navigateHash = (event?: Event) => {
      let id: string;
      try {
        id = decodeURIComponent(win.location.hash.slice(1));
      } catch {
        return;
      }
      if (!id && event) id = ids[0] ?? "";
      if (!ids.includes(id)) return;
      win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(() => {
        const target = node.ownerDocument.getElementById(id);
        if (!target || (scrollContainer && !scrollContainer.contains(target))) return;
        scrollToTarget(target, scrollContainer, gap);
        reported.current = id;
        latest.current.set(id);
      });
    };
    win.addEventListener("hashchange", navigateHash);
    win.addEventListener("popstate", navigateHash);
    navigateHash();
    return () => {
      win.cancelAnimationFrame(frame);
      win.removeEventListener("hashchange", navigateHash);
      win.removeEventListener("popstate", navigateHash);
    };
  }, [node, keys, scrollContainer, valid, gap]);
  const focusTarget = (target: HTMLElement) => {
    if (!target.hasAttribute("tabindex")) {
      temporary.current.get(target)?.();
      target.setAttribute("tabindex", "-1");
      const restore = () => {
        if (target.getAttribute("tabindex") === "-1") target.removeAttribute("tabindex");
        target.removeEventListener("blur", restore);
        temporary.current.delete(target);
      };
      temporary.current.set(target, restore);
      target.addEventListener("blur", restore, { once: true });
    }
    target.focus({ preventScroll: true });
  };
  return (
    <nav {...rest} ref={merged} className={cx("rk-toc", className)} aria-label={rest["aria-label"] ?? label}>
      {!valid ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : !items.length ? (
        <span>{emptyLabel}</span>
      ) : (
        <ol>
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${encodeURIComponent(item.id)}`}
                aria-current={state.current === item.id ? "location" : undefined}
                style={{
                  paddingInlineStart: `calc(var(--rk-space-3) + ${Math.min(5, Math.max(0, Math.floor(Number.isFinite(item.level) ? (item.level ?? 1) : 1) - 1))} * var(--rk-space-4))`,
                }}
                onClick={(event) => {
                  if (
                    event.defaultPrevented ||
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.altKey ||
                    event.shiftKey
                  )
                    return;
                  onNavigate?.(item.id, event);
                  if (event.defaultPrevented) return;
                  const target = targetFor(item.id);
                  if (!target) return;
                  event.preventDefault();
                  const doc = target.ownerDocument,
                    win = doc.defaultView;
                  if (!win) return;
                  focusTarget(target);
                  scrollToTarget(target, scrollContainer, gap);
                  const href = `#${encodeURIComponent(item.id)}`;
                  if (win.location.hash !== href) win.history.pushState(win.history.state, "", href);
                  reported.current = item.id;
                  state.set(item.id);
                }}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ol>
      )}
    </nav>
  );
}
