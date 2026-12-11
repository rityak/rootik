import { type Ref, type SVGAttributes, useId, useMemo } from "react";
import { cx } from "../lib/cx";
import { qrMatrix } from "./qr-model";

export interface QrCodeProps extends Omit<SVGAttributes<SVGSVGElement>, "children" | "value"> {
  readonly ref?: Ref<SVGSVGElement>;
  readonly value: string;
  readonly label?: string;
  readonly invalidLabel?: string;
  readonly size?: number;
}
export function QrCode({
  ref,
  value,
  label = "QR code",
  invalidLabel = "QR value must contain 1–270 valid UTF-8 bytes",
  size = 180,
  className,
  ...rest
}: QrCodeProps) {
  const matrix = useMemo(() => qrMatrix(value), [value]);
  const id = useId();
  const width = Number.isFinite(size) ? Math.min(2048, Math.max(64, size)) : 180;
  const dimension = (matrix?.length ?? 21) + 8;
  const path = matrix
    ?.flatMap((line, y) => line.flatMap((dark, x) => (dark ? [`M${x + 4} ${y + 4}h1v1h-1z`] : [])))
    .join("");
  return (
    <svg
      role="img"
      aria-labelledby={id}
      {...rest}
      ref={ref}
      className={cx("rk-qr-code", className)}
      data-rk-invalid={!matrix || undefined}
      viewBox={`0 0 ${dimension} ${dimension}`}
      width={width}
      height={width}
    >
      <title id={id}>{matrix ? label : invalidLabel}</title>
      {matrix ? (
        <>
          <desc>{value}</desc>
          <rect className="rk-qr-paper" width={dimension} height={dimension} />
          <path className="rk-qr-ink" d={path} />
        </>
      ) : (
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
          !
        </text>
      )}
    </svg>
  );
}
