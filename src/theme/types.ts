export type ThemeMode = "dark" | "light";

export type ClarityMode = "rich" | "minimal";

export type DensityMode = "compact" | "default" | "comfortable";

export type GeometryStyle = "soft" | "sharp";

export type SelectPopupMode = "native" | "custom";

export type AmbientTone = "theme" | "accent" | "success" | "info" | "warning" | "danger" | "neutral";

export type AmbientColorInput = string | OklchColor;

export type AmbientTint = AmbientTone | AmbientColorInput | readonly [AmbientColorInput, AmbientColorInput?];

export interface AmbientGradientPalette {
  readonly stops: readonly [OklchColor, OklchColor, OklchColor];
  readonly css: readonly [string, string, string];
  readonly rgb: readonly [RgbTuple, RgbTuple, RgbTuple];
}

export type RootikPresetName = "oneDarkNight" | "cobaltMonolith" | "obsidianAmber";

export type RgbTuple = readonly [number, number, number];

export interface OklchColor {
  readonly l: number;
  readonly c: number;
  readonly h: number;
}

export interface RootikThemeSeed {
  readonly name?: string;
  readonly primary: string | OklchColor;
  readonly secondary?: string | OklchColor;
  readonly tertiary?: string | OklchColor;
  readonly neutralHue?: number;
  readonly neutralChroma?: number;
  readonly workspaceLightness?: number;
  readonly hairlineHue?: number;
  readonly hairlineChroma?: number;
  readonly success?: string | OklchColor;
  readonly info?: string | OklchColor;
  readonly warning?: string | OklchColor;
  readonly danger?: string | OklchColor;
}

export interface CreateThemeOptions {
  readonly mode?: ThemeMode;
  /** High-contrast background: pure black in dark mode, pure white in light mode */
  readonly pureBlack?: boolean;
  /** Alias for `pureBlack` that expresses symmetric dark (pure black) and light (pure white) contrast */
  readonly highContrastBg?: boolean;
}

export interface RootikThemeTokens {
  readonly bgVoid: string;
  readonly bgShell: string;
  readonly bgShellSolid: string;
  readonly bgWorkspace: string;
  readonly bgWorkspaceSolid: string;
  readonly bgSurface: string;
  readonly bgSurfaceRaised: string;
  readonly bgRecessed: string;
  readonly bgStatusbar: string;
  readonly bgStatusbarSolid: string;
  readonly bgElevated: string;

  readonly fgPrimary: string;
  readonly fgSecondary: string;
  readonly fgMuted: string;
  readonly fgDisabled: string;

  readonly hairline: string;
  readonly hairlineSubtle: string;
  readonly hairlineStrong: string;

  readonly primary: string;
  readonly onPrimary: string;
  readonly primaryContainer: string;
  readonly onPrimaryContainer: string;
  readonly primaryBorder: string;

  readonly secondary: string;
  readonly onSecondary: string;
  readonly secondaryContainer: string;
  readonly onSecondaryContainer: string;

  readonly tertiary: string;
  readonly onTertiary: string;
  readonly tertiaryContainer: string;
  readonly onTertiaryContainer: string;

  readonly success: string;
  readonly onSuccess: string;
  readonly successContainer: string;
  readonly onSuccessContainer: string;

  readonly info: string;
  readonly onInfo: string;
  readonly infoContainer: string;
  readonly onInfoContainer: string;

  readonly warning: string;
  readonly onWarning: string;
  readonly warningContainer: string;
  readonly onWarningContainer: string;

  readonly danger: string;
  readonly onDanger: string;
  readonly dangerContainer: string;
  readonly onDangerContainer: string;

  readonly mist1: string;
  readonly mist2: string;
  readonly mist3: string;

  readonly scrollbarThumb: string;
  readonly scrollbarThumbHover: string;
}

export interface RootikTheme {
  readonly name: string;
  readonly mode: ThemeMode;
  readonly pureBlack: boolean;
  readonly highContrastBg?: boolean;
  readonly seed: RootikThemeSeed;
  readonly tokens: RootikThemeTokens;
  readonly mistRgb: readonly [RgbTuple, RgbTuple, RgbTuple];
}
