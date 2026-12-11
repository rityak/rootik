import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Modal, type ModalProps } from "../overlays/modal";
import { type MediaItem, Thumbnail } from "./thumbnail";

export interface LightboxProps extends Omit<ModalProps, "children" | "defaultValue"> {
  readonly items: readonly MediaItem[];
  readonly value?: string | null;
  readonly defaultValue?: string | null;
  readonly onValueChange?: (id: string | null) => void;
  readonly previousLabel?: string;
  readonly nextLabel?: string;
  readonly emptyLabel?: string;
}
export function Lightbox({
  items,
  value,
  defaultValue = null,
  onValueChange,
  previousLabel = "Previous image",
  nextLabel = "Next image",
  emptyLabel = "No image",
  title = "Image viewer",
  className,
  onKeyDown,
  ...rest
}: LightboxProps) {
  const selection = useControllableState(value, defaultValue, onValueChange);
  const visible = uniqueIds(items.map((item) => item.id)) ? items.filter((item) => !item.disabled) : [];
  const current = visible.find((item) => item.id === selection.current) ?? visible[0];
  const index = current ? visible.indexOf(current) : -1;
  const navigate = (direction: number) => {
    const next = visible[index + direction];
    if (next) selection.set(next.id);
  };
  return (
    <Modal
      {...rest}
      title={title}
      className={cx("rk-lightbox", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          event.defaultPrevented ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.nativeEvent.isComposing ||
          (event.target !== event.currentTarget &&
            (event.target as Element).closest("input,textarea,select,[contenteditable=true]"))
        )
          return;
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
          event.preventDefault();
          navigate(1);
        } else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
          event.preventDefault();
          navigate(-1);
        }
      }}
    >
      {current ? (
        <Thumbnail src={current.src} alt={current.alt} caption={current.caption} fit="contain" />
      ) : (
        <p role="status">{emptyLabel}</p>
      )}
      <div className="rk-lightbox-navigation">
        <button type="button" disabled={index <= 0} onClick={() => navigate(-1)}>
          {previousLabel}
        </button>
        <span role="status">{current ? `${index + 1} / ${visible.length}` : "0 / 0"}</span>
        <button type="button" disabled={index < 0 || index >= visible.length - 1} onClick={() => navigate(1)}>
          {nextLabel}
        </button>
      </div>
    </Modal>
  );
}
