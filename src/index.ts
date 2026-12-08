// Backdrop & atmosphere
export {
  Backdrop,
  type BackdropIntensity,
  type BackdropMode,
  type BackdropProps,
} from "./backdrop/backdrop";
export { DotGrid, type DotGridProps } from "./backdrop/dot-grid";

// Content signals & structured display
export { Badge, type BadgeProps, type BadgeTone, type BadgeVariant } from "./content/badge";
export { EmptyState, type EmptyStateProps } from "./content/empty-state";
export { KeyValue, type KeyValueProps, type KeyValueTone } from "./content/key-value";
export { List, type ListProps, ListRow, type ListRowProps } from "./content/list";
export {
  ProportionBar,
  type ProportionBarProps,
  type ProportionSegment,
  type ProportionTone,
} from "./content/proportion-bar";
export { StatusDot, type StatusDotProps, type StatusDotTone } from "./content/status-dot";

// Interactive controls & window chrome
export {
  Button,
  type ButtonProps,
  type ButtonSize,
  type ButtonTone,
  type ButtonVariant,
  IconButton,
  type IconButtonProps,
  type IconButtonVariant,
} from "./controls/button";
export { Checkbox, type CheckboxProps, type CheckboxVariant } from "./controls/checkbox";
export {
  Field,
  type FieldProps,
  Input,
  type InputProps,
  Select,
  type SelectProps,
  Textarea,
  type TextareaProps,
} from "./controls/form";
export { NavGroup, type NavGroupProps, NavItem, type NavItemProps } from "./controls/nav-item";
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentedOption,
  type SegmentedTone,
} from "./controls/segmented-control";
export { SlashFilter, type SlashFilterProps } from "./controls/slash-filter";
export { Slider, type SliderProps } from "./controls/slider";
export { Switch, type SwitchProps } from "./controls/switch";
export {
  WindowControls,
  type WindowControlsLabels,
  type WindowControlsProps,
  type WindowControlsVariant,
} from "./controls/window-controls";
// Structured data & panel navigation
export {
  Accordion,
  AccordionItem,
  type AccordionItemProps,
  type AccordionMode,
  type AccordionProps,
  type AccordionVariant,
} from "./data/accordion";
export {
  Table,
  type TableAlign,
  TableBody,
  type TableBodyProps,
  TableCell,
  type TableCellProps,
  TableHead,
  TableHeaderCell,
  type TableHeaderCellProps,
  type TableHeadProps,
  type TableProps,
  TableRow,
  type TableRowProps,
  type TableSortDirection,
} from "./data/table";
export {
  Tab,
  TabList,
  type TabListProps,
  TabPanel,
  type TabPanelProps,
  type TabProps,
  Tabs,
  type TabsProps,
  type TabsVariant,
} from "./data/tabs";
// Core icon wrapper (zero-dep; Tabler adapter lives in "rootik/icons")
export {
  Icon,
  type IconProps,
  IconProvider,
  type IconProviderProps,
  type IconSize,
  type IconTone,
  ROOTIK_ICON_DEFAULTS,
  type RootikIconConfig,
  useRootikIcons,
} from "./icons/icon";
// Layout shell & window structure
export { AppShell, type AppShellChrome, type AppShellProps } from "./layout/app-shell";
export { BottomBar, type BottomBarProps } from "./layout/bottom-bar";
export { NavRail, type NavRailContextValue, type NavRailProps, useNavRail } from "./layout/nav-rail";
export { SectionHeader, type SectionHeaderProps } from "./layout/section-header";
export { Pane, type PaneProps, SplitPane, type SplitPaneProps } from "./layout/split-pane";
export { StatusBar, type StatusBarProps } from "./layout/status-bar";
export { TopBar, type TopBarProps } from "./layout/top-bar";
// Overlays, CommandPalette (⌘K) & Toasts
export type { FloatingAlign, FloatingSide } from "./lib/floating";
export {
  CommandPalette,
  type CommandPaletteItem,
  type CommandPaletteProps,
} from "./overlays/command-palette";
export {
  Menu,
  MenuItem,
  type MenuItemProps,
  MenuLabel,
  type MenuLabelProps,
  type MenuProps,
  MenuSeparator,
  type MenuSeparatorProps,
} from "./overlays/menu";
export { Modal, type ModalProps, type ModalSize } from "./overlays/modal";
export { Popover, type PopoverProps, type PopoverTriggerProps } from "./overlays/popover";
export { Portal, type PortalProps } from "./overlays/portal";
export {
  type ToastAction,
  type ToastContextValue,
  type ToastInput,
  type ToastPosition,
  ToastProvider,
  type ToastProviderProps,
  type ToastRecord,
  type ToastTone,
  useToast,
} from "./overlays/toast";
export { Tooltip, type TooltipProps } from "./overlays/tooltip";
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
// Engineering SVG telemetry
export { AreaChart, type AreaChartProps, type AreaChartSeries } from "./telemetry/area-chart";
export { Sparkline, type SparklineProps, type TelemetryTone } from "./telemetry/sparkline";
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

// Typography & Markdown Prose
export {
  Blockquote,
  type BlockquoteProps,
  Callout,
  type CalloutProps,
  type CalloutTone,
} from "./typography/callout";
export { Code, CodeBlock, type CodeBlockProps, type CodeProps, Kbd, type KbdProps } from "./typography/code";
export { Prose, type ProseMeasure, type ProseProps } from "./typography/prose";
export {
  Heading,
  type HeadingLevel,
  type HeadingProps,
  Label,
  type LabelProps,
  Link,
  type LinkProps,
  Text,
  type TextElement,
  type TextProps,
  type TextSize,
  type TextTone,
  type TextWeight,
} from "./typography/text";
