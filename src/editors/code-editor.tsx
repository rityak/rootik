import { type Ref, type TextareaHTMLAttributes, useEffect, useId, useRef, useState } from "react";
import { useFormReset } from "../controls/form-control";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";

export interface CodeEditorProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue"> {
  readonly ref?: Ref<HTMLTextAreaElement>;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly lineNumbers?: boolean;
  readonly captureTab?: boolean;
  readonly indent?: "  " | "    " | "\t";
  readonly instructions?: string;
  readonly wrapperClassName?: string;
}
function indentText(text: string, start: number, end: number, indent: string, outdent: boolean) {
  if (!outdent && start === end)
    return {
      text: text.slice(0, start) + indent + text.slice(end),
      start: start + indent.length,
      end: start + indent.length,
    };
  const first = start === 0 ? 0 : text.lastIndexOf("\n", start - 1) + 1;
  const limit = end > start && text[end - 1] === "\n" ? end - 1 : end;
  const boundary = text.indexOf("\n", limit),
    last = boundary < 0 ? text.length : boundary;
  const lines = text.slice(first, last).split("\n");
  let firstDelta = 0,
    totalDelta = 0;
  const changed = lines
    .map((line, index) => {
      const remove = outdent
        ? line.startsWith("\t")
          ? 1
          : Math.min(indent === "\t" ? 2 : indent.length, line.match(/^ */)?.[0].length ?? 0)
        : 0;
      const delta = outdent ? -remove : indent.length;
      if (!index) firstDelta = delta;
      totalDelta += delta;
      return outdent ? line.slice(remove) : indent + line;
    })
    .join("\n");
  return {
    text: text.slice(0, first) + changed + text.slice(last),
    start: Math.max(first, start + firstDelta),
    end: Math.max(first, end + totalDelta),
  };
}
export function CodeEditor({
  ref,
  value,
  defaultValue = "",
  onValueChange,
  lineNumbers = true,
  captureTab = false,
  indent = "  ",
  instructions = "Tab inserts indentation when enabled. Control+M toggles Tab capture. Other shortcuts remain native.",
  className,
  wrapperClassName,
  onChange,
  onKeyDown,
  onScroll,
  "aria-describedby": describedBy,
  ...rest
}: CodeEditorProps) {
  const state = useControllableState(value, defaultValue, onValueChange);
  const [input, setInput] = useState<HTMLTextAreaElement | null>(null),
    [tabCaptured, setTabCaptured] = useState(true);
  const mergedRef = useMergedRefs(setInput, ref),
    gutter = useRef<HTMLDivElement>(null),
    id = useId();
  const [pending, setPending] = useState<{ text: string; start: number; end: number } | null>(null);
  useFormReset(input, () => {
    setPending(null);
    const next = state.reset();
    if (input) input.value = next;
  });
  useEffect(() => {
    const candidate = pending;
    if (!candidate) return;
    setPending(null);
    if (candidate && candidate.text === state.current && input && input.ownerDocument.activeElement === input)
      input.setSelectionRange(candidate.start, candidate.end);
  }, [pending, state.current, input]);
  let count = 1,
    position = -1;
  if (lineNumbers)
    while (count < 5000) {
      position = state.current.indexOf("\n", position + 1);
      if (position === -1) break;
      count++;
    }
  return (
    <div className={cx("rk-code-editor", wrapperClassName)} data-rk-lines={lineNumbers || undefined}>
      {lineNumbers && (
        <div ref={gutter} className="rk-code-editor-gutter" aria-hidden="true">
          {Array.from({ length: count }, (_, index) => index + 1).join("\n")}
        </div>
      )}
      <textarea
        {...rest}
        ref={mergedRef}
        className={cx("rk-code-editor-input", className)}
        value={state.current}
        spellCheck={rest.spellCheck ?? false}
        autoCapitalize="off"
        autoCorrect="off"
        wrap="off"
        aria-describedby={[describedBy, captureTab ? id : undefined].filter(Boolean).join(" ") || undefined}
        onChange={(event) => {
          onChange?.(event);
          if (!event.defaultPrevented) state.set(event.currentTarget.value);
        }}
        onScroll={(event) => {
          if (gutter.current) gutter.current.scrollTop = event.currentTarget.scrollTop;
          onScroll?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.metaKey)
            return;
          if (captureTab && event.ctrlKey && event.key.toLowerCase() === "m") {
            event.preventDefault();
            setTabCaptured((current) => !current);
            return;
          }
          if (
            event.key !== "Tab" ||
            !captureTab ||
            !tabCaptured ||
            event.ctrlKey ||
            event.currentTarget.readOnly ||
            event.currentTarget.matches(":disabled")
          )
            return;
          event.preventDefault();
          const next = indentText(
            state.current,
            event.currentTarget.selectionStart,
            event.currentTarget.selectionEnd,
            indent,
            event.shiftKey,
          );
          setPending(next);
          state.set(next.text);
        }}
      />
      {captureTab && (
        <span id={id} className="rk-sr-only">
          {instructions} {tabCaptured ? "Tab capture on" : "Tab capture off"}
        </span>
      )}
    </div>
  );
}
