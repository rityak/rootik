import { type CSSProperties, type HTMLAttributes, type Ref, type SVGAttributes, useId } from "react";
import { cx } from "../lib/cx";
import { Surface, type SurfaceProps } from "../primitives/surface";
export type ArtworkVariant = "circuit" | "grid" | "orbits";
const paths: Readonly<Record<ArtworkVariant, string>> = {
  circuit:
    "M0 72H156L204 120H436L484 72H640M0 288H156L204 240H436L484 288H640M80 0V120L140 180V360M560 0V120L500 180V360M240 0V72H400V0M240 360V288H400V360M284 144H356V216H284Z",
  grid: "M0 60H640M0 120H640M0 180H640M0 240H640M0 300H640M80 0V360M160 0V360M240 0V360M320 0V360M400 0V360M480 0V360M560 0V360",
  orbits:
    "M140 180a180 80 0 1 0 360 0a180 80 0 1 0-360 0M240 180a80 160 0 1 0 160 0a80 160 0 1 0-160 0M80 180H560M320 0V360",
};
export interface SvgArtworkProps extends Omit<SVGAttributes<SVGSVGElement>, "children"> {
  readonly ref?: Ref<SVGSVGElement>;
  readonly variant?: ArtworkVariant;
  readonly decorative?: boolean;
  readonly label?: string;
}
export function SvgArtwork({
  ref,
  variant = "circuit",
  decorative = true,
  label = "Artwork",
  className,
  ...rest
}: SvgArtworkProps) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 640 360"
      fill="none"
      role="img"
      {...rest}
      ref={ref}
      className={cx("rk-svg-artwork", className)}
      aria-hidden={decorative || undefined}
      aria-labelledby={decorative ? undefined : id}
    >
      <title id={id}>{label}</title>
      <path d={paths[variant]} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
export interface SvgBackdropProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "tabIndex"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly variant?: ArtworkVariant;
  readonly opacity?: number;
}
export function SvgBackdrop({
  ref,
  variant = "circuit",
  opacity = 0.18,
  className,
  style,
  ...rest
}: SvgBackdropProps) {
  const alpha = Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : 0.18;
  return (
    <div
      {...rest}
      ref={ref}
      aria-hidden="true"
      inert
      className={cx("rk-svg-backdrop", className)}
      data-rk-artwork={variant}
      style={{ "--rk-artwork-opacity": alpha, ...style } as CSSProperties}
    />
  );
}
export interface SvgSurfaceProps extends SurfaceProps {
  readonly artwork?: ArtworkVariant;
  readonly artworkOpacity?: number;
}
export function SvgSurface({
  artwork = "circuit",
  artworkOpacity,
  className,
  children,
  ...rest
}: SvgSurfaceProps) {
  return (
    <Surface {...rest} className={cx("rk-svg-surface", className)}>
      <SvgBackdrop variant={artwork} opacity={artworkOpacity} />
      <div className="rk-svg-surface-content">{children}</div>
    </Surface>
  );
}
