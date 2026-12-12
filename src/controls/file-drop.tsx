import { type InputHTMLAttributes, type Ref, useId, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { useFormReset, useNativeDisabled } from "./form-control";
export interface FileRejection {
  readonly file: File;
  readonly reason: "type" | "size" | "count" | "unsupported";
}
export interface FileDropProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "defaultValue" | "size" | "onChange"
  > {
  readonly ref?: Ref<HTMLInputElement>;
  readonly onFilesChange?: (files: readonly File[]) => void;
  readonly onReject?: (files: readonly FileRejection[]) => void;
  readonly maxSize?: number;
  readonly maxFiles?: number;
  readonly label?: string;
  readonly hint?: string;
  readonly rejectedLabel?: string;
  readonly unsupportedLabel?: string;
}
function accepts(file: File, accept: string) {
  return (
    !accept.trim() ||
    accept.split(",").some((part) => {
      const entry = part.trim().toLowerCase();
      return entry.startsWith(".")
        ? file.name.toLowerCase().endsWith(entry)
        : entry.endsWith("/*")
          ? file.type.toLowerCase().startsWith(entry.slice(0, -1))
          : file.type.toLowerCase() === entry;
    })
  );
}
export function FileDrop({
  ref,
  onFilesChange,
  onReject,
  maxSize = Number.POSITIVE_INFINITY,
  maxFiles,
  label = "Choose or drop files",
  hint,
  rejectedLabel = "Files rejected",
  unsupportedLabel = "Use the file chooser in this browser",
  accept = "",
  multiple = false,
  disabled = false,
  className,
  id,
  ...rest
}: FileDropProps) {
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const merged = useMergedRefs(ref, setInput);
  const inactive = useNativeDisabled(input, disabled);
  const autoId = useId();
  const [files, setFiles] = useState<readonly { file: File; key: string }[]>([]);
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const sequence = useRef(0);
  const previous = useRef<FileList | null>(null);
  const depth = useRef(0);
  useFormReset(input, () => {
    setFiles([]);
    setMessage("");
    setDragging(false);
    depth.current = 0;
    previous.current = null;
  });
  const receive = (incoming: readonly File[], fromDrop: boolean) => {
    if (!input || inactive || input.matches(":disabled")) return;
    const limit = multiple ? (Number.isFinite(maxFiles) ? Math.max(0, maxFiles ?? 0) : Infinity) : 1;
    const rejected: FileRejection[] = incoming.flatMap((file) => {
      const reason =
        incoming.length > limit
          ? "count"
          : Number.isFinite(maxSize) && file.size > maxSize
            ? "size"
            : !accepts(file, accept)
              ? "type"
              : null;
      return reason ? [{ file, reason }] : [];
    });
    if (rejected.length) {
      if (!fromDrop) {
        try {
          input.files = previous.current;
        } catch {
          input.value = "";
          previous.current = null;
          setFiles([]);
          onFilesChange?.([]);
        }
      }
      setMessage(rejectedLabel);
      onReject?.(rejected);
      return;
    }
    if (fromDrop) {
      try {
        const transfer = new DataTransfer();
        for (const file of incoming) transfer.items.add(file);
        input.files = transfer.files;
      } catch {
        setMessage(unsupportedLabel);
        onReject?.(incoming.map((file) => ({ file, reason: "unsupported" })));
        return;
      }
    }
    previous.current = input.files;
    const accepted = [...(input.files ?? [])];
    setFiles(accepted.map((file) => ({ file, key: String(++sequence.current) })));
    setMessage("");
    onFilesChange?.(accepted);
  };
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Drag is an enhancement to the native keyboard-accessible file chooser.
    <div
      className={cx("rk-file-drop", className)}
      data-rk-dragging={dragging || undefined}
      data-rk-disabled={inactive ? "true" : undefined}
      onDragEnter={(event) => {
        if (!inactive) {
          event.preventDefault();
          depth.current++;
          setDragging(true);
        }
      }}
      onDragOver={(event) => {
        if (!inactive) event.preventDefault();
      }}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);
        if (!depth.current) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        depth.current = 0;
        setDragging(false);
        if (!inactive) receive([...event.dataTransfer.files], true);
      }}
    >
      <label htmlFor={id ?? autoId}>{label}</label>
      {hint ? (
        <span id={`${autoId}-hint`} className="rk-file-drop-hint">
          {hint}
        </span>
      ) : null}
      <input
        {...rest}
        ref={merged}
        id={id ?? autoId}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-describedby={
          [rest["aria-describedby"], hint ? `${autoId}-hint` : null, message ? `${autoId}-message` : null]
            .filter(Boolean)
            .join(" ") || undefined
        }
        onChange={(event) => receive([...(event.currentTarget.files ?? [])], false)}
      />
      {files.length ? (
        <ul>
          {files.map(({ file, key }) => (
            <li key={key}>{file.name}</li>
          ))}
        </ul>
      ) : null}
      <span id={`${autoId}-message`} className="rk-file-drop-message" role="status">
        {message}
      </span>
    </div>
  );
}
