import {
  type DialogHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Kbd } from "../typography/code";
import { Portal } from "./portal";

export interface CommandPaletteItem {
  readonly id: string;
  readonly label: string;
  readonly group?: string;
  readonly description?: string;
  readonly keywords?: readonly string[];
  readonly icon?: ReactNode;
  readonly shortcut?: ReactNode;
  readonly tone?: "default" | "danger";
  readonly disabled?: boolean;
  readonly onSelect?: () => void;
}

export interface CommandPaletteProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "onSelect"> {
  readonly ref?: Ref<HTMLDialogElement>;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly items: readonly CommandPaletteItem[];
  readonly onSelect?: (item: CommandPaletteItem) => void;
  readonly placeholder?: string;
  readonly emptyText?: string;
  /** Opt-in global shortcut (`"mod+k"` binds Cmd/Ctrl+K). Off by default (`false`). */
  readonly hotkey?: "mod+k" | false;
}

interface GroupedItems {
  readonly group: string | undefined;
  readonly items: readonly CommandPaletteItem[];
}

function findFirstEnabled(list: readonly CommandPaletteItem[]): number {
  return list.findIndex((item) => !item.disabled);
}

export function CommandPalette({
  ref,
  open,
  onOpenChange,
  items,
  onSelect,
  placeholder = "Type a command or search...",
  emptyText = "No matching commands",
  hotkey = false,
  className,
  onCancel,
  "aria-label": ariaLabel,
  ...rest
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(dialogRef, ref);
  const latestRef = useRef({ open, onOpenChange });
  latestRef.current = { open, onOpenChange };
  const listboxId = useId();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (hotkey !== "mod+k") {
      return;
    }
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) {
        return;
      }
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        latestRef.current.onOpenChange(!latestRef.current.open);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => {
      window.removeEventListener("keydown", handleGlobalKey);
    };
  }, [hotkey]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items;
    }
    return items.filter((item) => {
      if (item.label.toLowerCase().includes(q)) {
        return true;
      }
      if (item.description?.toLowerCase().includes(q)) {
        return true;
      }
      if (item.group?.toLowerCase().includes(q)) {
        return true;
      }
      return item.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false;
    });
  }, [items, query]);

  const grouped = useMemo<readonly GroupedItems[]>(() => {
    const map = new Map<string | undefined, CommandPaletteItem[]>();
    for (const item of filtered) {
      const bucket = map.get(item.group);
      if (bucket) {
        bucket.push(item);
      } else {
        map.set(item.group, [item]);
      }
    }
    return Array.from(map.entries()).map(([group, groupItems]) => ({ group, items: groupItems }));
  }, [filtered]);

  const flatOrdered = useMemo(() => grouped.flatMap((g) => g.items), [grouped]);

  const indexMap = useMemo(() => {
    const map = new Map<string, number>();
    flatOrdered.forEach((item, idx) => {
      map.set(item.id, idx);
    });
    return map;
  }, [flatOrdered]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery("");
    setActiveIndex(0);
    if (!dialog.open && typeof dialog.showModal === "function") {
      dialog.showModal();
    }
    inputRef.current?.focus();

    const onPointerDown = (event: PointerEvent) => {
      if (event.target !== dialog || !panelRef.current) {
        return;
      }
      const rect = panelRef.current.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside) {
        latestRef.current.onOpenChange(false);
      }
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      if (dialog.open && typeof dialog.close === "function") {
        dialog.close();
      }
      if (previousFocus) {
        window.setTimeout(() => {
          if (previousFocus.isConnected) {
            previousFocus.focus();
          }
        }, 0);
      }
    };
  }, [open]);

  const resolvedIndex = useMemo(() => {
    if (flatOrdered.length === 0) {
      return -1;
    }
    const candidate = Math.min(Math.max(0, activeIndex), flatOrdered.length - 1);
    if (!flatOrdered[candidate]?.disabled) {
      return candidate;
    }
    return findFirstEnabled(flatOrdered);
  }, [flatOrdered, activeIndex]);

  const activeItem = resolvedIndex >= 0 ? flatOrdered[resolvedIndex] : undefined;

  useEffect(() => {
    if (!open || !activeItem || !listRef.current) {
      return;
    }
    const el = listRef.current.querySelector<HTMLElement>(`[data-rk-cmd-idx="${resolvedIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [open, resolvedIndex, activeItem]);

  if (!open) {
    return null;
  }

  const runItem = (item: CommandPaletteItem) => {
    if (item.disabled) {
      return;
    }
    onOpenChange(false);
    item.onSelect?.();
    onSelect?.(item);
  };

  const move = (delta: number) => {
    if (flatOrdered.length === 0) {
      return;
    }
    const total = flatOrdered.length;
    let next = resolvedIndex < 0 ? 0 : resolvedIndex;
    for (let step = 0; step < total; step++) {
      next = (next + delta + total) % total;
      if (!flatOrdered[next]?.disabled) {
        setActiveIndex(next);
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = findFirstEnabled(flatOrdered);
      if (first >= 0) {
        setActiveIndex(first);
      }
    } else if (event.key === "End") {
      event.preventDefault();
      for (let i = flatOrdered.length - 1; i >= 0; i--) {
        if (!flatOrdered[i]?.disabled) {
          setActiveIndex(i);
          break;
        }
      }
    } else if (event.key === "Enter" && activeItem && !activeItem.disabled) {
      event.preventDefault();
      runItem(activeItem);
    }
  };

  return (
    <Portal>
      <dialog
        ref={mergedRef}
        aria-label={ariaLabel ?? "Command palette"}
        className={cx("rk-modal", "rk-command-dialog", className)}
        onCancel={(event) => {
          onCancel?.(event);
          if (!event.defaultPrevented) {
            event.preventDefault();
            onOpenChange(false);
          }
        }}
        {...rest}
      >
        <div ref={panelRef} className="rk-command-panel">
          <div className="rk-command-search">
            <span className="rk-command-prompt" aria-hidden="true">
              &gt;_
            </span>
            <input
              ref={inputRef}
              type="search"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded="true"
              aria-controls={listboxId}
              aria-activedescendant={resolvedIndex >= 0 ? `${listboxId}-opt-${resolvedIndex}` : undefined}
              aria-label={placeholder}
              placeholder={placeholder}
              value={query}
              className="rk-command-input"
              onChange={(e) => {
                setQuery(e.currentTarget.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
            />
            <Kbd>ESC</Kbd>
          </div>

          {flatOrdered.length === 0 ? (
            <div role="status" className="rk-command-empty">
              {emptyText}
            </div>
          ) : (
            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel ?? "Commands"}
              className="rk-command-list"
            >
              {grouped.map((section, gIdx) => {
                const headingId = `${listboxId}-grp-${gIdx}`;
                return (
                  <div key={section.group ?? `grp-${gIdx}`} className="rk-command-group">
                    {section.group ? (
                      <div id={headingId} className="rk-command-group-title" aria-hidden="true">
                        {section.group}
                      </div>
                    ) : null}
                    {section.items.map((item) => {
                      const idx = indexMap.get(item.id) ?? 0;
                      const isActive = idx === resolvedIndex;
                      const hasIcon = item.icon != null && item.icon !== false;
                      const hasShortcut = item.shortcut != null && item.shortcut !== false;

                      return (
                        <button
                          key={item.id}
                          id={`${listboxId}-opt-${idx}`}
                          type="button"
                          role="option"
                          tabIndex={-1}
                          aria-selected={isActive}
                          aria-disabled={item.disabled || undefined}
                          disabled={item.disabled}
                          data-rk-cmd-idx={idx}
                          data-rk-active={isActive ? "true" : undefined}
                          data-rk-tone={item.tone === "danger" ? "danger" : undefined}
                          className="rk-command-item"
                          onMouseEnter={() => {
                            if (!item.disabled) {
                              setActiveIndex(idx);
                            }
                          }}
                          onClick={() => runItem(item)}
                        >
                          {hasIcon ? <span className="rk-command-item-icon">{item.icon}</span> : null}
                          <span className="rk-command-item-main">
                            <span className="rk-command-item-label">{item.label}</span>
                            {item.description ? (
                              <span className="rk-command-item-desc">{item.description}</span>
                            ) : null}
                          </span>
                          {hasShortcut ? (
                            <span className="rk-command-item-shortcut">{item.shortcut}</span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}

          <div className="rk-command-footer" aria-hidden="true">
            <span>
              <Kbd>↑↓</Kbd> navigate
            </span>
            <span>
              <Kbd>↵</Kbd> run
            </span>
            <span>
              <Kbd>ESC</Kbd> close
            </span>
          </div>
        </div>
      </dialog>
    </Portal>
  );
}
