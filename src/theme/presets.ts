import {
  blendOklch,
  clamp,
  contrastRatio,
  ensureContrast,
  formatOklch,
  normalizeHue,
  oklchToSrgb,
  parseColorToOklch,
} from "./color";
import type {
  AmbientGradientPalette,
  AmbientTint,
  AmbientTone,
  CreateThemeOptions,
  OklchColor,
  RootikPresetName,
  RootikTheme,
  RootikThemeSeed,
  RootikThemeTokens,
} from "./types";

const PRESET_SEEDS: Record<RootikPresetName, RootikThemeSeed> = {
  /** One Dark Pro Night Flat adaptation (#16191d canvas, #61afef blue, #56b6c2 cyan, #c678dd purple) */
  oneDarkNight: {
    name: "One Dark Night",
    primary: "#61afef",
    secondary: "#56b6c2",
    tertiary: "#c678dd",
    neutralHue: 255,
    neutralChroma: 0.01,
    workspaceLightness: 0.213,
    hairlineHue: 255,
    hairlineChroma: 0.03,
    success: "#98c379",
    info: "#61afef",
    warning: "#e5c07b",
    danger: "#e05561",
  },
  /** Cool Cobalt Monolith (miray // TUN reference) */
  cobaltMonolith: {
    name: "Cobalt Monolith",
    primary: "#38bdf8",
    secondary: "#6366f1",
    tertiary: "#34d399",
    neutralHue: 258,
    neutralChroma: 0.02,
    workspaceLightness: 0.165,
    hairlineHue: 242,
    hairlineChroma: 0.065,
    success: "#34d399",
    info: "#38bdf8",
    warning: "#f59e0b",
    danger: "#f87171",
  },
  /** Monochrome Obsidian + Hermes Amber (AETHER // TUN reference) */
  obsidianAmber: {
    name: "Obsidian Amber",
    primary: "#e5a93c",
    secondary: "#58a6ff",
    tertiary: "#a371f7",
    neutralHue: 252,
    neutralChroma: 0.008,
    workspaceLightness: 0.175,
    hairlineHue: 252,
    hairlineChroma: 0.006,
    success: "#3fb950",
    info: "#58a6ff",
    warning: "#e5a93c",
    danger: "#f85149",
  },
};

function tuneAccent(color: OklchColor, isDark: boolean, workspace: OklchColor): OklchColor {
  const base: OklchColor = {
    l: isDark ? clamp(color.l, 0.66, 0.82) : clamp(color.l, 0.38, 0.52),
    c: clamp(color.c, 0.08, isDark ? 0.175 : 0.165),
    h: color.h,
  };
  let tuned = ensureContrast(base, workspace, 4.6, isDark ? "lighter" : "darker");
  if (!isDark) {
    // Guarantee white on-accent text is crisp (>= 4.6:1) on saturated light-mode accents too
    const whiteText: OklchColor = { l: 0.985, c: 0.01, h: tuned.h };
    tuned = ensureContrast(tuned, whiteText, 4.6, "darker");
  }
  return tuned;
}

function deriveOnAccent(accent: OklchColor): OklchColor {
  const darkCandidate: OklchColor = { l: 0.14, c: Math.min(accent.c * 0.18, 0.02), h: accent.h };
  const lightCandidate: OklchColor = { l: 0.985, c: Math.min(accent.c * 0.08, 0.012), h: accent.h };
  return contrastRatio(darkCandidate, accent) >= contrastRatio(lightCandidate, accent)
    ? darkCandidate
    : lightCandidate;
}

function buildStatusSet(
  input: string | OklchColor | undefined,
  fallbackHex: string,
  isDark: boolean,
  workspace: OklchColor,
): { base: string; onBase: string; container: string; onContainer: string } {
  const parsed = parseColorToOklch(input ?? fallbackHex);
  const tuned = tuneAccent(parsed, isDark, workspace);
  const onBase = deriveOnAccent(tuned);
  const onContainer = ensureContrast(
    {
      l: isDark ? Math.min(tuned.l + 0.08, 0.9) : Math.max(tuned.l - 0.12, 0.25),
      c: tuned.c * 0.9,
      h: tuned.h,
    },
    workspace,
    5,
    isDark ? "lighter" : "darker",
  );
  return {
    base: formatOklch(tuned),
    onBase: formatOklch(onBase),
    container: formatOklch(tuned, isDark ? 0.145 : 0.13),
    onContainer: formatOklch(onContainer),
  };
}

