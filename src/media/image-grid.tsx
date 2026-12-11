import type { CSSProperties, HTMLAttributes, Ref } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { type MediaItem, Thumbnail } from "./thumbnail";

export interface ImageGridProps
  extends Omit<HTMLAttributes<HTMLUListElement>, "children" | "onSelect" | "defaultValue"> {
  readonly ref?: Ref<HTMLUListElement>;
  readonly items: readonly MediaItem[];
  readonly label?: string;
  readonly interactive?: boolean;
  readonly value?: string | null;
  readonly defaultValue?: string | null;
  readonly onValueChange?: (id: string | null) => void;
  readonly onItemActivate?: (id: string) => void;
  readonly minItemWidth?: number;
}
export function ImageGrid({
  ref,
  items,
  label = "Images",
  interactive = false,
  value,
  defaultValue = null,
  onValueChange,
  onItemActivate,
  minItemWidth = 120,
  className,
  style,
  ...rest
}: ImageGridProps) {
  const selection = useControllableState(value, defaultValue, onValueChange);
  const valid = uniqueIds(items.map((item) => item.id));
  const width = Number.isFinite(minItemWidth) ? Math.min(600, Math.max(48, minItemWidth)) : 120;
  return (
    <ul
      aria-label={label}
      {...rest}
      ref={ref}
      className={cx("rk-image-grid", className)}
      style={{ "--rk-image-min": `${width}px`, ...style } as CSSProperties}
    >
      {valid ? (
        items.map((item) => (
          <li
            key={item.id}
            data-rk-item={item.id}
            data-rk-selected={selection.current === item.id || undefined}
          >
            <Thumbnail
              src={item.src}
              alt={item.alt}
              caption={item.caption}
              imageProps={{ loading: "lazy" }}
            />
            {interactive && (
              <button
                className="rk-image-grid-action"
                type="button"
                disabled={item.disabled}
                aria-label={item.alt || item.caption || item.id}
                aria-pressed={selection.current === item.id}
                onClick={() => {
                  selection.set(item.id);
                  onItemActivate?.(item.id);
                }}
              />
            )}
          </li>
        ))
      ) : (
        <li>
          <Callout tone="danger" role="alert">
            Image IDs must be unique
          </Callout>
        </li>
      )}
    </ul>
  );
}
