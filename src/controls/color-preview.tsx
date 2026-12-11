import { cx, type RkStyle } from "../lib/cx";
import { type ColorValue, colorText } from "./color-value";
export function ColorPreview({
  value,
  className,
}: {
  readonly value: ColorValue | null;
  readonly className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx("rk-color-preview", className)}
      style={{ "--rk-color-preview": colorText(value) || "transparent" } as RkStyle}
    >
      <span className="rk-color-checker">
        <span />
        <span />
        <span />
        <span />
      </span>
      <span className="rk-color-ink" />
      {value ? null : <span className="rk-color-empty">×</span>}
    </span>
  );
}
