import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "../controls/button";
import { Field, Input } from "../controls/form";
import { Modal, type ModalSize } from "./modal";

export interface ConfirmOptions {
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly confirmLabel?: ReactNode;
  readonly cancelLabel?: ReactNode;
  readonly tone?: "accent" | "danger";
  readonly signal?: AbortSignal;
}
export interface PromptOptions extends Omit<ConfirmOptions, "tone"> {
  readonly label?: ReactNode;
  readonly defaultValue?: string;
  readonly placeholder?: string;
  readonly required?: boolean;
  readonly validate?: (
    value: string,
    signal: AbortSignal,
  ) => string | null | undefined | Promise<string | null | undefined>;
}
export interface ConfirmService {
  readonly confirm: (options: ConfirmOptions) => Promise<boolean>;
  readonly prompt: (options: PromptOptions) => Promise<string | null>;
  readonly cancelAll: () => void;
}
export interface ConfirmHostProps {
  readonly children?: ReactNode;
  readonly confirmLabel?: ReactNode;
  readonly cancelLabel?: ReactNode;
  readonly promptLabel?: ReactNode;
  readonly validationErrorLabel?: string;
  readonly size?: ModalSize;
}
interface RequestBase {
  readonly id: number;
  cleanup: () => void;
}
type Request = RequestBase &
  (
    | {
        readonly kind: "confirm";
        readonly options: ConfirmOptions;
        readonly resolve: (value: boolean) => void;
      }
    | {
        readonly kind: "prompt";
        readonly options: PromptOptions;
        readonly resolve: (value: string | null) => void;
      }
  );
