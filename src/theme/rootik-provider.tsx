import {
  createContext,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx, type RkStyle } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { composeAmbientGradient, createTheme, getPresetTheme, themePresets, themeToCssVars } from "./presets";
import type {
  AmbientGradientPalette,
  AmbientTint,
  ClarityMode,
  DensityMode,
  GeometryStyle,
  OklchColor,
  RootikPresetName,
  RootikTheme,
  SelectPopupMode,
  ThemeMode,
} from "./types";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface RootikThemeContextValue {
  readonly theme: RootikTheme;
  readonly clarity: ClarityMode;
  readonly density: DensityMode;
  readonly geometry: GeometryStyle;
  readonly selectPopup: SelectPopupMode;
  readonly ambient: AmbientTint;
  readonly ambientPalette: AmbientGradientPalette;
  readonly fontSize: string;
  /** Portal container mounted inside `.rk-root` so overlays inherit local theme tokens & clarity mode */
  readonly portalContainer: HTMLElement | null;
  /** True when rendered inside a `<RootikProvider>` */
  readonly hasProvider: boolean;
}

const DEFAULT_THEME = /*#__PURE__*/ getPresetTheme("oneDarkNight", { mode: "dark" });
const DEFAULT_AMBIENT_PALETTE = /*#__PURE__*/ composeAmbientGradient(DEFAULT_THEME, "theme");

const RootikThemeContext = /*#__PURE__*/ createContext<RootikThemeContextValue>({
  theme: DEFAULT_THEME,
  clarity: "rich",
  density: "default",
  geometry: "soft",
  selectPopup: "native",
  ambient: "theme",
  ambientPalette: DEFAULT_AMBIENT_PALETTE,
  fontSize: "0.8125rem",
  portalContainer: null,
  hasProvider: false,
});

export function useRootikTheme(): RootikThemeContextValue {
  return useContext(RootikThemeContext);
}

export interface RootikProviderProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly children: ReactNode;
  /** Preset name or a custom RootikTheme produced by createTheme() / extractThemeFromImage() */
  readonly theme?: RootikPresetName | RootikTheme;
  /** Color scheme override ("dark" | "light") — composes cleanly with both presets and extracted themes */
  readonly mode?: ThemeMode;
  /** High-contrast background toggle: pure black in dark mode, pure white in light mode */
  readonly pureBlack?: boolean;
  /** Symmetric alias for `pureBlack` (pure black in dark mode, pure white in light mode) */
  readonly highContrastBg?: boolean;
  /** Quick accent override (e.g. Arc Spaces switching) without discarding the active base seed */
  readonly accent?: string | OklchColor;
  /** Rich atmospheric transparency vs Minimalism / High-Clarity accessibility mode */
  readonly clarity?: ClarityMode;
  /** Structural spacing density */
  readonly density?: DensityMode;
  /** Corner & control geometry profile: calm rounded ("soft", default) or tight ops console ("sharp") */
  readonly geometry?: GeometryStyle;
  /** Default popup engine for `<Select>`: native OS `<select>` or themed Rootik Popover ("custom") */
  readonly selectPopup?: SelectPopupMode;
  /** Semantic state or external color(s) blended with the active theme/image gradient */
  readonly ambient?: AmbientTint;
  /** Blending weight (0..1) of `ambient` over the base theme/image mist palette (default: 0.72) */
  readonly ambientInfluence?: number;
  /** Suppress descendant CSS transitions for two frames during theme/mode switches (default: true) */
  readonly suppressTransitionsOnThemeChange?: boolean;
  /** Base font size in px (converted to rem to respect browser scaling) or explicit CSS length (default: 0.8125rem / 13px) */
  readonly fontSize?: number | string;
}