export function createTheme(seed: RootikThemeSeed, options: CreateThemeOptions = {}): RootikTheme {
  const mode = options.mode ?? "dark";
  const isDark = mode === "dark";
  const highContrast = options.highContrastBg ?? options.pureBlack ?? false;
  const pureBlack = isDark && highContrast;
  const pureWhite = !isDark && highContrast;

  const primaryRaw = parseColorToOklch(seed.primary);
  const secondaryRaw = seed.secondary
    ? parseColorToOklch(seed.secondary)
    : { l: primaryRaw.l, c: clamp(primaryRaw.c * 0.85, 0.08, 0.15), h: normalizeHue(primaryRaw.h - 38) };
  const tertiaryRaw = seed.tertiary
    ? parseColorToOklch(seed.tertiary)
    : { l: primaryRaw.l, c: clamp(primaryRaw.c * 0.95, 0.09, 0.16), h: normalizeHue(primaryRaw.h + 68) };

  const neutralH = normalizeHue(seed.neutralHue ?? primaryRaw.h);
  const neutralC = clamp(seed.neutralChroma ?? 0.011, 0, 0.024);
  const hairlineH = normalizeHue(seed.hairlineHue ?? neutralH);
  const hairlineC = clamp(seed.hairlineChroma ?? neutralC * 2.5, 0, 0.07);

  // Surface tone ladder (strict separation prevents muddy blur stacking)
  const darkBaseL = clamp(seed.workspaceLightness ?? 0.213, 0.155, 0.235);

  const voidColor: OklchColor = isDark
    ? pureBlack
      ? { l: 0, c: 0, h: neutralH }
      : { l: Math.max(darkBaseL - 0.045, 0.12), c: neutralC * 0.8, h: neutralH }
    : pureWhite
      ? { l: 0.98, c: 0, h: neutralH }
      : { l: 0.93, c: neutralC * 0.65, h: neutralH };

  const shellSolid: OklchColor = isDark
    ? pureBlack
      ? { l: 0.08, c: neutralC * 0.5, h: neutralH }
      : { l: Math.max(darkBaseL - 0.029, 0.14), c: neutralC * 0.9, h: neutralH }
    : pureWhite
      ? { l: 1, c: 0, h: neutralH }
      : { l: 0.955, c: neutralC * 0.4, h: neutralH };

  const workspaceSolid: OklchColor = isDark
    ? pureBlack
      ? { l: 0.115, c: neutralC * 0.55, h: neutralH }
      : { l: darkBaseL, c: neutralC, h: neutralH }
    : pureWhite
      ? { l: 1, c: 0, h: neutralH }
      : { l: 0.958, c: neutralC * 0.35, h: neutralH };

  const surfaceColor: OklchColor = workspaceSolid;

  const raisedColor: OklchColor = isDark
    ? { l: workspaceSolid.l + 0.033, c: neutralC * 1.15, h: neutralH }
    : pureWhite
      ? { l: 0.968, c: neutralC * 0.3, h: neutralH }
      : { l: 0.935, c: neutralC * 0.55, h: neutralH };

  const recessedColor: OklchColor = isDark
    ? pureBlack
      ? { l: 0.055, c: neutralC * 0.4, h: neutralH }
      : { l: Math.max(workspaceSolid.l - 0.025, 0.135), c: neutralC * 0.9, h: neutralH }
    : pureWhite
      ? { l: 0.952, c: neutralC * 0.4, h: neutralH }
      : { l: 0.922, c: neutralC * 0.65, h: neutralH };

  const statusbarSolid: OklchColor = isDark
    ? pureBlack
      ? { l: 0.045, c: neutralC * 0.35, h: neutralH }
      : { l: Math.max(workspaceSolid.l - 0.031, 0.13), c: neutralC * 0.85, h: neutralH }
    : pureWhite
      ? { l: 0.985, c: 0, h: neutralH }
      : { l: 0.942, c: neutralC * 0.5, h: neutralH };

  const elevatedColor: OklchColor = isDark
    ? { l: workspaceSolid.l + 0.055, c: neutralC * 1.25, h: neutralH }
    : pureWhite
      ? { l: 1, c: 0, h: neutralH }
      : { l: 0.985, c: neutralC * 0.25, h: neutralH };

  // Foreground contrast-guaranteed roles against worst-case working surface
  // (elevated modal/popover in dark mode, recessed surface in light mode — fixes #79)
  const contrastSurface = isDark ? elevatedColor : recessedColor;
  const fgPrimary = ensureContrast(
    isDark
      ? { l: 0.905, c: Math.min(neutralC * 1.15, 0.015), h: neutralH }
      : { l: 0.2, c: Math.min(neutralC * 1.3, 0.018), h: neutralH },
    contrastSurface,
    7.5,
    isDark ? "lighter" : "darker",
  );
  const fgSecondary = ensureContrast(
    isDark
      ? { l: 0.78, c: Math.min(neutralC * 1.5, 0.02), h: neutralH }
      : { l: 0.38, c: Math.min(neutralC * 1.4, 0.02), h: neutralH },
    contrastSurface,
    5.4,
    isDark ? "lighter" : "darker",
  );
  const fgMuted = ensureContrast(
    isDark
      ? { l: 0.71, c: Math.min(neutralC * 1.4, 0.018), h: neutralH }
      : { l: 0.45, c: Math.min(neutralC * 1.35, 0.018), h: neutralH },
    contrastSurface,
    4.6,
    isDark ? "lighter" : "darker",
  );
  const fgDisabled: OklchColor = isDark
    ? { l: 0.425, c: Math.min(neutralC * 1.2, 0.015), h: neutralH }
    : { l: 0.68, c: Math.min(neutralC * 1.1, 0.014), h: neutralH };

  // Hairlines
  const hairlineBase: OklchColor = isDark
    ? { l: 0.85, c: hairlineC, h: hairlineH }
    : { l: 0.24, c: hairlineC, h: hairlineH };

  // Accents
  const primary = tuneAccent(primaryRaw, isDark, workspaceSolid);
  const secondary = tuneAccent(secondaryRaw, isDark, workspaceSolid);
  const tertiary = tuneAccent(tertiaryRaw, isDark, workspaceSolid);

  const onPrimary = deriveOnAccent(primary);
  const onSecondary = deriveOnAccent(secondary);
  const onTertiary = deriveOnAccent(tertiary);

  const onPrimaryContainer = ensureContrast(
    {
      l: isDark ? Math.min(primary.l + 0.08, 0.9) : Math.max(primary.l - 0.12, 0.24),
      c: primary.c * 0.92,
      h: primary.h,
    },
    workspaceSolid,
    5,
    isDark ? "lighter" : "darker",
  );
  const onSecondaryContainer = ensureContrast(
    {
      l: isDark ? Math.min(secondary.l + 0.08, 0.9) : Math.max(secondary.l - 0.12, 0.24),
      c: secondary.c * 0.92,
      h: secondary.h,
    },
    workspaceSolid,
    5,
    isDark ? "lighter" : "darker",
  );
  const onTertiaryContainer = ensureContrast(
    {
      l: isDark ? Math.min(tertiary.l + 0.08, 0.9) : Math.max(tertiary.l - 0.12, 0.24),
      c: tertiary.c * 0.92,
      h: tertiary.h,
    },
    workspaceSolid,
    5,
    isDark ? "lighter" : "darker",
  );

  // Statuses
  const success = buildStatusSet(seed.success, "#98c379", isDark, workspaceSolid);
  const info = buildStatusSet(seed.info, "#61afef", isDark, workspaceSolid);
  const warning = buildStatusSet(seed.warning, "#e5c07b", isDark, workspaceSolid);
  const danger = buildStatusSet(seed.danger, "#e05561", isDark, workspaceSolid);

  const tokens: RootikThemeTokens = {
    bgVoid: formatOklch(voidColor),
    bgShell: formatOklch(shellSolid, isDark ? 0.74 : 0.78),
    bgShellSolid: formatOklch(shellSolid),
    bgWorkspace: formatOklch(workspaceSolid, isDark ? 0.975 : 0.96),
    bgWorkspaceSolid: formatOklch(workspaceSolid),
    bgSurface: formatOklch(surfaceColor),
    bgSurfaceRaised: formatOklch(raisedColor),
    bgRecessed: formatOklch(recessedColor),
    bgStatusbar: formatOklch(statusbarSolid, 0.985),
    bgStatusbarSolid: formatOklch(statusbarSolid),
    bgElevated: formatOklch(elevatedColor),

    fgPrimary: formatOklch(fgPrimary),
    fgSecondary: formatOklch(fgSecondary),
    fgMuted: formatOklch(fgMuted),
    fgDisabled: formatOklch(fgDisabled),

    hairline: formatOklch(hairlineBase, isDark ? 0.095 : 0.12),
    hairlineSubtle: formatOklch(hairlineBase, isDark ? 0.055 : 0.065),
    hairlineStrong: formatOklch(hairlineBase, isDark ? 0.18 : 0.22),

    primary: formatOklch(primary),
    onPrimary: formatOklch(onPrimary),
    primaryContainer: formatOklch(primary, isDark ? 0.14 : 0.12),
    onPrimaryContainer: formatOklch(onPrimaryContainer),
    primaryBorder: formatOklch(primary, isDark ? 0.38 : 0.35),

    secondary: formatOklch(secondary),
    onSecondary: formatOklch(onSecondary),
    secondaryContainer: formatOklch(secondary, isDark ? 0.14 : 0.12),
    onSecondaryContainer: formatOklch(onSecondaryContainer),

    tertiary: formatOklch(tertiary),
    onTertiary: formatOklch(onTertiary),
    tertiaryContainer: formatOklch(tertiary, isDark ? 0.15 : 0.12),
    onTertiaryContainer: formatOklch(onTertiaryContainer),

    success: success.base,
    onSuccess: success.onBase,
    successContainer: success.container,
    onSuccessContainer: success.onContainer,

    info: info.base,
    onInfo: info.onBase,
    infoContainer: info.container,
    onInfoContainer: info.onContainer,

    warning: warning.base,
    onWarning: warning.onBase,
    warningContainer: warning.container,
    onWarningContainer: warning.onContainer,

    danger: danger.base,
    onDanger: danger.onBase,
    dangerContainer: danger.container,
    onDangerContainer: danger.onContainer,

    mist1: formatOklch(primary),
    mist2: formatOklch(secondary),
    mist3: formatOklch(tertiary),

    scrollbarThumb: formatOklch(hairlineBase, isDark ? 0.15 : 0.18),
    scrollbarThumbHover: formatOklch(primary, 0.38),
  };

  return {
    name: seed.name ?? "Custom",
    mode,
    pureBlack,
    highContrastBg: highContrast,
    seed,
    tokens,
    mistRgb: [oklchToSrgb(primary), oklchToSrgb(secondary), oklchToSrgb(tertiary)],
  };
}

