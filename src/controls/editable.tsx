import { type HTMLAttributes, type Ref, useEffect, useRef, useState } from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Button } from "./button";
import { Input } from "./form";
export interface EditableProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "defaultValue" | "onChange"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  // biome-ignore lint/suspicious/noConfusingVoidType: Synchronous handlers may accept without returning a result.
  readonly onCommit?: (value: string) => boolean | void | Promise<boolean | void>;
  readonly onCommitError?: (error: unknown) => void;
  readonly validate?: (value: string) => string | null | undefined;
  readonly label?: string;
  readonly editLabel?: string;
  readonly saveLabel?: string;
  readonly cancelLabel?: string;
  readonly errorLabel?: string;
  readonly emptyLabel?: string;
  readonly disabled?: boolean;
}
export function Editable({
  ref,
  value,
  defaultValue = "",
  onValueChange,
  onCommit,
  onCommitError,
  validate,
  label = "Edit value",
  editLabel = "Edit",
  saveLabel = "Save",
  cancelLabel = "Cancel",
  errorLabel = "Unable to save",
  emptyLabel = "Empty",
  disabled = false,
  className,
  ...rest
}: EditableProps) {
  const state = useControllableState(value, defaultValue, onValueChange);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(state.current);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const merged = useMergedRefs(ref, root);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const generation = useRef(0);
  const alive = useRef(false);
  const original = useRef(state.current);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      generation.current++;
    };
  }, []);
  useEffect(() => {
    if (original.current !== state.current) {
      original.current = state.current;
      generation.current++;
      setPending(false);
      setDraft(state.current);
      setError("");
    }
  }, [state.current]);
  useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);
  const ownsFocus = () => {
    const active = root.current?.ownerDocument.activeElement;
    return (
      !!root.current &&
      (active === root.current.ownerDocument.body || (!!active && root.current.contains(active)))
    );
  };
  const cancel = () => {
    generation.current++;
    setPending(false);
    setError("");
    setDraft(state.current);
    setEditing(false);
    queueMicrotask(() => {
      if (alive.current && trigger.current?.isConnected) trigger.current.focus({ preventScroll: true });
    });
  };
  const commit = async () => {
    if (disabled || pending) return;
    const message = validate?.(draft);
    if (message) {
      setError(message);
      input.current?.focus();
      return;
    }
    const token = ++generation.current;
    setPending(true);
    try {
      const accepted = await onCommit?.(draft);
      if (!alive.current || generation.current !== token) return;
      if (accepted === false) {
        setError(errorLabel);
        setPending(false);
        if (ownsFocus()) input.current?.focus();
        return;
      }
      state.set(draft);
      setPending(false);
      setEditing(false);
      queueMicrotask(() => {
        if (alive.current && generation.current === token && ownsFocus())
          trigger.current?.focus({ preventScroll: true });
      });
    } catch (reason) {
      if (alive.current && generation.current === token) {
        setPending(false);
        setError(errorLabel);
        onCommitError?.(reason);
        if (ownsFocus()) input.current?.focus();
      }
    }
  };
  return (
    <div
      {...rest}
      ref={merged}
      className={cx("rk-editable", className)}
      onBlurCapture={(event) => {
        rest.onBlurCapture?.(event);
        if (
          editing &&
          !pending &&
          !(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))
        ) {
          generation.current++;
          setPending(false);
          setEditing(false);
          setDraft(state.current);
          setError("");
        }
      }}
    >
      {editing ? (
        <>
          <Input
            ref={input}
            aria-label={label}
            aria-invalid={!!error || undefined}
            value={draft}
            disabled={disabled}
            readOnly={pending}
            onChange={(event) => {
              setDraft(event.currentTarget.value);
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                cancel();
              } else if (event.key === "Enter") {
                event.preventDefault();
                event.stopPropagation();
                void commit();
              }
            }}
          />
          <div className="rk-workspace-actions">
            <Button
              loading={pending}
              disabled={disabled}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => void commit()}
            >
              {saveLabel}
            </Button>
            <Button onPointerDown={(event) => event.preventDefault()} onClick={cancel}>
              {cancelLabel}
            </Button>
          </div>
          {error ? (
            <span role="alert" className="rk-control-error">
              {error}
            </span>
          ) : null}
        </>
      ) : (
        <Button
          ref={trigger}
          disabled={disabled}
          variant="ghost"
          aria-label={`${editLabel}: ${state.current || emptyLabel}`}
          onClick={() => {
            setDraft(state.current);
            setEditing(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "F2") {
              event.preventDefault();
              setEditing(true);
            }
          }}
        >
          {state.current || emptyLabel}
        </Button>
      )}
    </div>
  );
}
