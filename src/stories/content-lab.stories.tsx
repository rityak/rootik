import type { Story } from "@ladle/react";
import { IconBrandGithub, IconCpu, IconRadar2 } from "@tabler/icons-react";
import { type CSSProperties, useState } from "react";
import {
  ActivityIcon,
  AlertTriangleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CommandIcon,
  CopyIcon,
  GlobeIcon,
  IconProvider,
  InfoCircleIcon,
  LayersIcon,
  LockIcon,
  MinusIcon,
  MoonIcon,
  NetworkIcon,
  RefreshIcon,
  RouteIcon,
  SearchIcon,
  ServerIcon,
  SettingsIcon,
  ShieldCheckIcon,
  ShieldIcon,
  ShieldOffIcon,
  SidebarToggleIcon,
  SparklesIcon,
  SquareIcon,
  SunIcon,
  TablerIcon,
  TerminalIcon,
  XIcon,
} from "../icons";
import {
  AppShell,
  Backdrop,
  Badge,
  type ClarityMode,
  EmptyState,
  HairlineGrid,
  HairlineGridItem,
  Heading,
  KeyValue,
  Label,
  List,
  ListRow,
  Pane,
  ProportionBar,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  SplitPane,
  Stack,
  StatusBar,
  StatusDot,
  Surface,
  Text,
  type ThemeMode,
  TopBar,
} from "../index";

const CURATED_ICONS = [
  { name: "ShieldCheck", Comp: ShieldCheckIcon },
  { name: "Shield", Comp: ShieldIcon },
  { name: "ShieldOff", Comp: ShieldOffIcon },
  { name: "Network", Comp: NetworkIcon },
  { name: "Route", Comp: RouteIcon },
  { name: "Server", Comp: ServerIcon },
  { name: "Globe", Comp: GlobeIcon },
  { name: "Activity", Comp: ActivityIcon },
  { name: "Terminal", Comp: TerminalIcon },
  { name: "Layers", Comp: LayersIcon },
  { name: "Lock", Comp: LockIcon },
  { name: "Settings", Comp: SettingsIcon },
  { name: "Search", Comp: SearchIcon },
  { name: "Command", Comp: CommandIcon },
  { name: "Sidebar", Comp: SidebarToggleIcon },
  { name: "Copy", Comp: CopyIcon },
  { name: "Refresh", Comp: RefreshIcon },
  { name: "Sparkles", Comp: SparklesIcon },
  { name: "Sun", Comp: SunIcon },
  { name: "Moon", Comp: MoonIcon },
  { name: "Check", Comp: CheckIcon },
  { name: "Alert", Comp: AlertTriangleIcon },
  { name: "Info", Comp: InfoCircleIcon },
  { name: "ChevronRight", Comp: ChevronRightIcon },
  { name: "ChevronDown", Comp: ChevronDownIcon },
  { name: "Minus", Comp: MinusIcon },
  { name: "Square", Comp: SquareIcon },
  { name: "X", Comp: XIcon },
] as const;

const pillStyle = (active: boolean): CSSProperties => ({
  padding: "0.28em 0.65em",
  borderRadius: "var(--rk-radius-sm)",
  border: `1px solid ${active ? "var(--rk-primary-border)" : "var(--rk-hairline)"}`,
  background: active ? "var(--rk-primary-container)" : "var(--rk-bg-recessed)",
  color: active ? "var(--rk-on-primary-container)" : "var(--rk-fg-secondary)",
  cursor: "pointer",
  fontFamily: "var(--rk-font-mono)",
  fontSize: "var(--rk-text-xs)",
});

