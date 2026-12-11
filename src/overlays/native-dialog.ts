import { useEffect, useRef } from "react";

/** Bind to the actual portal-mounted node, including initial-open hydration and StrictMode. */
export function useNativeDialog(dialog: HTMLDialogElement | null, open: boolean, onOpen?: () => void): void {
  const latestOnOpen = useRef(onOpen);
  latestOnOpen.current = onOpen;

  useEffect(() => {
    if (!open || !dialog?.isConnected) {
      return;
    }
    const doc = dialog.ownerDocument;
    const previousFocus = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
    if (!dialog.open && typeof dialog.showModal === "function") {
      dialog.showModal();
    }
    latestOnOpen.current?.();

    return () => {
      const active = doc.activeElement;
      const shouldRestore = active === doc.body || (active != null && dialog.contains(active));
      if (dialog.open && typeof dialog.close === "function") {
        dialog.close();
      }
      // Synchronous restoration avoids a stale timer stealing focus from a newly opened layer.
      if (shouldRestore && previousFocus?.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [dialog, open]);
}