export function getPresetTheme(name: RootikPresetName, options: CreateThemeOptions = {}): RootikTheme {
  return createTheme(PRESET_SEEDS[name], options);
}

const AMBIENT_TONES = new Set<AmbientTone>([
  "theme",
  "accent",
  "success",
  "info",
  "warning",
  "danger",
  "neutral",
]);

function isAmbientTone(value: unknown): value is AmbientTone {
  return typeof value === "string" && AMBIENT_TONES.has(value as AmbientTone);
}

function harmonizeGlowLobe(color: OklchColor, isDark: boolean): OklchColor {
  return {
    l: isDark ? clamp(color.l, 0.62, 0.8) : clamp(color.l, 0.44, 0.62),
    c: clamp(color.c, 0.05, isDark ? 0.165 : 0.145),
    h: normalizeHue(color.h),
  };
}

/**
 * Composes a 3-stop OKLCH ambient gradient palette by blending the active theme's
 * atmosphere (preset or image-extracted) with an optional semantic state or external color(s).
 */
export function composeAmbientGradient(
  theme: RootikTheme,
  ambient: AmbientTint = "theme",
  influence = 0.72,
): AmbientGradientPalette {
  const isDark = theme.mode === "dark";
  const weight = clamp(influence, 0, 1);
  const base1 = parseColorToOklch(theme.tokens.mist1);
  const base2 = parseColorToOklch(theme.tokens.mist2);
  const base3 = parseColorToOklch(theme.tokens.mist3);

  let stop1 = base1;
  let stop2 = base2;
  let stop3 = base3;

  if (ambient === "theme" || weight <= 0) {
    // Keep extracted/preset mist directly
  } else if (ambient === "neutral") {
    const neutralH = normalizeHue(theme.seed.neutralHue ?? base1.h);
    const muted: OklchColor = { l: isDark ? 0.62 : 0.56, c: 0.022, h: neutralH };
    stop1 = blendOklch(base1, muted, Math.max(weight, 0.82));
    stop2 = blendOklch(base2, muted, Math.max(weight, 0.82));
    stop3 = blendOklch(base3, muted, Math.max(weight, 0.82));
  } else if (isAmbientTone(ambient)) {
    const toneToken =
      ambient === "accent"
        ? theme.tokens.primary
        : ambient === "success"
          ? theme.tokens.success
          : ambient === "info"
            ? theme.tokens.info
            : ambient === "warning"
              ? theme.tokens.warning
              : theme.tokens.danger;
    const target = harmonizeGlowLobe(parseColorToOklch(toneToken), isDark);
    stop1 = blendOklch(base1, target, weight);
    // Secondary lobe stays tethered to the theme/image so external state harmonizes instead of wiping out the palette
    stop2 = blendOklch(base2, base1, weight * 0.35);
    stop3 = blendOklch(base3, target, weight * 0.28);
  } else if (Array.isArray(ambient)) {
    const [first, second] = ambient as readonly [string | OklchColor, (string | OklchColor)?];
    const ext1 = harmonizeGlowLobe(parseColorToOklch(first), isDark);
    const ext2 = second !== undefined ? harmonizeGlowLobe(parseColorToOklch(second), isDark) : null;
    stop1 = blendOklch(base1, ext1, weight);
    stop2 = ext2 ? blendOklch(base2, ext2, weight) : blendOklch(base2, ext1, weight * 0.32);
    stop3 = blendOklch(base3, ext2 ?? ext1, weight * 0.25);
  } else {
    const ext = harmonizeGlowLobe(parseColorToOklch(ambient as string | OklchColor), isDark);
    stop1 = blendOklch(base1, ext, weight);
    stop2 = blendOklch(base2, ext, weight * 0.32);
    stop3 = blendOklch(base3, ext, weight * 0.22);
  }

  return {
    stops: [stop1, stop2, stop3],
    css: [formatOklch(stop1), formatOklch(stop2), formatOklch(stop3)],
    rgb: [oklchToSrgb(stop1), oklchToSrgb(stop2), oklchToSrgb(stop3)],
  };
}

