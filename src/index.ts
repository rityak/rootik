// Backdrop & atmosphere
export {
  Backdrop,
  type BackdropIntensity,
  type BackdropMode,
  type BackdropProps,
} from "./backdrop/backdrop";
export { DotGrid, type DotGridProps } from "./backdrop/dot-grid";

// Layout shell & window structure
export { AppShell, type AppShellChrome, type AppShellProps } from "./layout/app-shell";
export { BottomBar, type BottomBarProps } from "./layout/bottom-bar";
export { NavRail, type NavRailProps } from "./layout/nav-rail";
export { SectionHeader, type SectionHeaderProps } from "./layout/section-header";
export { Pane, type PaneProps, SplitPane, type SplitPaneProps } from "./layout/split-pane";
export { StatusBar, type StatusBarProps } from "./layout/status-bar";
export { TopBar, type TopBarProps } from "./layout/top-bar";

// Surfaces & structural primitives
export { Box, type BoxBorder, type BoxProps } from "./primitives/box";
export { Divider, type DividerProps } from "./primitives/divider";
export { Grid, type GridProps } from "./primitives/grid";
export {
  HairlineGrid,
  HairlineGridItem,
  type HairlineGridItemProps,
  type HairlineGridProps,
} from "./primitives/hairline-grid";
export { ScrollArea, type ScrollAreaProps } from "./primitives/scroll-area";
export { type SpaceToken, Stack, type StackProps } from "./primitives/stack";
export {
  Surface,
  type SurfaceBorder,
  type SurfaceMaterial,
  type SurfacePadding,
  type SurfaceProps,
  type SurfaceRadius,
} from "./primitives/surface";

// Theme & OKLCH engine
export { contrastRatio, formatOklch, oklchToSrgb, parseColorToOklch, srgbToOklch } from "./theme/color";
export {
  type ExtractThemeOptions,
  extractThemeFromImage,
  type ThemeImageSource,
} from "./theme/extract";
export { createTheme, getPresetTheme, themePresets, themeToCssVars } from "./theme/presets";
export {
  RootikProvider,
  type RootikProviderProps,
  type RootikThemeContextValue,
  useRootikTheme,
} from "./theme/rootik-provider";
export type {
  ClarityMode,
  CreateThemeOptions,
  DensityMode,
  OklchColor,
  RgbTuple,
  RootikPresetName,
  RootikTheme,
  RootikThemeSeed,
  RootikThemeTokens,
  ThemeMode,
} from "./theme/types";
