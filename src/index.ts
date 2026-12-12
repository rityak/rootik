// Backdrop & atmosphere
export {
  Backdrop,
  type BackdropIntensity,
  type BackdropMode,
  type BackdropPlacement,
  type BackdropProps,
} from "./backdrop/backdrop";
export { DotGrid, type DotGridProps } from "./backdrop/dot-grid";

// Content signals & structured display
export { Badge, type BadgeProps, type BadgeTone, type BadgeVariant } from "./content/badge";
export { EmptyState, type EmptyStateProps } from "./content/empty-state";
export { Highlight, type HighlightProps } from "./content/highlight";
export { JsonView, type JsonViewProps } from "./content/json-view";
export { KeyValue, type KeyValueProps, type KeyValueTone } from "./content/key-value";
export { List, type ListProps, ListRow, type ListRowProps, type ListVariant } from "./content/list";
export { type LogEntry, type LogLevel, LogView, type LogViewProps } from "./content/log-view";
export {
  ProportionBar,
  type ProportionBarProps,
  type ProportionSegment,
  type ProportionTone,
} from "./content/proportion-bar";
export { RelativeTime, type RelativeTimeProps } from "./content/relative-time";
export { Spoiler, type SpoilerProps } from "./content/spoiler";
export { StatStrip, type StatStripItem, type StatStripProps, type StatTone } from "./content/stat-strip";
export { StatusDot, type StatusDotProps, type StatusDotTone } from "./content/status-dot";
export { Timeline, type TimelineItem, type TimelineProps } from "./content/timeline";
export { Timer, type TimerProps } from "./content/timer";
export { Truncate, type TruncateProps } from "./content/truncate";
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
export { ButtonGroup, type ButtonGroupProps } from "./controls/button-group";
export { Calendar, type CalendarProps } from "./controls/calendar";
export { Checkbox, type CheckboxProps, type CheckboxVariant } from "./controls/checkbox";
export { CheckboxGroup, type CheckboxGroupProps } from "./controls/checkbox-group";
export { Chip, ChipGroup, type ChipGroupProps, type ChipProps, type ChipTone } from "./controls/chip";
// Native OKLCH and palette editing
export { ColorPicker, type ColorPickerProps } from "./controls/color-picker";
export { ColorSwatches, type ColorSwatchesProps, type ColorSwatchOption } from "./controls/color-swatches";
export type { ColorValue } from "./controls/color-value";
export { Combobox, type ComboboxProps, type SelectionOption } from "./controls/combobox";
export { CopyButton, type CopyButtonProps } from "./controls/copy-button";
export { DatePicker, type DatePickerProps } from "./controls/date-picker";
export {
  DateRange,
  type DateRangePreset,
  type DateRangeProps,
  type DateRangeValue,
} from "./controls/date-range";
export { Editable, type EditableProps } from "./controls/editable";
export { Fieldset, type FieldsetProps } from "./controls/fieldset";
export { FileDrop, type FileDropProps, type FileRejection } from "./controls/file-drop";
export {
  type ControlVariant,
  Field,
  type FieldControlProps,
  type FieldProps,
  Input,
  type InputProps,
  Select,
  type SelectProps,
  type SelectVariant,
  Textarea,
  type TextareaProps,
} from "./controls/form";
export { InputAddon, type InputAddonProps, InputGroup, type InputGroupProps } from "./controls/input-group";
export { MultiSelect, type MultiSelectProps } from "./controls/multi-select";
export { NavGroup, type NavGroupProps, NavItem, type NavItemProps } from "./controls/nav-item";
export { NumberInput, type NumberInputProps } from "./controls/number-input";
export { PasswordInput, type PasswordInputProps } from "./controls/password-input";
export { PinInput, type PinInputProps } from "./controls/pin-input";
export {
  PowerButton,
  type PowerButtonProps,
  type PowerButtonVariant,
  type PowerState,
} from "./controls/power-button";
export {
  type ChoiceOption,
  Radio,
  RadioGroup,
  type RadioGroupProps,
  type RadioProps,
} from "./controls/radio";
export { RangeSlider, type RangeSliderProps, type RangeSliderValue } from "./controls/range-slider";
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentedOption,
  type SegmentedTone,
  type SegmentedVariant,
} from "./controls/segmented-control";
export { SlashFilter, type SlashFilterProps, type SlashFilterVariant } from "./controls/slash-filter";
export { Slider, type SliderProps } from "./controls/slider";
export { SplitButton, type SplitButtonProps } from "./controls/split-button";
export { Switch, type SwitchProps } from "./controls/switch";
export { TokenField, type TokenFieldProps } from "./controls/token-field";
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
export { type ColumnOption, ColumnsMenu, type ColumnsMenuProps } from "./data/columns-menu";
// Data workspace
export { type DataColumn, DataTable, type DataTableProps, type DataTableSort } from "./data/data-table";
export { OverflowList, type OverflowListProps } from "./data/overflow-list";
export { SelectPanel, type SelectPanelOption, type SelectPanelProps } from "./data/select-panel";
export { SelectionBar, type SelectionBarProps } from "./data/selection-bar";
export { type SortableAnnouncement, SortableList, type SortableListProps } from "./data/sortable-list";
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
export { Tree, type TreeNode, type TreeProps } from "./data/tree";
// Collection selection, order and measured overflow
export { TreeSelect, type TreeSelectProps } from "./data/tree-select";
export {
  type ArtworkVariant,
  SvgArtwork,
  type SvgArtworkProps,
  SvgBackdrop,
  type SvgBackdropProps,
  SvgSurface,
  type SvgSurfaceProps,
} from "./decor/artwork";
export {
  MotionLayer,
  type MotionLayerProps,
  RollingNumber,
  type RollingNumberProps,
  TextShimmer,
  type TextShimmerProps,
} from "./decor/motion";
export { FloatingWindow, type FloatingWindowProps, type WindowRect } from "./desktop/floating-window";
export { CodeEditor, type CodeEditorProps } from "./editors/code-editor";
export {
  type SchemaCheckboxField,
  type SchemaField,
  SchemaForm,
  type SchemaFormProps,
  type SchemaNumberField,
  type SchemaSelectField,
  type SchemaTextField,
  type SchemaValue,
  type SchemaValues,
} from "./editors/schema-form";
export { BusyOverlay, type BusyOverlayProps } from "./feedback/busy-overlay";
export { DataState, type DataStateProps, type DataStatus } from "./feedback/data-state";
export { Indicator, type IndicatorPlacement, type IndicatorProps } from "./feedback/indicator";
export { Meter, type MeterProps } from "./feedback/meter";
export { Progress, type ProgressProps, ProgressRing, type ProgressRingProps } from "./feedback/progress";
export type { FeedbackTone } from "./feedback/range";
export { Skeleton, type SkeletonProps } from "./feedback/skeleton";
// Interactive controls & window chrome
export { Spinner, type SpinnerProps } from "./feedback/spinner";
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
export {
  BottomBar,
  type BottomBarAlign,
  type BottomBarLayout,
  type BottomBarProps,
  type BottomBarVariant,
} from "./layout/bottom-bar";
export { HeroBand, type HeroBandProps } from "./layout/hero-band";
export { MasterDetail, type MasterDetailProps } from "./layout/master-detail";
export { NavRail, type NavRailContextValue, type NavRailProps, useNavRail } from "./layout/nav-rail";
export { PageHeader, type PageHeaderProps } from "./layout/page-header";
export { SectionHeader, type SectionHeaderProps, type SectionHeaderVariant } from "./layout/section-header";
export {
  SettingsGroup,
  type SettingsGroupProps,
  SettingsRow,
  type SettingsRowProps,
} from "./layout/settings-group";
export { Pane, type PaneProps, SplitPane, type SplitPaneProps } from "./layout/split-pane";
export { StatusBar, type StatusBarProps } from "./layout/status-bar";
export { TopBar, type TopBarProps } from "./layout/top-bar";
// Overlays, CommandPalette (⌘K) & Toasts
export type { FloatingAlign, FloatingSide } from "./lib/floating";
export {
  Avatar,
  AvatarGroup,
  type AvatarGroupProps,
  type AvatarPerson,
  type AvatarProps,
} from "./media/avatar";
export { ImageGrid, type ImageGridProps } from "./media/image-grid";
export { Lightbox, type LightboxProps } from "./media/lightbox";
export { QrCode, type QrCodeProps } from "./media/qr-code";
export { type MediaItem, Thumbnail, type ThumbnailProps } from "./media/thumbnail";
export { type BreadcrumbItem, Breadcrumbs, type BreadcrumbsProps } from "./navigation/breadcrumbs";
export { Dock, type DockProps, DockSeparator, type DockSeparatorProps } from "./navigation/dock";
export { Pagination, type PaginationProps } from "./navigation/pagination";
export { Stepper, type StepperItem, type StepperProps } from "./navigation/stepper";
export {
  TableOfContents,
  type TableOfContentsItem,
  type TableOfContentsProps,
} from "./navigation/table-of-contents";
export { Toolbar, type ToolbarProps } from "./navigation/toolbar";
export {
  CommandPalette,
  type CommandPaletteItem,
  type CommandPaletteProps,
} from "./overlays/command-palette";
export {
  ConfirmHost,
  type ConfirmHostProps,
  type ConfirmOptions,
  type ConfirmService,
  type PromptOptions,
  useConfirm,
} from "./overlays/confirm";
// Desktop actions
export { ContextMenu, type ContextMenuProps, type ContextMenuTriggerProps } from "./overlays/context-menu";
export { Drawer, type DrawerProps, type DrawerSide } from "./overlays/drawer";
export { HoverCard, type HoverCardProps, type HoverCardTriggerProps } from "./overlays/hover-card";
export {
  Menu,
  MenuItem,
  type MenuItemProps,
  MenuLabel,
  type MenuLabelProps,
  type MenuProps,
  MenuSeparator,
  type MenuSeparatorProps,
  type MenuTriggerProps,
} from "./overlays/menu";
export {
  MenuRadioGroup,
  type MenuRadioGroupProps,
  MenuRadioItem,
  type MenuRadioItemProps,
} from "./overlays/menu-radio";
export { MenuSub, type MenuSubProps } from "./overlays/menu-sub";
export { Menubar, MenubarMenu, type MenubarMenuProps, type MenubarProps } from "./overlays/menubar";
export { Modal, type ModalProps, type ModalSize } from "./overlays/modal";
export { Popover, type PopoverProps, type PopoverTriggerProps } from "./overlays/popover";
export { Portal, type PortalProps } from "./overlays/portal";
export {
  type ShortcutGroup,
  type ShortcutItem,
  ShortcutsSheet,
  type ShortcutsSheetProps,
} from "./overlays/shortcuts-sheet";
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
export { Tour, type TourProps, type TourStep } from "./overlays/tour";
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
export { StickToBottom, type StickToBottomProps } from "./primitives/stick-to-bottom";
export {
  Surface,
  type SurfaceBorder,
  type SurfaceMaterial,
  type SurfacePadding,
  type SurfaceProps,
  type SurfaceRadius,
  type SurfaceTint,
} from "./primitives/surface";
// Engineering SVG telemetry
export { AreaChart, type AreaChartProps, type AreaChartSeries } from "./telemetry/area-chart";
export {
  BarChart,
  type BarChartCategory,
  type BarChartProps,
  type BarChartSeries,
} from "./telemetry/bar-chart";
export { BarsList, type BarsListItem, type BarsListProps } from "./telemetry/bars-list";
export { BulletChart, type BulletChartProps, type BulletChartRange } from "./telemetry/bullet-chart";
export type { ChartCurve } from "./telemetry/chart-model";
export type { CompositionChartItem, CompositionChartProps } from "./telemetry/composition-chart";
export { DonutChart, type DonutChartProps } from "./telemetry/donut-chart";
export { Gauge, type GaugeProps } from "./telemetry/gauge";
export { Heatmap, type HeatmapAxis, type HeatmapCell, type HeatmapProps } from "./telemetry/heatmap";
export { Histogram, type HistogramProps } from "./telemetry/histogram";
export { Legend, type LegendItem, type LegendProps } from "./telemetry/legend";
export { LineChart, type LineChartProps, type LineChartSeries } from "./telemetry/line-chart";
export {
  ScatterChart,
  type ScatterChartPoint,
  type ScatterChartProps,
  type ScatterChartSeries,
} from "./telemetry/scatter-chart";
export { Sparkline, type SparklineProps, type TelemetryTone } from "./telemetry/sparkline";
export { StackedBarChart, type StackedBarChartProps } from "./telemetry/stacked-bar-chart";
export { Tracker, type TrackerItem, type TrackerProps } from "./telemetry/tracker";
export { Treemap, type TreemapNode, type TreemapProps } from "./telemetry/treemap";
export { WaffleChart, type WaffleChartProps } from "./telemetry/waffle-chart";
// Theme & OKLCH engine
export {
  blendOklch,
  contrastRatio,
  formatOklch,
  oklchToSrgb,
  parseColorToOklch,
  srgbToOklch,
} from "./theme/color";
export {
  type ExtractThemeOptions,
  extractThemeFromImage,
  extractThemeFromPixels,
  type ThemeImageSource,
} from "./theme/extract";
export {
  composeAmbientGradient,
  createTheme,
  getPresetTheme,
  themePresets,
  themeToCssVars,
} from "./theme/presets";
export {
  RootikProvider,
  type RootikProviderProps,
  type RootikThemeContextValue,
  useRootikTheme,
} from "./theme/rootik-provider";
export type {
  AmbientColorInput,
  AmbientGradientPalette,
  AmbientTint,
  AmbientTone,
  ClarityMode,
  CreateThemeOptions,
  DensityMode,
  GeometryStyle,
  OklchColor,
  RgbTuple,
  RootikPresetName,
  RootikTheme,
  RootikThemeSeed,
  RootikThemeTokens,
  SelectPopupMode,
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
