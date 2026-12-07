import { createContext, type HTMLAttributes, type ReactNode, type Ref, useContext, useMemo } from "react";
import { cx, type RkStyle } from "../lib/cx";
import { createTheme, getPresetTheme, themePresets, themeToCssVars } from "./presets";
import type { ClarityMode, DensityMode, OklchColor, RootikPresetName, RootikTheme, ThemeMode } from "./types";

export interface RootikThemeContextValue {
  readonly theme: RootikTheme;
  readonly clarity: ClarityMode;
  readonly density: DensityMode;
  readonly fontSize: string;
}

const DEFAULT_THEME = getPresetTheme("oneDarkNight", { mode: "dark" });

const RootikThemeContext = createContext<RootikThemeContextValue>({
  theme: DEFAULT_THEME,
  clarity: "rich",
  density: "default",
  fontSize: "13px",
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
  /** Pure OLED black background toggle in dark mode (Noctalia-style pure_black_dark) */
  readonly pureBlack?: boolean;
  /** Quick accent override (e.g. Arc Spaces switching) without discarding the active base seed */
  readonly accent?: string | OklchColor;
  /** Rich atmospheric transparency vs Minimalism / High-Clarity accessibility mode */
  readonly clarity?: ClarityMode;
  /** Structural spacing density */
  readonly density?: DensityMode;
  /** Base font size in px (converted to rem to respect browser scaling) or explicit CSS length (default: 0.8125rem / 13px) */
  readonly fontSize?: number | string;
}

export function RootikProvider({
  ref,
  children,
  theme = "oneDarkNight",
  mode,
  pureBlack,
  accent,
  clarity = "rich",
  density = "default",
  fontSize,
  className,
  style,
  ...rest
}: RootikProviderProps) {
  const resolvedFontSize =
    fontSize === undefined
      ? undefined
      : typeof fontSize === "number"
        ? `${Number((fontSize / 16).toFixed(4))}rem`
        : fontSize;
  const numericScale = typeof fontSize === "number" ? Number((fontSize / 13).toFixed(4)) : 1;

  const resolvedTheme = useMemo<RootikTheme>(() => {
    if (typeof theme === "string") {
      const targetMode = mode ?? "dark";
      const targetPureBlack = pureBlack ?? false;
      if (accent !== undefined) {
        return createTheme(
          { ...themePresets[theme], primary: accent },
          { mode: targetMode, pureBlack: targetPureBlack },
        );
      }
      return getPresetTheme(theme, { mode: targetMode, pureBlack: targetPureBlack });
    }

    const targetMode = mode ?? theme.mode;
    const targetPureBlack = pureBlack ?? theme.pureBlack;
    if (accent !== undefined || targetMode !== theme.mode || targetPureBlack !== theme.pureBlack) {
      return createTheme(accent !== undefined ? { ...theme.seed, primary: accent } : theme.seed, {
        mode: targetMode,
        pureBlack: targetPureBlack,
      });
    }
    return theme;
  }, [theme, mode, pureBlack, accent]);

  const contextValue = useMemo<RootikThemeContextValue>(
    () => ({
      theme: resolvedTheme,
      clarity,
      density,
      fontSize: resolvedFontSize ?? "0.8125rem",
    }),
    [resolvedTheme, clarity, density, resolvedFontSize],
  );

  const mergedStyle = useMemo<RkStyle>(() => {
    const vars = themeToCssVars(resolvedTheme);
    return {
      ...vars,
      ...(resolvedFontSize !== undefined ? { "--rk-font-size": resolvedFontSize } : undefined),
      ...(fontSize !== undefined ? { "--rk-scale": String(numericScale) } : undefined),
      ...style,
    };
  }, [resolvedTheme, resolvedFontSize, fontSize, numericScale, style]);

  return (
    <RootikThemeContext value={contextValue}>
      <div
        ref={ref}
        className={cx("rk-root", className)}
        data-rk-mode={resolvedTheme.mode}
        data-rk-clarity={clarity}
        data-rk-density={density}
        data-rk-pure-black={resolvedTheme.pureBlack ? "true" : undefined}
        style={mergedStyle}
        {...rest}
      >
        {children}
      </div>
    </RootikThemeContext>
  );
}
