import { type RefObject, useEffect, useRef } from "react";
import { isElementInert } from "../lib/inert";
import { usePortalTarget } from "./portal";

interface HotkeyOptions {
  readonly enabled: boolean;
  readonly dialog: HTMLDialogElement | null;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

interface HotkeyEntry {
  readonly target: HTMLElement;
  readonly options: RefObject<HotkeyOptions>;
}

interface HotkeyStore {
  readonly entries: HotkeyEntry[];
  readonly destroy: () => void;
}

const stores = new WeakMap<Document, HotkeyStore>();

function createStore(doc: Document): HotkeyStore {
  const entries: HotkeyEntry[] = [];
  const onKeyDown = (event: KeyboardEvent) => {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      !(event.metaKey || event.ctrlKey) ||
      event.altKey ||
      event.shiftKey ||
      event.key.toLowerCase() !== "k"
    ) {
      return;
    }
    const active = doc.activeElement;
    const activeDialog = active?.closest("dialog[open]");
    const activeRoot = active?.closest(".rk-root");
    const connected = entries.filter((entry) => entry.target.isConnected && !isElementInert(entry.target));
    const current =
      connected.find((entry) => activeDialog && entry.options.current.dialog === activeDialog) ??
      connected.find((entry) => activeDialog && entry.target.closest("dialog[open]") === activeDialog) ??
      connected.find((entry) => activeRoot && entry.target.closest(".rk-root") === activeRoot) ??
      connected.find((entry) => !entry.target.closest("dialog"));
    if (current) {
      event.preventDefault();
      const options = current.options.current;
      options.onOpenChange(!options.open);
    }
  };
  doc.addEventListener("keydown", onKeyDown);
  return { entries, destroy: () => doc.removeEventListener("keydown", onKeyDown) };
}

/** Route the explicit shortcut to the active dialog/provider rather than the first global listener. */
export function useCommandHotkey(options: HotkeyOptions): void {
  const target = usePortalTarget();
  const latest = useRef(options);
  latest.current = options;

  useEffect(() => {
    if (!options.enabled || !target) {
      return;
    }
    const doc = target.ownerDocument;
    const store = stores.get(doc) ?? createStore(doc);
    stores.set(doc, store);
    const entry: HotkeyEntry = { target, options: latest };
    store.entries.push(entry);
    return () => {
      const index = store.entries.indexOf(entry);
      if (index >= 0) {
        store.entries.splice(index, 1);
      }
      if (store.entries.length === 0) {
        store.destroy();
        stores.delete(doc);
      }
    };
  }, [options.enabled, target]);
}