const ConfirmContext = /*#__PURE__*/ createContext<ConfirmService | null>(null);
export function useConfirm(): ConfirmService {
  const service = useContext(ConfirmContext);
  if (!service) throw new Error("useConfirm requires a ConfirmHost");
  return service;
}
function cancelRequest(request: Request) {
  request.cleanup();
  if (request.kind === "confirm") request.resolve(false);
  else request.resolve(null);
}
/** Local FIFO dialog service; no browser alert fallback or cross-provider singleton. */
export function ConfirmHost({
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  promptLabel = "Value",
  validationErrorLabel = "Could not validate the value",
  size = "sm",
}: ConfirmHostProps) {
  const requests = useRef<Request[]>([]);
  const sequence = useRef(0);
  const mounted = useRef(true),
    alive = useRef(true),
    lifecycle = useRef(0);
  const [list, setList] = useState<readonly Request[]>([]);
  const publish = useCallback(() => {
    if (mounted.current) setList([...requests.current]);
  }, []);
  const finish = useCallback(
    (id: number, result: boolean | string | null) => {
      const request = requests.current.find((item) => item.id === id);
      if (!request) return;
      requests.current = requests.current.filter((item) => item.id !== id);
      request.cleanup();
      publish();
      if (request.kind === "confirm") request.resolve(result === true);
      else request.resolve(typeof result === "string" ? result : null);
    },
    [publish],
  );
  const cancelAll = useCallback(() => {
    const pending = requests.current;
    requests.current = [];
    publish();
    for (const request of pending) cancelRequest(request);
  }, [publish]);
  const enqueue = useCallback(
    (request: Request) => {
      if (!alive.current || typeof window === "undefined" || request.options.signal?.aborted) {
        cancelRequest(request);
        return;
      }
      const signal = request.options.signal;
      const abort = () => finish(request.id, null);
      request.cleanup = () => signal?.removeEventListener("abort", abort);
      signal?.addEventListener("abort", abort, { once: true });
      requests.current = [...requests.current, request];
      publish();
    },
    [finish, publish],
  );
  const service = useMemo<ConfirmService>(
    () => ({
      confirm: (options) =>
        new Promise((resolve) =>
          enqueue({ id: ++sequence.current, kind: "confirm", options, resolve, cleanup: () => {} }),
        ),
      prompt: (options) =>
        new Promise((resolve) =>
          enqueue({ id: ++sequence.current, kind: "prompt", options, resolve, cleanup: () => {} }),
        ),
      cancelAll,
    }),
    [enqueue, cancelAll],
  );
  useEffect(() => {
    mounted.current = alive.current = true;
    lifecycle.current++;
    publish();
    return () => {
      mounted.current = false;
      const token = ++lifecycle.current;
      queueMicrotask(() => {
        if (lifecycle.current !== token || mounted.current) return;
        alive.current = false;
        cancelAll();
      });
    };
  }, [cancelAll, publish]);
  const current = list[0];
  return (
    <ConfirmContext value={service}>
      {children}
      {current &&
        (current.kind === "confirm" ? (
          <Modal
            key={current.id}
            open
            onOpenChange={(open) => {
              if (!open) finish(current.id, false);
            }}
            role="alertdialog"
            title={current.options.title}
            description={current.options.description}
            size={size}
            hideCloseButton
            footer={
              <>
                <Button
                  autoFocus={current.options.tone === "danger"}
                  onClick={() => finish(current.id, false)}
                >
                  {current.options.cancelLabel ?? cancelLabel}
                </Button>
                <Button
                  autoFocus={current.options.tone !== "danger"}
                  variant={current.options.tone === "danger" ? "danger" : "primary"}
                  onClick={() => finish(current.id, true)}
                >
                  {current.options.confirmLabel ?? confirmLabel}
                </Button>
              </>
            }
          />
        ) : (
          <PromptDialog
            key={current.id}
            request={current}
            finish={finish}
            size={size}
            confirmLabel={confirmLabel}
            cancelLabel={cancelLabel}
            promptLabel={promptLabel}
            validationErrorLabel={validationErrorLabel}
          />
        ))}
    </ConfirmContext>
  );
}
function PromptDialog({
  request,
  finish,
  confirmLabel,
  cancelLabel,
  promptLabel,
  validationErrorLabel,
  size,
}: {
  readonly request: Extract<Request, { kind: "prompt" }>;
  readonly finish: (id: number, result: string | null) => void;
  readonly confirmLabel: ReactNode;
  readonly cancelLabel: ReactNode;
  readonly promptLabel: ReactNode;
  readonly validationErrorLabel: string;
  readonly size: ModalSize;
}) {
  const options = request.options;
  const [value, setValue] = useState(options.defaultValue ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const formId = useId();
  const generation = useRef(0),
    validating = useRef(false),
    alive = useRef(true);
  const controller = useRef<AbortController | null>(null);
  const invalidate = () => {
    generation.current++;
    controller.current?.abort();
    validating.current = false;
  };
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      generation.current++;
      controller.current?.abort();
    };
  }, []);
  useEffect(() => {
    input?.select();
  }, [input]);
  const submit = async () => {
    if (validating.current) return;
    const token = ++generation.current;
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    validating.current = true;
    setPending(true);
    setError(null);
    const active = () => alive.current && generation.current === token && !abort.signal.aborted;
    try {
      const problem = await options.validate?.(value, abort.signal);
      if (!active()) return;
      if (problem) {
        setError(problem);
        input?.focus();
      } else finish(request.id, value);
    } catch {
      if (active()) {
        setError(validationErrorLabel);
        input?.focus();
      }
    } finally {
      if (active()) {
        validating.current = false;
        setPending(false);
      }
    }
  };
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) finish(request.id, null);
      }}
      title={options.title}
      description={options.description}
      size={size}
      hideCloseButton
      footer={
        <>
          <Button onClick={() => finish(request.id, null)}>{options.cancelLabel ?? cancelLabel}</Button>
          <Button type="submit" form={formId} variant="primary" loading={pending}>
            {options.confirmLabel ?? confirmLabel}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        aria-busy={pending || undefined}
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <Field label={options.label ?? promptLabel} required={options.required} error={error}>
          {(binding) => (
            <Input
              {...binding}
              ref={setInput}
              autoFocus
              value={value}
              required={options.required}
              placeholder={options.placeholder}
              onChange={(event) => {
                invalidate();
                setValue(event.currentTarget.value);
                setError(null);
                setPending(false);
              }}
            />
          )}
        </Field>
      </form>
    </Modal>
  );
}