export function RootikProvider({
  ref,
  children,
  theme = "oneDarkNight",
  mode,
  pureBlack,
  highContrastBg,
  accent,
  clarity = "rich",
  density = "default",
  geometry = "soft",
  selectPopup = "native",
  ambient = "theme",
  ambientInfluence = 0.72,
  suppressTransitionsOnThemeChange = true,
  fontSize,
  className,
  style,
  ...rest
}: RootikProviderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(rootRef, ref);

  const resolvedFontSize =
    fontSize === undefined
      ? undefined
      : typeof fontSize === "number"
        ? `${Number((fontSize / 16).toFixed(4))}rem`
        : fontSize;
  const numericScale = typeof fontSize === "number" ? Number((fontSize / 13).toFixed(4)) : 1;

  const highContrast = highContrastBg ?? pureBlack;

  const resolvedTheme = useMemo<RootikTheme>(() => {
    if (typeof theme === "string") {
      const targetMode = mode ?? "dark";
      const targetPure = highContrast ?? false;
      if (accent !== undefined) {
        return createTheme(
          { ...themePresets[theme], primary: accent },
          { mode: targetMode, pureBlack: targetPure, highContrastBg: targetPure },
        );
      }
      return getPresetTheme(theme, { mode: targetMode, pureBlack: targetPure, highContrastBg: targetPure });
    }

    const targetMode = mode ?? theme.mode;
    const currentHighContrast = theme.highContrastBg ?? theme.pureBlack;
    const targetPure = highContrast ?? currentHighContrast;
    if (accent !== undefined || targetMode !== theme.mode || targetPure !== currentHighContrast) {
      return createTheme(accent !== undefined ? { ...theme.seed, primary: accent } : theme.seed, {
        mode: targetMode,
        pureBlack: targetPure,
        highContrastBg: targetPure,
      });
    }
    return theme;
  }, [theme, mode, highContrast, accent]);

  const ambientPalette = useMemo(
    () => composeAmbientGradient(resolvedTheme, ambient, ambientInfluence),
    [resolvedTheme, ambient, ambientInfluence],
  );

  // Suppress descendant color/border transitions across theme/mode/clarity swaps (#80)
  const themeSignature = `${resolvedTheme.name}|${resolvedTheme.mode}|${resolvedTheme.pureBlack}|${resolvedTheme.tokens.primary}|${resolvedTheme.tokens.bgWorkspaceSolid}|${clarity}`;
  const previousSignature = useRef<string | null>(null);

  useIsomorphicLayoutEffect(() => {
    const el = rootRef.current;
    if (!suppressTransitionsOnThemeChange || !el) {
      previousSignature.current = themeSignature;
      return;
    }
    if (previousSignature.current === null) {
      previousSignature.current = themeSignature;
      return;
    }
    if (previousSignature.current === themeSignature) {
      return;
    }
    previousSignature.current = themeSignature;
    el.setAttribute("data-rk-theme-switching", "true");
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        el.removeAttribute("data-rk-theme-switching");
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      el.removeAttribute("data-rk-theme-switching");
    };
  }, [themeSignature, suppressTransitionsOnThemeChange]);

  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);

  const contextValue = useMemo<RootikThemeContextValue>(
    () => ({
      theme: resolvedTheme,
      clarity,
      density,
      geometry,
      selectPopup,
      ambient,
      ambientPalette,
      fontSize: resolvedFontSize ?? "0.8125rem",
      portalContainer,
      hasProvider: true,
    }),
    [
      resolvedTheme,
      clarity,
      density,
      geometry,
      selectPopup,
      ambient,
      ambientPalette,
      resolvedFontSize,
      portalContainer,
    ],
  );

  const mergedStyle = useMemo<RkStyle>(() => {
    const vars = themeToCssVars(resolvedTheme);
    return {
      ...vars,
      "--rk-glow-1": ambientPalette.css[0],
      "--rk-glow-2": ambientPalette.css[1],
      "--rk-glow-3": ambientPalette.css[2],
      ...(resolvedFontSize !== undefined ? { "--rk-font-size": resolvedFontSize } : undefined),
      ...(fontSize !== undefined ? { "--rk-scale": String(numericScale) } : undefined),
      ...style,
    };
  }, [resolvedTheme, ambientPalette, resolvedFontSize, fontSize, numericScale, style]);

  return (
    <RootikThemeContext value={contextValue}>
      <div
        ref={mergedRef}
        className={cx("rk-root", className)}
        data-rk-mode={resolvedTheme.mode}
        data-rk-clarity={clarity}
        data-rk-density={density}
        data-rk-geometry={geometry}
        data-rk-pure-black={resolvedTheme.pureBlack ? "true" : undefined}
        style={mergedStyle}
        {...rest}
      >
        {children}
        <div ref={setPortalContainer} className="rk-portal-root" />
      </div>
    </RootikThemeContext>
  );
}
