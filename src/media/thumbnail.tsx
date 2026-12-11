import type { HTMLAttributes, ImgHTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";
import { ImageContent } from "./image-content";

export interface MediaItem {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
  readonly disabled?: boolean;
}
export interface ThumbnailProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  readonly ref?: Ref<HTMLElement>;
  readonly src?: string;
  readonly alt: string;
  readonly caption?: ReactNode;
  readonly fallback?: ReactNode;
  readonly fit?: "cover" | "contain";
  readonly imageProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">;
}
export function Thumbnail({
  ref,
  src,
  alt,
  caption,
  fallback,
  fit = "cover",
  imageProps,
  className,
  ...rest
}: ThumbnailProps) {
  return (
    <figure {...rest} ref={ref} className={cx("rk-thumbnail", className)} data-rk-fit={fit}>
      <div className="rk-thumbnail-frame">
        <ImageContent
          {...imageProps}
          key={`${src ?? ""}:${imageProps?.srcSet ?? ""}`}
          src={src}
          alt={alt}
          fallback={fallback}
        />
      </div>
      {caption != null && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
