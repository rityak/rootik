import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Portal } from "./portal";

export type ToastTone = "info" | "success" | "warning" | "danger";

export type ToastPosition = "bottom-right" | "top-right" | "bottom-left" | "top-left";

export interface ToastAction {
  readonly label: string;
  readonly onClick: () => void;
}

export interface ToastInput {
  readonly id?: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly tone?: ToastTone;
  /** Duration in ms (`0` keeps the toast pinned until dismissed) */
  readonly duration?: number;
  readonly action?: ToastAction;
}

export interface ToastRecord extends ToastInput {
  readonly id: string;
  readonly tone: ToastTone;
  readonly duration: number;
  readonly updatedAt: number;
}

export interface ToastContextValue {
  readonly toast: (input: ToastInput) => string;
  readonly dismiss: (id: string) => void;
  readonly dismissAll: () => void;
}

const ToastContext = /*#__PURE__*/ createContext<ToastContextValue>({
  toast: () => "",
  dismiss: () => undefined,
  dismissAll: () => undefined,
});

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}

export interface ToastProviderProps {
  readonly children: ReactNode;
  readonly position?: ToastPosition;
  readonly max?: number;
  readonly duration?: number;
  readonly closeLabel?: string;
  readonly regionLabel?: string;
}

function ToastCard({
  item,
  onDismiss,
  closeLabel,
}: {
  readonly item: ToastRecord;
  readonly onDismiss: (id: string) => void;
  readonly closeLabel: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;

  useEffect(() => {
    const node = cardRef.current;
    if (!node) {
      return;
    }
    const onEnter = () => setHovered(true);
    const onLeave = () => setHovered(false);
    const onFocusIn = () => setFocused(true);
    const onFocusOut = (event: FocusEvent) => {
      if (!node.contains(event.relatedTarget as Node | null)) {
        setFocused(false);
      }
    };
    node.addEventListener("pointerenter", onEnter);
    node.addEventListener("pointerleave", onLeave);
    node.addEventListener("focusin", onFocusIn);
    node.addEventListener("focusout", onFocusOut);
    return () => {
      node.removeEventListener("pointerenter", onEnter);
      node.removeEventListener("pointerleave", onLeave);
      node.removeEventListener("focusin", onFocusIn);
      node.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  useEffect(() => {
    // `updatedAt` restarts the countdown when a toast with the same id is re-triggered
    if (item.duration <= 0 || paused || item.updatedAt < 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      onDismiss(item.id);
    }, item.duration);
    return () => {
      window.clearTimeout(timer);
    };
  }, [item.id, item.duration, item.updatedAt, paused, onDismiss]);

  return (
    <div
      ref={cardRef}
      role={item.tone === "danger" ? "alert" : "status"}
      className="rk-toast"
      data-rk-tone={item.tone}
    >
      <div className="rk-toast-main">
        <div className="rk-toast-title">{item.title}</div>
        {item.description ? <div className="rk-toast-desc">{item.description}</div> : null}
      </div>
      {item.action ? (
        <button
          type="button"
          className="rk-toast-action"
          onClick={() => {
            item.action?.onClick();
            onDismiss(item.id);
          }}
        >
          {item.action.label}
        </button>
      ) : null}
      <button
        type="button"
        className="rk-toast-close"
        aria-label={closeLabel}
        onClick={() => onDismiss(item.id)}
      >
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M3 3l6 6M9 3 3 9" />
        </svg>
      </button>
    </div>
  );
}

export function ToastProvider({
  children,
  position = "bottom-right",
  max = 5,
  duration = 4200,
  closeLabel = "Dismiss notification",
  regionLabel = "Notifications",
}: ToastProviderProps) {
  const [items, setItems] = useState<readonly ToastRecord[]>([]);
  const seq = useRef(0);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setItems([]);
  }, []);

  const toast = useCallback(
    (input: ToastInput): string => {
      seq.current += 1;
      const id = input.id ?? `rk-toast-${seq.current}`;
      const record: ToastRecord = {
        ...input,
        id,
        tone: input.tone ?? "info",
        duration: input.duration ?? duration,
        updatedAt: seq.current,
      };
      setItems((prev) => {
        if (max <= 0) {
          return [];
        }
        return [...prev.filter((t) => t.id !== id), record].slice(-max);
      });
      return id;
    },
    [duration, max],
  );

  const value = useMemo<ToastContextValue>(
    () => ({ toast, dismiss, dismissAll }),
    [toast, dismiss, dismissAll],
  );

  return (
    <ToastContext value={value}>
      {children}
      <Portal>
        <section aria-label={regionLabel} className="rk-toast-viewport" data-rk-position={position}>
          {items.map((item) => (
            <ToastCard key={item.id} item={item} onDismiss={dismiss} closeLabel={closeLabel} />
          ))}
        </section>
      </Portal>
    </ToastContext>
  );
}