export const themePresets: Readonly<Record<RootikPresetName, RootikThemeSeed>> = PRESET_SEEDS;

export function themeToCssVars(theme: RootikTheme): Readonly<Record<`--rk-${string}`, string>> {
  const t = theme.tokens;
  return {
    "--rk-bg-void": t.bgVoid,
    "--rk-theme-bg-shell": t.bgShell,
    "--rk-theme-bg-shell-solid": t.bgShellSolid,
    "--rk-theme-bg-workspace": t.bgWorkspace,
    "--rk-theme-bg-workspace-solid": t.bgWorkspaceSolid,
    "--rk-bg-surface": t.bgSurface,
    "--rk-bg-surface-raised": t.bgSurfaceRaised,
    "--rk-bg-recessed": t.bgRecessed,
    "--rk-theme-bg-statusbar": t.bgStatusbar,
    "--rk-theme-bg-statusbar-solid": t.bgStatusbarSolid,
    "--rk-bg-elevated": t.bgElevated,
    "--rk-fg-primary": t.fgPrimary,
    "--rk-fg-secondary": t.fgSecondary,
    "--rk-theme-fg-muted": t.fgMuted,
    "--rk-fg-disabled": t.fgDisabled,
    "--rk-theme-hairline": t.hairline,
    "--rk-theme-hairline-subtle": t.hairlineSubtle,
    "--rk-theme-hairline-strong": t.hairlineStrong,
    "--rk-primary": t.primary,
    "--rk-on-primary": t.onPrimary,
    "--rk-primary-container": t.primaryContainer,
    "--rk-on-primary-container": t.onPrimaryContainer,
    "--rk-primary-border": t.primaryBorder,
    "--rk-secondary": t.secondary,
    "--rk-on-secondary": t.onSecondary,
    "--rk-secondary-container": t.secondaryContainer,
    "--rk-on-secondary-container": t.onSecondaryContainer,
    "--rk-tertiary": t.tertiary,
    "--rk-on-tertiary": t.onTertiary,
    "--rk-tertiary-container": t.tertiaryContainer,
    "--rk-on-tertiary-container": t.onTertiaryContainer,
    "--rk-success": t.success,
    "--rk-on-success": t.onSuccess,
    "--rk-success-container": t.successContainer,
    "--rk-on-success-container": t.onSuccessContainer,
    "--rk-info": t.info,
    "--rk-on-info": t.onInfo,
    "--rk-info-container": t.infoContainer,
    "--rk-on-info-container": t.onInfoContainer,
    "--rk-warning": t.warning,
    "--rk-on-warning": t.onWarning,
    "--rk-warning-container": t.warningContainer,
    "--rk-on-warning-container": t.onWarningContainer,
    "--rk-danger": t.danger,
    "--rk-on-danger": t.onDanger,
    "--rk-danger-container": t.dangerContainer,
    "--rk-on-danger-container": t.onDangerContainer,
    "--rk-mist-1": t.mist1,
    "--rk-mist-2": t.mist2,
    "--rk-mist-3": t.mist3,
    "--rk-scrollbar-thumb": t.scrollbarThumb,
    "--rk-scrollbar-thumb-hover": t.scrollbarThumbHover,
  };
}
