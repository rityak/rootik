import { type InputHTMLAttributes, type Ref, useEffect, useId, useRef, useState } from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Input } from "./form";
import { idRefs, useFormReset, useNativeDisabled } from "./form-control";
export interface TokenFieldProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "value" | "defaultValue" | "type" | "size" | "onChange"
  > {
  readonly ref?: Ref<HTMLInputElement>;
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (value: readonly string[]) => void;
  readonly validateToken?: (token: string) => string | null | undefined;
  readonly separators?: readonly string[];
  readonly duplicateLabel?: string;
  readonly requiredLabel?: string;
  readonly removeLabel?: (token: string) => string;
}
export function TokenField({
  ref,
  value,
  defaultValue = [],
  onValueChange,
  validateToken,
  separators = [],
  duplicateLabel = "Token already exists",
  requiredLabel = "Add at least one token",
  removeLabel,
  name,
  form,
  required,
  disabled = false,
  readOnly,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...rest
}: TokenFieldProps) {
  const tokens = useControllableState<readonly string[]>(value, defaultValue, onValueChange);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const merged = useMergedRefs(ref, setInput);
  const inactive = useNativeDisabled(input, disabled);
  const id = useId();
  const chipRefs = useRef(new Map<string, HTMLButtonElement>());
  const current = [...new Set(tokens.current)];
  const validity = error || (required && !current.length ? requiredLabel : "");
  useEffect(() => {
    input?.setCustomValidity(validity);
  }, [input, validity]);
  useFormReset(input, () => {
    const next = tokens.reset();
    setQuery("");
    setError("");
    if (input) {
      input.value = "";
      input.setCustomValidity(required && !next.length ? requiredLabel : "");
    }
  });
  const remove = (token: string) => {
    if (!inactive && !readOnly && input && !input.matches(":disabled")) {
      tokens.set(current.filter((entry) => entry !== token));
      setError("");
      input?.focus();
    }
  };
  const commit = () => {
    const token = query.trim();
    if (!token || inactive || readOnly || !input || input.matches(":disabled")) return;
    const message = current.includes(token) ? duplicateLabel : validateToken?.(token);
    if (message) {
      setError(message);
      return;
    }
    tokens.set([...current, token]);
    setQuery("");
    setError("");
  };
  return (
    <div className={cx("rk-token-field", className)}>
      <div className="rk-token-list">
        {current.map((token) => (
          <span className="rk-token" key={token}>
            <span>{token}</span>
            {!readOnly ? (
              <button
                ref={(node) => {
                  if (node) chipRefs.current.set(token, node);
                  else chipRefs.current.delete(token);
                }}
                type="button"
                disabled={inactive}
                aria-label={removeLabel?.(token) ?? `Remove ${token}`}
                onClick={() => remove(token)}
                onKeyDown={(event) => {
                  if (event.key === "Backspace" || event.key === "Delete") {
                    event.preventDefault();
                    remove(token);
                  }
                }}
              >
                ×
              </button>
            ) : null}
            <input type="hidden" name={name} form={form} value={token} disabled={disabled} />
          </span>
        ))}
      </div>
      <Input
        {...rest}
        ref={merged}
        form={form}
        disabled={disabled}
        readOnly={readOnly}
        value={query}
        aria-required={required || undefined}
        aria-invalid={invalid || !!error || undefined}
        aria-describedby={idRefs(describedBy, error ? `${id}-error` : undefined)}
        onChange={(event) => {
          setQuery(event.currentTarget.value);
          setError("");
        }}
        onKeyDown={(event) => {
          rest.onKeyDown?.(event);
          if (event.defaultPrevented || event.nativeEvent.isComposing) return;
          if (event.key === "Enter" || separators.includes(event.key)) {
            event.preventDefault();
            commit();
          } else if (event.key === "Backspace" && !query && current.length) {
            event.preventDefault();
            const last = current[current.length - 1];
            if (last) chipRefs.current.get(last)?.focus();
          }
        }}
      />
      {error ? (
        <span id={`${id}-error`} role="status" className="rk-control-error">
          {error}
        </span>
      ) : null}
    </div>
  );
}
