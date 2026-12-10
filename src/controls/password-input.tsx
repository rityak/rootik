import { useEffect, useRef, useState } from "react";
import { useControllableState } from "../lib/controllable";
import { useMergedRefs } from "../lib/merge-refs";
import { Input, type InputProps } from "./form";
import { useFormReset, useNativeDisabled } from "./form-control";

export interface PasswordInputProps extends Omit<InputProps, "type" | "end"> {
  readonly revealed?: boolean;
  readonly defaultRevealed?: boolean;
  readonly onRevealedChange?: (revealed: boolean) => void;
  readonly showLabel?: string;
  readonly hideLabel?: string;
}
export function PasswordInput({
  ref,
  revealed,
  defaultRevealed = false,
  onRevealedChange,
  showLabel = "Show password",
  hideLabel = "Hide password",
  disabled = false,
  ...rest
}: PasswordInputProps) {
  const state = useControllableState(revealed, defaultRevealed, onRevealedChange);
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs(setInput, ref);
  const inactive = useNativeDisabled(input, disabled);
  const selection = useRef<{
    revealed: boolean;
    start: number;
    end: number;
    direction: "forward" | "backward" | "none";
  } | null>(null);
  useEffect(() => {
    const saved = selection.current;
    if (!saved || !input || input.matches(":disabled") || saved.revealed !== state.current) return;
    selection.current = null;
    input.focus({ preventScroll: true });
    input.setSelectionRange(saved.start, saved.end, saved.direction);
  }, [input, state.current]);
  useFormReset(input, () => {
    selection.current = null;
    state.reset();
    if (input && rest.value !== undefined) input.value = String(rest.value);
  });
  return (
    <Input
      {...rest}
      ref={mergedRef}
      disabled={disabled}
      type={state.current ? "text" : "password"}
      autoComplete={rest.autoComplete ?? "current-password"}
      end={
        <button
          type="button"
          className="rk-password-toggle"
          aria-label={state.current ? hideLabel : showLabel}
          aria-pressed={state.current}
          disabled={inactive}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => {
            if (!input || input.matches(":disabled")) return;
            selection.current = {
              revealed: !state.current,
              start: input.selectionStart ?? 0,
              end: input.selectionEnd ?? 0,
              direction: input.selectionDirection ?? "none",
            };
            state.set(!state.current);
          }}
        >
          {state.current ? hideLabel : showLabel}
        </button>
      }
    />
  );
}
