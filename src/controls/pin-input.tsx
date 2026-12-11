import { type ChangeEvent, type CSSProperties, useEffect, useRef, useState } from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Input, type InputProps } from "./form";
import { useFormReset } from "./form-control";

export interface PinInputProps
  extends Omit<InputProps, "value" | "defaultValue" | "type" | "maxLength" | "minLength" | "pattern"> {
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly onComplete?: (value: string) => void;
  readonly length?: number;
  readonly alphabet?: "digits" | "alphanumeric";
  readonly incompleteMessage?: string;
}
export function PinInput({
  ref,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  length = 6,
  alphabet = "digits",
  incompleteMessage = "Enter the complete code",
  className,
  style,
  onChange,
  onCompositionStart,
  onCompositionEnd,
  ...rest
}: PinInputProps) {
  const count = Number.isFinite(length) ? Math.min(32, Math.max(1, Math.floor(length))) : 6;
  const normalize = (text: string) =>
    (alphabet === "digits"
      ? text.replace(/[^0-9]/g, "")
      : text.replace(/[^a-z0-9]/gi, "").toUpperCase()
    ).slice(0, count);
  const state = useControllableState(value, defaultValue, onValueChange);
  const canonical = normalize(state.current);
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs(setInput, ref);
  const [draft, setDraft] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const complete = useRef(onComplete);
  complete.current = onComplete;
  useFormReset(input, () => {
    setPending(null);
    setDraft(null);
    const next = normalize(state.reset());
    if (input) input.value = next;
  });
  useEffect(() => {
    input?.setCustomValidity(canonical.length > 0 && canonical.length !== count ? incompleteMessage : "");
  }, [input, canonical, count, incompleteMessage]);
  useEffect(() => {
    if (pending === null) return;
    setPending(null);
    if (
      pending === canonical &&
      canonical.length === count &&
      !input?.matches(":disabled") &&
      !input?.readOnly
    ) {
      complete.current?.(canonical);
    }
  }, [canonical, count, pending, input]);
  const commit = (text: string) => {
    if (input?.matches(":disabled") || input?.readOnly) return;
    const next = normalize(text);
    setPending(next !== canonical ? next : null);
    state.set(next);
  };
  return (
    <Input
      {...rest}
      ref={mergedRef}
      mono
      type="text"
      inputMode={alphabet === "digits" ? "numeric" : "text"}
      autoComplete={rest.autoComplete ?? "one-time-code"}
      spellCheck={false}
      autoCapitalize={alphabet === "digits" ? "off" : "characters"}
      pattern={alphabet === "digits" ? `[0-9]{${count}}` : `[A-Z0-9]{${count}}`}
      value={draft ?? canonical}
      className={cx("rk-pin-input", className)}
      style={{ "--rk-pin-length": count, ...style } as CSSProperties}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        onChange?.(event);
        if (draft !== null || (event.nativeEvent instanceof InputEvent && event.nativeEvent.isComposing))
          setDraft(event.currentTarget.value);
        else if (!event.defaultPrevented) commit(event.currentTarget.value);
      }}
      onCompositionStart={(event) => {
        setDraft(event.currentTarget.value);
        onCompositionStart?.(event);
      }}
      onCompositionEnd={(event) => {
        setDraft(null);
        if (!event.defaultPrevented) commit(event.currentTarget.value);
        onCompositionEnd?.(event);
      }}
    />
  );
}
