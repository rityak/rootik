import {
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

interface MenuContextValue {
  readonly closeRoot: () => void;
  readonly activeSub: string | null;
  readonly setSub: (id: string | null) => void;
}
export const MenuContext = /*#__PURE__*/ createContext<MenuContextValue>({
  closeRoot: () => {},
  activeSub: null,
  setSub: () => {},
});
export const menuItemSelector =
  '[role="menuitem"]:not(:disabled),[role="menuitemcheckbox"]:not(:disabled),[role="menuitemradio"]:not(:disabled)';
function itemsOf(list: HTMLElement): HTMLButtonElement[] {
  return [...list.querySelectorAll<HTMLButtonElement>(menuItemSelector)].filter(
    (item) =>
      item.closest('[role="menu"]') === list && !item.hidden && item.getAttribute("aria-disabled") !== "true",
  );
}
export function MenuList({
  children,
  close,
  closeRoot = close,
  nested = false,
  initialFocus = "first",
  label,
  id,
}: {
  readonly children: ReactNode;
  readonly close: () => void;
  readonly closeRoot?: () => void;
  readonly nested?: boolean;
  readonly initialFocus?: "first" | "last" | "none";
  readonly label?: string;
  readonly id?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [activeSub, setSub] = useState<string | null>(null);
  const ctx = useMemo(() => ({ closeRoot, activeSub, setSub }), [closeRoot, activeSub]);
  const query = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const last = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let alive = true;
    const repair = () => {
      const items = itemsOf(list);
      const next = last.current && items.includes(last.current) ? last.current : items[0];
      for (const item of items) item.tabIndex = item === next ? 0 : -1;
      if (
        last.current &&
        !last.current.isConnected &&
        list.ownerDocument.activeElement === list.ownerDocument.body
      )
        next?.focus({ preventScroll: true });
      last.current = next ?? null;
    };
    repair();
    queueMicrotask(() => {
      if (
        !alive ||
        !list.isConnected ||
        initialFocus === "none" ||
        list.contains(list.ownerDocument.activeElement)
      )
        return;
      const items = itemsOf(list);
      (initialFocus === "last" ? items.at(-1) : items[0])?.focus({ preventScroll: true });
    });
    const observer = new MutationObserver(repair);
    observer.observe(list, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "hidden"],
    });
    return () => {
      alive = false;
      observer.disconnect();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [initialFocus]);
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = listRef.current;
    if (
      !list ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      !(event.target instanceof Element) ||
      event.target.closest('[role="menu"]') !== list
    )
      return;
    const items = itemsOf(list),
      index = items.indexOf(list.ownerDocument.activeElement as HTMLButtonElement);
    let next: HTMLButtonElement | undefined;
    if (event.key === "ArrowDown") next = items[(index + 1 + items.length) % items.length];
    else if (event.key === "ArrowUp") next = items[(index - 1 + items.length) % items.length];
    else if (event.key === "Home") next = items[0];
    else if (event.key === "End") next = items.at(-1);
    else if (event.key === "Tab") {
      closeRoot();
      return;
    } else if (
      event.key === (getComputedStyle(list).direction === "rtl" ? "ArrowRight" : "ArrowLeft") &&
      nested
    ) {
      event.preventDefault();
      close();
      return;
    } else if (
      event.key.length === 1 &&
      event.key !== " " &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      query.current += event.key.toLocaleLowerCase();
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        query.current = "";
      }, 600);
      const text = [...query.current].every((letter) => letter === query.current[0])
        ? event.key.toLocaleLowerCase()
        : query.current;
      next = [...items.slice(index + 1), ...items.slice(0, index + 1)].find((item) =>
        (
          item.dataset.rkText ??
          item.querySelector(".rk-menu-item-label")?.textContent ??
          item.textContent ??
          ""
        )
          .trim()
          .toLocaleLowerCase()
          .startsWith(text),
      );
    }
    if (next) {
      event.preventDefault();
      if (next.dataset.rkSubId !== activeSub) setSub(null);
      next.focus();
    }
  };
  return (
    <MenuContext value={ctx}>
      <div
        ref={listRef}
        id={id}
        role="menu"
        aria-label={label}
        className="rk-menu"
        onKeyDown={handleKeyDown}
        onFocusCapture={(event) => {
          if (
            !(event.target instanceof HTMLButtonElement) ||
            event.target.closest('[role="menu"]') !== event.currentTarget
          )
            return;
          last.current = event.target;
          for (const item of itemsOf(event.currentTarget)) item.tabIndex = item === event.target ? 0 : -1;
          const sub = event.target.dataset.rkSubId;
          if (!sub) setSub(null);
        }}
        onPointerMove={(event) => {
          if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
          const item = event.target.closest<HTMLButtonElement>(menuItemSelector);
          if (
            item?.closest('[role="menu"]') === event.currentTarget &&
            item !== item.ownerDocument.activeElement
          )
            item.focus({ preventScroll: true });
        }}
      >
        {children}
      </div>
    </MenuContext>
  );
}
export function useMenuContext() {
  return useContext(MenuContext);
}