export const ContentAndIconsLab: Story = () => {
  const [clarity, setClarity] = useState<ClarityMode>("rich");
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [stroke, setStroke] = useState(1.45);
  const [selectedProcess, setSelectedProcess] = useState("chrome");

  return (
    <RootikProvider mode={mode} clarity={clarity} style={{ height: "100vh", width: "100%" }}>
      <IconProvider strokeWidth={stroke}>
        <AppShell
          chrome="framed"
          backdrop={<Backdrop mode="baked" intensity="soft" />}
          topBar={
            <TopBar
              start={
                <Text mono weight="semibold">
                  <Text tone="accent" mono weight="semibold">
                    ROOTIK
                  </Text>
                  {" // ICONS & CONTENT SIGNALS"}
                </Text>
              }
              end={
                <Stack direction="row" gap={2} align="center">
                  {([1.2, 1.45, 1.75] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      style={pillStyle(stroke === w)}
                      onClick={() => setStroke(w)}
                    >
                      STROKE {w}
                    </button>
                  ))}
                  <button
                    type="button"
                    style={pillStyle(clarity === "minimal")}
                    onClick={() => setClarity((c) => (c === "rich" ? "minimal" : "rich"))}
                  >
                    {clarity.toUpperCase()}
                  </button>
                  <button
                    type="button"
                    style={pillStyle(mode === "light")}
                    onClick={() => setMode((m) => (m === "dark" ? "light" : "dark"))}
                  >
                    {mode.toUpperCase()}
                  </button>
                </Stack>
              }
            />
          }
          statusBar={
            <StatusBar
              start={
                <Stack direction="row" gap={2} align="center">
                  <StatusDot tone="success" pulse />
                  <span>OPTIONAL EXTENSION: rootik/icons (@tabler/icons-react)</span>
                </Stack>
              }
              end={<span>STROKE: {stroke} · TREE-SHAKEABLE</span>}
            />
          }
        >
          <SplitPane
            resizable
            defaultSize={320}
            minSize={240}
            maxSize={460}
            primary={
              <Pane>
                <SectionHeader
                  start={<Label tone="primary">HUD &amp; BADGES</Label>}
                  end={
                    <Badge tone="success" icon={<StatusDot tone="success" size="sm" pulse />}>
                      LIVE
                    </Badge>
                  }
                />
                <ScrollArea style={{ flex: 1 }}>
                  <Stack gap={4} style={{ padding: "var(--rk-space-4)" }}>
                    <Surface material="recessed" border radius="sm" padding="sm">
                      <Stack gap={2}>
                        <KeyValue label="TUNNEL" value="utun4 · UP" tone="success" />
                        <KeyValue label="EXIT NODE" value="DE-FRA-02" tone="accent" />
                        <KeyValue label="LATENCY" value="24.2 ms" />
                        <KeyValue label="THROUGHPUT" value="↓ 6.9 MB/s · ↑ 314 KB/s" tone="secondary" />
                      </Stack>
                    </Surface>

                    <Stack gap={2}>
                      <Label>BADGES — SOFT / OUTLINE / SOLID</Label>
                      <Stack direction="row" gap={2} wrap>
                        <Badge tone="accent">VLESS</Badge>
                        <Badge tone="secondary">WG</Badge>
                        <Badge tone="tertiary">HY2</Badge>
                        <Badge tone="success">CONNECTED</Badge>
                        <Badge tone="warning">56 ms</Badge>
                        <Badge tone="danger">BLOCKED</Badge>
                        <Badge variant="outline" tone="accent">
                          OUTLINE
                        </Badge>
                        <Badge variant="solid" tone="accent">
                          SOLID
                        </Badge>
                      </Stack>
                    </Stack>

                    <Stack gap={2}>
                      <Label>BRACKET TAGS (CODE-STYLE)</Label>
                      <Stack direction="row" gap={2} wrap>
                        <Badge variant="bracket" tone="accent">
                          RULE:AI
                        </Badge>
                        <Badge variant="bracket" tone="info">
                          Route: All
                        </Badge>
                        <Badge variant="bracket" tone="success">
                          APP:DIRECT
                        </Badge>
                        <Badge variant="bracket" tone="danger">
                          AD-BLOCK
                        </Badge>
                      </Stack>
                    </Stack>

                    <Stack gap={2}>
                      <Label>STATUS DOTS &amp; PROPORTION BARS</Label>
                      <Stack direction="row" gap={3} align="center">
                        <StatusDot tone="success" pulse label="Healthy" />
                        <StatusDot tone="info" label="Info" />
                        <StatusDot tone="warning" label="Warning" />
                        <StatusDot tone="danger" label="Danger" />
                        <StatusDot tone="accent" label="Accent" />
                        <StatusDot tone="muted" label="Idle" />
                      </Stack>
                      <ProportionBar
                        width="100%"
                        size="sm"
                        segments={[
                          { id: "proxy", value: 64, tone: "accent", label: "Proxy" },
                          { id: "direct", value: 24, tone: "info", label: "Direct" },
                          { id: "block", value: 12, tone: "danger", label: "Block" },
                        ]}
                      />
                    </Stack>

                    <Stack gap={2}>
                      <Label>ANY TABLER ICON VIA &lt;TablerIcon&gt;</Label>
                      <Stack direction="row" gap={3} align="center">
                        <TablerIcon icon={IconBrandGithub} size="lg" tone="primary" />
                        <TablerIcon icon={IconCpu} size="lg" tone="accent" />
                        <TablerIcon icon={IconRadar2} size="lg" tone="success" />
                      </Stack>
                    </Stack>
                  </Stack>
                </ScrollArea>
              </Pane>
            }
            secondary={
              <Pane>
                <SectionHeader
                  start={<Heading level={3}>Monolithic List, Sub-Rows &amp; Tabler Icon Set</Heading>}
                  end={<Badge variant="bracket">28 ALIASES + 5000+ TABLER</Badge>}
                />
                <ScrollArea style={{ flex: 1 }}>
                  <List>
                    <ListRow
                      active={selectedProcess === "chrome"}
                      onClick={() => setSelectedProcess("chrome")}
                      leading={<GlobeIcon tone="accent" />}
                      title="Google Chrome"
                      description="14 процессов · 2.84 MB/s"
                      meta={
                        <ProportionBar
                          segments={[
                            { id: "p", value: 3, tone: "accent" },
                            { id: "d", value: 1, tone: "info" },
                            { id: "b", value: 1, tone: "danger" },
                          ]}
                        />
                      }
                      trailing={<Badge tone="accent">PROXY</Badge>}
                    />
                    <ListRow
                      variant="subrow"
                      leading={<StatusDot tone="accent" size="sm" />}
                      title="github.com:443"
                      description="140.82.121.4 · RTT 22 ms"
                      trailing={
                        <Badge variant="bracket" tone="accent">
                          RULE:DEV
                        </Badge>
                      }
                    />
                    <ListRow
                      variant="subrow"
                      leading={<StatusDot tone="danger" size="sm" />}
                      title="telemetry.mozilla.org:443"
                      description="0.0.0.0 · заблокировано"
                      trailing={
                        <Badge variant="bracket" tone="danger">
                          AD-BLOCK
                        </Badge>
                      }
                    />
                    <ListRow
                      active={selectedProcess === "code"}
                      onClick={() => setSelectedProcess("code")}
                      leading={<TerminalIcon tone="info" />}
                      title="VS Code"
                      description="9 процессов · 412 KB/s"
                      meta={
                        <ProportionBar
                          segments={[
                            { id: "p", value: 4, tone: "accent" },
                            { id: "d", value: 1, tone: "info" },
                          ]}
                        />
                      }
                      trailing={
                        <Badge variant="bracket" tone="accent">
                          RULE:AI
                        </Badge>
                      }
                    />
                  </List>

                  <SectionHeader
                    start={<Label tone="primary">CURATED rootik/icons (TABLER ADAPTER)</Label>}
                  />
                  <HairlineGrid minColWidth="120px">
                    {CURATED_ICONS.map(({ name, Comp }) => (
                      <HairlineGridItem key={name}>
                        <Stack direction="row" gap={2} align="center">
                          <Comp size="md" tone="primary" />
                          <Text mono size="xs" tone="secondary" truncate>
                            {name}
                          </Text>
                        </Stack>
                      </HairlineGridItem>
                    ))}
                  </HairlineGrid>

                  <SectionHeader start={<Label tone="primary">EMPTY STATE ON DOT GRID</Label>} />
                  <EmptyState
                    dotGrid
                    icon={<SearchIcon size="lg" />}
                    title="Соединения не найдены"
                    description="Попробуйте изменить фильтр маршрутизации или очистить строку поиска."
                    action={
                      <Badge variant="bracket" tone="accent">
                        ESC: СБРОСИТЬ
                      </Badge>
                    }
                  />
                </ScrollArea>
              </Pane>
            }
          />
        </AppShell>
      </IconProvider>
    </RootikProvider>
  );
};
ContentAndIconsLab.storyName = "Content Lab";
