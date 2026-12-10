import { type HTMLAttributes, type Ref, useEffect, useState } from "react";
import { Button } from "../controls/button";
import { Checkbox } from "../controls/checkbox";
import { Input } from "../controls/form";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
export interface SelectPanelOption {
  readonly value: string;
  readonly label: string;
  readonly count?: number;
  readonly disabled?: boolean;
}
export interface SelectPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "defaultValue"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly options: readonly SelectPanelOption[];
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (value: readonly string[]) => void;
  readonly onApply?: (value: readonly string[]) => void;
  readonly onCancel?: () => void;
  readonly label?: string;
  readonly searchLabel?: string;
  readonly applyLabel?: string;
  readonly cancelLabel?: string;
  readonly emptyLabel?: string;
}
export function SelectPanel({
  ref,
  options,
  value,
  defaultValue = [],
  onValueChange,
  onApply,
  onCancel,
  label = "Filter options",
  searchLabel = "Search options",
  applyLabel = "Apply",
  cancelLabel = "Cancel",
  emptyLabel = "No options",
  className,
  ...rest
}: SelectPanelProps) {
  const applied = useControllableState<readonly string[]>(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState<readonly string[]>(applied.current);
  const [query, setQuery] = useState("");
  const key = JSON.stringify(applied.current);
  // biome-ignore lint/correctness/useExhaustiveDependencies: Only a changed applied value starts a new draft session, not a new array identity.
  useEffect(() => {
    setDraft(applied.current);
  }, [key]);
  const seen = new Set<string>();
  const known = options.filter((option) => {
    if (seen.has(option.value)) return false;
    seen.add(option.value);
    return true;
  });
  const shown = known.filter((option) =>
    option.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  return (
    <div {...rest} ref={ref} className={cx("rk-select-panel", className)}>
      <Input
        aria-label={searchLabel}
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
      />
      <fieldset className="rk-select-panel-options">
        <legend>{label}</legend>
        {shown.length ? (
          shown.map((option) => (
            <Checkbox
              key={option.value}
              disabled={option.disabled}
              checked={draft.includes(option.value)}
              label={
                <>
                  {option.label}
                  {option.count !== undefined ? (
                    <span className="rk-option-count">{option.count}</span>
                  ) : null}
                </>
              }
              onCheckedChange={(checked) =>
                setDraft(
                  checked
                    ? [...new Set([...draft, option.value])]
                    : draft.filter((entry) => entry !== option.value),
                )
              }
            />
          ))
        ) : (
          <span>{emptyLabel}</span>
        )}
      </fieldset>
      <div className="rk-workspace-actions">
        <Button
          variant="primary"
          onClick={() => {
            const next = [...new Set(draft)];
            if (JSON.stringify(next) !== key) applied.set(next);
            onApply?.(next);
          }}
        >
          {applyLabel}
        </Button>
        <Button
          onClick={() => {
            setDraft(applied.current);
            setQuery("");
            onCancel?.();
          }}
        >
          {cancelLabel}
        </Button>
      </div>
    </div>
  );
}
