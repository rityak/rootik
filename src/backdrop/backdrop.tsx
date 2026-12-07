import { type HTMLAttributes, type Ref, useEffect, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { useRootikTheme } from "../theme/rootik-provider";
import type { RgbTuple } from "../theme/types";

export type BackdropMode = "animated" | "baked" | "static" | "image" | "off";

export type BackdropIntensity = "soft" | "vivid";

export interface BackdropProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /** Rendering strategy: low-res animated canvas, 1-frame baked canvas, static CSS, wallpaper image, or off */
  readonly mode?: BackdropMode;
  /** Atmospheric glow strength */
  readonly intensity?: BackdropIntensity;
  /** Enable baked static SVG film-grain dither (disabled automatically in minimal clarity mode) */
  readonly grain?: boolean;
  /** Wallpaper image URL (used when mode="image") */
  readonly imageSrc?: string;
  /** Positioning mode: contained inside AppShell ("absolute") or viewport-locked ("fixed") */
  readonly position?: "absolute" | "fixed";
}

interface MistOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  colorIndex: 0 | 1 | 2;
}

const EASED_STOPS: readonly (readonly [number, number])[] = [
  [0.0, 1.0],
  [0.08, 0.92],
  [0.16, 0.79],
  [0.25, 0.64],
  [0.35, 0.48],
  [0.45, 0.34],
  [0.55, 0.22],
  [0.65, 0.13],
  [0.75, 0.068],
  [0.85, 0.028],
  [0.93, 0.008],
  [1.0, 0.0],
];

/** Low internal resolution dramatically cuts GPU fill cost while hardware upscaling smooths banding */
const BUFFER_WIDTH = 320;
const BUFFER_HEIGHT = 200;
const MIN_FRAME_MS = 36; // ~28 fps cap for calm atmospheric drift

function createOrbs(): MistOrb[] {
  return Array.from({ length: 10 }, (_, i) => ({
    x: (i * 0.19 + 0.12) % 1,
    y: (i * 0.27 + 0.14) % 1,
    vx: Math.cos(i * 1.3) * 0.00024,
    vy: Math.sin(i * 1.7) * 0.00024,
    size: 0.32 + (i % 4) * 0.08,
    phase: i * 0.9,
    colorIndex: (i % 3) as 0 | 1 | 2,
  }));
}

function drawMistFrame(
  ctx: CanvasRenderingContext2D,
  orbs: readonly MistOrb[],
  colors: readonly [RgbTuple, RgbTuple, RgbTuple],
  alpha: number,
  count: number,
  isLight: boolean,
  now: number,
  advance: boolean,
): void {
  ctx.clearRect(0, 0, BUFFER_WIDTH, BUFFER_HEIGHT);
  if (alpha <= 0) {
    return;
  }

  const baseDim = Math.max(BUFFER_WIDTH, BUFFER_HEIGHT) * 0.68;
  ctx.save();
  ctx.globalCompositeOperation = isLight ? "source-over" : "screen";

  for (let i = 0; i < count; i += 1) {
    const orb = orbs[i];
    if (!orb) {
      continue;
    }

    if (advance) {
      orb.x += orb.vx + Math.sin(now * 0.00022 + orb.phase) * 0.0001;
      orb.y += orb.vy + Math.cos(now * 0.00019 + orb.phase) * 0.0001;
      if (orb.x < -0.18) orb.x = 1.18;
      if (orb.x > 1.18) orb.x = -0.18;
      if (orb.y < -0.18) orb.y = 1.18;
      if (orb.y > 1.18) orb.y = -0.18;
    }

    const cx = orb.x * BUFFER_WIDTH;
    const cy = orb.y * BUFFER_HEIGHT;
    const pulse = advance ? 0.94 + 0.06 * Math.sin(now * 0.00048 + orb.phase) : 1;
    const radius = baseDim * orb.size * pulse;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    const [r, g, b] = colors[orb.colorIndex];
    const peak = alpha * (isLight ? 0.55 : 1) * (orb.colorIndex === 0 ? 1 : 0.78);

    for (const [pos, weight] of EASED_STOPS) {
      grad.addColorStop(pos, `rgba(${r}, ${g}, ${b}, ${(peak * weight).toFixed(4)})`);
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function Backdrop({
  ref,
  mode = "baked",
  intensity = "soft",
  grain = true,
  imageSrc,
  position = "absolute",
  className,
  ...rest
}: BackdropProps) {
  const { theme, clarity } = useRootikTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbsRef = useRef<MistOrb[] | null>(null);
  const [prefersReducedTransparency, setPrefersReducedTransparency] = useState(() =>
    typeof window !== "undefined"
      ? (window.matchMedia?.("(prefers-reduced-transparency: reduce)").matches ?? false)
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return;
    }
    const mql = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedTransparency(event.matches);
    setPrefersReducedTransparency(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const isMinimal = clarity === "minimal" || prefersReducedTransparency;
  const usesCanvas = !isMinimal && (mode === "animated" || mode === "baked");

  useEffect(() => {
    if (!usesCanvas) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    if (!orbsRef.current) {
      orbsRef.current = createOrbs();
    }
    const orbs = orbsRef.current;

    const alpha = intensity === "vivid" ? 0.38 : 0.22;
    const count = intensity === "vivid" ? 10 : 8;
    const isLight = theme.mode === "light";

    const mql =
      typeof window !== "undefined" ? window.matchMedia?.("(prefers-reduced-motion: reduce)") : undefined;

    let rafId = 0;
    let lastDraw = 0;
    let reducedMotion = mql?.matches ?? false;

    const tick = (now: number) => {
      if (document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }
      if (now - lastDraw >= MIN_FRAME_MS) {
        lastDraw = now;
        drawMistFrame(ctx, orbs, theme.mistRgb, alpha, count, isLight, now, true);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== 0 || mode === "baked" || reducedMotion || document.hidden) {
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleReducedMotion = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
        drawMistFrame(ctx, orbs, theme.mistRgb, alpha, count, isLight, 0, false);
      } else {
        startLoop();
      }
    };

    // Paint immediately so there is no blank first frame (0% idle CPU in baked/reduced-motion)
    drawMistFrame(ctx, orbs, theme.mistRgb, alpha, count, isLight, performance.now(), false);

    if (mode === "baked") {
      return;
    }

    document.addEventListener("visibilitychange", handleVisibility);
    mql?.addEventListener("change", handleReducedMotion);
    startLoop();

    return () => {
      stopLoop();
      document.removeEventListener("visibilitychange", handleVisibility);
      mql?.removeEventListener("change", handleReducedMotion);
    };
  }, [usesCanvas, mode, intensity, theme]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cx("rk-backdrop", className)}
      data-rk-backdrop-mode={mode}
      data-rk-intensity={intensity}
      data-rk-position={position}
      {...rest}
    >
      {usesCanvas ? (
        <canvas ref={canvasRef} className="rk-backdrop-canvas" width={BUFFER_WIDTH} height={BUFFER_HEIGHT} />
      ) : null}

      {!isMinimal && mode === "static" ? <div className="rk-backdrop-static" /> : null}

      {!isMinimal && mode === "image" && imageSrc ? (
        <>
          <img className="rk-backdrop-image" src={imageSrc} alt="" />
          <div className="rk-backdrop-scrim" />
        </>
      ) : null}

      {!isMinimal && grain && mode !== "off" ? <div className="rk-backdrop-grain" /> : null}
    </div>
  );
}
