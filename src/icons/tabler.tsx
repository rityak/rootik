import {
  IconActivity,
  IconAlertTriangle,
  IconCheck,
  IconChevronDown,
  IconChevronRight,
  IconCommand,
  IconCopy,
  IconInfoCircle,
  IconLayoutSidebarLeftCollapse,
  IconLock,
  IconMinus,
  IconMoon,
  IconNetwork,
  IconRefresh,
  IconRoute,
  IconSearch,
  IconServer,
  IconSettings,
  IconShield,
  IconShieldCheck,
  IconShieldOff,
  IconSparkles,
  IconSquare,
  IconStack2,
  IconSun,
  IconTerminal2,
  IconWorld,
  IconX,
  type TablerIcon as TablerForwardRefIcon,
  type Icon as TablerFunctionIcon,
} from "@tabler/icons-react";
import type { FunctionComponent, HTMLAttributes, Ref } from "react";
import { Icon, type IconSize, type IconTone, useRootikIcons } from "./icon";

export type TablerIconComponent = TablerForwardRefIcon | TablerFunctionIcon;

export interface TablerIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly ref?: Ref<HTMLSpanElement>;
  /** Any icon component imported from `@tabler/icons-react` */
  readonly icon: TablerIconComponent;
  readonly size?: IconSize;
  readonly tone?: IconTone;
  /** Overrides stroke width from IconProvider (default: 1.45) */
  readonly strokeWidth?: number;
  /** Alias for `strokeWidth` matching `@tabler/icons-react`'s `stroke` prop */
  readonly stroke?: number;
  readonly label?: string;
}

/**
 * Renders any `@tabler/icons-react` icon with Rootik's optical scale (`--rk-font-size`),
 * semantic OKLCH tone, and consistent hairline stroke width (`1.45`).
 */
export function TablerIcon({
  ref,
  icon: IconComponent,
  size,
  tone = "inherit",
  strokeWidth,
  stroke,
  label,
  ...rest
}: TablerIconProps) {
  const ctx = useRootikIcons();
  const resolvedStroke = strokeWidth ?? stroke ?? ctx.strokeWidth;
  return (
    <Icon ref={ref} size={size} tone={tone} label={label} {...rest}>
      <IconComponent size="100%" stroke={resolvedStroke} aria-hidden="true" />
    </Icon>
  );
}

export type RootikIconProps = Omit<TablerIconProps, "icon">;

export type RootikIconComponent = FunctionComponent<RootikIconProps>;

/** Wraps any `@tabler/icons-react` icon component into a pre-styled Rootik icon component. */
export function withRootikIcon(iconComponent: TablerIconComponent): RootikIconComponent {
  const BoundRootikIcon: RootikIconComponent = (props) => <TablerIcon icon={iconComponent} {...props} />;
  const rawName =
    iconComponent.displayName ?? ("name" in iconComponent ? iconComponent.name : undefined) ?? "Icon";
  BoundRootikIcon.displayName = `Rootik(${rawName})`;
  return BoundRootikIcon;
}

// Curated tree-shakeable engineering & UI icon aliases (/*#__PURE__*/ annotated for bundlers)
export const ActivityIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconActivity);
export const AlertTriangleIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconAlertTriangle);
export const CheckIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconCheck);
export const ChevronDownIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconChevronDown);
export const ChevronRightIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconChevronRight);
export const CommandIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconCommand);
export const CopyIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconCopy);
export const GlobeIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconWorld);
export const InfoCircleIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconInfoCircle);
export const LayersIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconStack2);
export const LockIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconLock);
export const MinusIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconMinus);
export const MoonIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconMoon);
export const NetworkIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconNetwork);
export const RefreshIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconRefresh);
export const RouteIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconRoute);
export const SearchIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconSearch);
export const ServerIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconServer);
export const SettingsIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconSettings);
export const ShieldCheckIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconShieldCheck);
export const ShieldIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconShield);
export const ShieldOffIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconShieldOff);
export const SidebarToggleIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(
  IconLayoutSidebarLeftCollapse,
);
export const SparklesIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconSparkles);
export const SquareIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconSquare);
export const SunIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconSun);
export const TerminalIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconTerminal2);
export const XIcon: RootikIconComponent = /*#__PURE__*/ withRootikIcon(IconX);
