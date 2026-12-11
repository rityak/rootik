import { type ImgHTMLAttributes, type ReactNode, useState } from "react";
import { cx } from "../lib/cx";

/** Mount keyed by source so a failed request cannot poison its replacement. */
export function ImageContent({
  src,
  alt,
  fallback,
  className,
  onError,
  onLoad,
  ...rest
}: ImgHTMLAttributes<HTMLImageElement> & { readonly fallback?: ReactNode }) {
  const [failed, setFailed] = useState(false);
  return src && !failed ? (
    <img
      {...rest}
      className={cx("rk-media-image", className)}
      src={src}
      alt={alt}
      onLoad={onLoad}
      onError={(event) => {
        setFailed(true);
        onError?.(event);
      }}
    />
  ) : (
    <span
      className="rk-media-fallback"
      role="img"
      aria-label={alt || undefined}
      aria-hidden={!alt || undefined}
    >
      {fallback ?? "◇"}
    </span>
  );
}
