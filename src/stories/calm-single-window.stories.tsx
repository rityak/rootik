import type { Story } from "@ladle/react";
import { useState } from "react";
import { ActivityIcon, GlobeIcon, RefreshIcon, RouteIcon, SettingsIcon, SparklesIcon } from "../icons/index";
import {
  type AmbientTint,
  AppShell,
  AreaChart,
  Backdrop,
  Badge,
  BottomBar,
  Button,
  Chip,
  ChipGroup,
  CopyButton,
  type GeometryStyle,
  HeroBand,
  IconButton,
  List,
  ListRow,
  type LogEntry,
  LogView,
  NavItem,
  PageHeader,
  PowerButton,
  type PowerState,
  type RootikPresetName,
  RootikProvider,
  SegmentedControl,
  Select,
  SettingsGroup,
  SettingsRow,
  SlashFilter,
  Sparkline,
  Stack,
  StatStrip,
  StatusDot,
  Surface,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  type ThemeMode,
  TopBar,
  WindowControls,
} from "../index";

interface DemoNode {
  readonly id: string;
  readonly country: string;
  readonly protocol: string;
  readonly delay: number;
  readonly connections: number;
  readonly starred: boolean;
}

const INITIAL_NODES: readonly DemoNode[] = [
  { id: "Poland 1", country: "PL", protocol: "Hysteria2", delay: 118, connections: 6, starred: false },
  { id: "Netherlands 1", country: "NL", protocol: "Vless", delay: 120, connections: 0, starred: true },
  { id: "Estonia 0", country: "EE", protocol: "Trojan", delay: 90, connections: 0, starred: false },
  { id: "Finland 0", country: "FI", protocol: "Vless", delay: 102, connections: 2, starred: false },
  { id: "Sweden 1", country: "SE", protocol: "Hysteria2", delay: 92, connections: 0, starred: true },
  { id: "Germany LTE", country: "DE", protocol: "Hysteria2", delay: 193, connections: 0, starred: false },
  { id: "UAE", country: "AE", protocol: "Vless", delay: 95, connections: 1, starred: false },
];

const DEMO_LOGS: readonly LogEntry[] = [
  {
    id: "1",
    time: "10:28:00",
    level: "info",
    source: "core",
    message: "Mixed(http+socks) listening at 127.0.0.1:2080",
  },
  {
    id: "2",
    time: "10:29:14",
    level: "warning",
    source: "dns",
    message: "DNS resolve timeout: example.invalid",
  },
  { id: "3", time: "10:31:02", level: "error", source: "core", message: "dial tcp 1.2.3.4:443: i/o timeout" },
  {
    id: "4",
    time: "10:31:05",
    level: "info",
    source: "app",
    message:
      "start · config compiled cleanly in 6 ms · applied 11 nodes across 4 groups with automatic failover and health check enabled across primary and backup listeners",
  },
];

const SPARK = [18, 26, 22, 41, 37, 58, 60];
const TRAFFIC_DOWN = [42, 48, 55, 63, 71, 88, 96, 105];
const TRAFFIC_UP = [2.1, 2.5, 2.4, 2.9, 3.0, 2.8, 3.1, 3.2];

export const SingleWindowDesktopClient: Story = () => {
  const [preset, setPreset] = useState<RootikPresetName>("cobaltMonolith");
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [geometry, setGeometry] = useState<GeometryStyle>("soft");
  const [power, setPower] = useState<PowerState>("on");
  const [externalColor, setExternalColor] = useState<string>("");
  const [capture, setCapture] = useState<"Proxy" | "System" | "TUN">("Proxy");
  const [section, setSection] = useState<"network" | "routing" | "monitor" | "settings">("network");
  const [netTab, setNetTab] = useState("nodes");
  const [monTab, setMonTab] = useState("traffic");
  const [selectedExit, setSelectedExit] = useState("AUTO");
  const [query, setQuery] = useState("");
  const [nodes, setNodes] = useState<readonly DemoNode[]>(INITIAL_NODES);

  const ambient: AmbientTint = externalColor
    ? externalColor
    : power === "on"
      ? "success"
      : power === "pending"
        ? "warning"
        : power === "error"
          ? "danger"
          : "neutral";

  const filteredNodes = nodes.filter((n) =>
    `${n.id} ${n.protocol} ${n.country}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const toggleStar = (id: string) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, starred: !n.starred } : n)));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <RootikProvider theme={preset} mode={mode} geometry={geometry} ambient={ambient}>
        <Surface material="surface" radius="lg" padding="sm" border>
          <Stack direction="row" gap={3} wrap align="center">
            <SegmentedControl
              size="xs"
              value={preset}
              onValueChange={setPreset}
              options={[
                { value: "cobaltMonolith", label: "Cobalt" },
                { value: "oneDarkNight", label: "One Dark" },
                { value: "obsidianAmber", label: "Amber" },
              ]}
            />
            <SegmentedControl
              size="xs"
              value={mode}
              onValueChange={setMode}
              options={[
                { value: "dark", label: "Dark" },
                { value: "light", label: "Light" },
              ]}
            />
            <SegmentedControl
              size="xs"
              value={geometry}
              onValueChange={setGeometry}
              options={[
                { value: "soft", label: "Soft" },
                { value: "sharp", label: "Sharp" },
              ]}
            />
            <ChipGroup>
              <Chip active={externalColor === ""} onClick={() => setExternalColor("")}>
                Auto state tint
              </Chip>
              <Chip active={externalColor === "#a855f7"} onClick={() => setExternalColor("#a855f7")}>
                Violet glow
              </Chip>
              <Chip active={externalColor === "#f97316"} onClick={() => setExternalColor("#f97316")}>
                Sunset glow
              </Chip>
            </ChipGroup>
          </Stack>
        </Surface>

        <div style={{ height: 590, maxWidth: 940 }}>
          <AppShell
            chrome="unified"
            windowFrame
            backdrop={<Backdrop mode="static" placement="top" />}
            topBar={
              <TopBar
                dragRegion
                start={
                  <Stack direction="row" gap={2} align="center">
                    <Text weight="semibold">umiray</Text>
                    {section !== "network" ? (
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => setSection("network")}
                        leadingIcon={<StatusDot tone={power === "on" ? "success" : "muted"} />}
                      >
                        {power === "on" ? `${selectedExit} · 120 ms` : "Disconnected"}
                      </Button>
                    ) : null}
                  </Stack>
                }
                end={
                  <>
                    <IconButton size="sm" variant="ghost" aria-label="Refresh">
                      <RefreshIcon />
                    </IconButton>
                    <WindowControls variant="minimal" />
                  </>
                }
              />
            }
            bottomBar={
              <BottomBar layout="inline" align="center" aria-label="Main sections">
                <NavItem
                  icon={<GlobeIcon />}
                  label="Network"
                  active={section === "network"}
                  onClick={() => setSection("network")}
                />
                <NavItem
                  icon={<RouteIcon />}
                  label="Routing"
                  active={section === "routing"}
                  onClick={() => setSection("routing")}
                />
                <NavItem
                  icon={<ActivityIcon />}
                  label="Monitor"
                  active={section === "monitor"}
                  onClick={() => setSection("monitor")}
                />
                <NavItem
                  icon={<SettingsIcon />}
                  label="Settings"
                  active={section === "settings"}
                  onClick={() => setSection("settings")}
                />
              </BottomBar>
            }
          >
            {section === "network" ? (
              <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
                <HeroBand
                  leading={
                    <PowerButton
                      variant="tile"
                      state={power}
                      onClick={() => setPower((s) => (s === "on" ? "off" : "on"))}
                    />
                  }
                  title={power === "on" ? "Connected" : "Disconnected"}
                  titleMeta={power === "on" ? "1 h 39 m" : undefined}
                  description={
                    <>
                      <Text weight="medium">{selectedExit}</Text>
                      <Text tone="muted">→ Netherlands 1 · Vless ·</Text>
                      <Badge variant="plain" tone="success">
                        120 ms
                      </Badge>
                    </>
                  }
                  end={
                    <SegmentedControl
                      size="xs"
                      value={capture}
                      onValueChange={setCapture}
                      options={[
                        { value: "Proxy", label: "Proxy" },
                        { value: "System", label: "System" },
                        { value: "TUN", label: "TUN" },
                      ]}
                    />
                  }
                  endMeta={
                    <>
                      {capture !== "TUN" ? (
                        <CopyButton inline value="127.0.0.1:2080">
                          127.0.0.1:2080
                        </CopyButton>
                      ) : null}
                      <Stack direction="row" gap={2} align="center">
                        <Sparkline data={SPARK} width={44} height={14} tone="accent" />
                        <Text size="xs" tone="secondary" tabular>
                          ↓ 60 KB/s
                        </Text>
                      </Stack>
                    </>
                  }
                />

                <Tabs value={netTab} onValueChange={setNetTab} style={{ flex: 1, minHeight: 0 }}>
                  <TabList
                    bordered={false}
                    end={
                      <>
                        <SlashFilter
                          variant="subtle"
                          expandOnFocus
                          value={query}
                          onValueChange={setQuery}
                          placeholder="Search…"
                          aria-label="Search nodes"
                        />
                        <IconButton size="sm" variant="ghost" aria-label="Measure latency">
                          <RefreshIcon />
                        </IconButton>
                      </>
                    }
                  >
                    <Tab
                      value="nodes"
                      badge={
                        <Text size="xs" tone="muted">
                          {nodes.length}
                        </Text>
                      }
                    >
                      Nodes
                    </Tab>
                    <Tab
                      value="groups"
                      badge={
                        <Text size="xs" tone="muted">
                          4
                        </Text>
                      }
                    >
                      Groups
                    </Tab>
                    <Tab
                      value="sources"
                      badge={
                        <Text size="xs" tone="muted">
                          2
                        </Text>
                      }
                    >
                      Sources
                    </Tab>
                  </TabList>

                  <TabPanel value="nodes" style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
                    <div style={{ padding: "4px 16px 8px" }}>
                      <ChipGroup scrollable>
                        <Chip
                          active={selectedExit === "AUTO"}
                          meta="11"
                          onClick={() => setSelectedExit("AUTO")}
                        >
                          AUTO
                        </Chip>
                        <Chip active={selectedExit === "DIRECT"} onClick={() => setSelectedExit("DIRECT")}>
                          DIRECT
                        </Chip>
                        <Chip
                          active={selectedExit === "Europe"}
                          meta="8"
                          onClick={() => setSelectedExit("Europe")}
                        >
                          Europe
                        </Chip>
                        <Chip
                          active={selectedExit === "My servers"}
                          meta="3"
                          onClick={() => setSelectedExit("My servers")}
                        >
                          My servers
                        </Chip>
                      </ChipGroup>
                    </div>
                    <List variant="inset">
                      {filteredNodes.map((n) => (
                        <ListRow
                          key={n.id}
                          active={selectedExit === n.id}
                          onSelect={() => setSelectedExit(n.id)}
                          trailingReveal="hover"
                          leading={
                            <Badge variant="plain" tone="neutral">
                              {n.country}
                            </Badge>
                          }
                          title={n.id}
                          subtitle={n.protocol}
                          meta={
                            <Stack direction="row" gap={3} align="center">
                              {n.connections > 0 ? (
                                <Stack direction="row" gap={1} align="center">
                                  <StatusDot size="sm" tone="success" />
                                  <Text size="xs" tone="muted" tabular>
                                    {n.connections}
                                  </Text>
                                </Stack>
                              ) : null}
                              <Badge variant="plain" tone={n.delay < 150 ? "success" : "warning"}>
                                {n.delay} ms
                              </Badge>
                            </Stack>
                          }
                          trailing={
                            <>
                              <IconButton
                                size="xs"
                                variant="ghost"
                                tone={n.starred ? "warning" : "default"}
                                active={n.starred}
                                data-rk-keep-visible={n.starred ? "true" : undefined}
                                aria-label={`Favorite ${n.id}`}
                                onClick={() => toggleStar(n.id)}
                              >
                                <SparklesIcon />
                              </IconButton>
                              <IconButton size="xs" variant="ghost" aria-label={`Settings ${n.id}`}>
                                <SettingsIcon />
                              </IconButton>
                            </>
                          }
                        />
                      ))}
                    </List>
                  </TabPanel>

                  <TabPanel value="groups" style={{ flex: 1, overflow: "auto", padding: "0 4px" }}>
                    <List variant="inset">
                      <ListRow
                        active={selectedExit === "AUTO"}
                        onSelect={() => setSelectedExit("AUTO")}
                        title="AUTO"
                        subtitle="11 nodes · load-balance"
                        meta={
                          <Badge variant="plain" tone="success">
                            120 ms
                          </Badge>
                        }
                      />
                      <ListRow
                        active={selectedExit === "Europe"}
                        onSelect={() => setSelectedExit("Europe")}
                        title="Europe"
                        subtitle="8 nodes · fastest"
                        meta={
                          <Badge variant="plain" tone="success">
                            90 ms
                          </Badge>
                        }
                      />
                      <ListRow
                        active={selectedExit === "My servers"}
                        onSelect={() => setSelectedExit("My servers")}
                        title="My servers"
                        subtitle="3 nodes · manual"
                        meta={
                          <Badge variant="plain" tone="success">
                            74 ms
                          </Badge>
                        }
                      />
                    </List>
                  </TabPanel>

                  <TabPanel value="sources" style={{ flex: 1, overflow: "auto", padding: "0 4px" }}>
                    <List variant="inset">
                      <ListRow
                        title="Demo"
                        subtitle="subscription · 9 nodes · updated today"
                        trailing={
                          <Button size="xs" variant="soft">
                            Refresh
                          </Button>
                        }
                      />
                      <ListRow title="My links" subtitle="custom · 3 nodes" />
                    </List>
                  </TabPanel>
                </Tabs>
              </div>
            ) : null}

            {section === "routing" ? (
              <div style={{ flex: 1, overflow: "auto", padding: "16px 20px" }}>
                <Stack gap={5}>
                  <PageHeader
                    title="Routing"
                    badge={<Switch defaultChecked aria-label="Enable routing" />}
                    actions={
                      <Select variant="soft" fitContent aria-label="Preset" defaultValue="default">
                        <option value="default">Default</option>
                        <option value="direct-ru">Direct local</option>
                      </Select>
                    }
                  />
                  <SettingsGroup title="Rule sets">
                    <SettingsRow
                      title="Local domains"
                      description="1,183 domains · refreshed today"
                      control={
                        <Select
                          variant="soft"
                          fitContent
                          aria-label="Local domains exit"
                          defaultValue="direct"
                        >
                          <option value="direct">DIRECT</option>
                          <option value="selected">Selected exit</option>
                        </Select>
                      }
                    />
                    <SettingsRow
                      title="AI services"
                      description="OpenAI, Claude, Gemini"
                      control={<Switch defaultChecked aria-label="AI services" />}
                    />
                  </SettingsGroup>
                </Stack>
              </div>
            ) : null}

            {section === "monitor" ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  minHeight: 0,
                  padding: "12px 20px",
                }}
              >
                <Tabs value={monTab} onValueChange={setMonTab} style={{ flex: 1, minHeight: 0 }}>
                  <TabList
                    bordered={false}
                    end={
                      <Text size="xs" tone="muted" tabular>
                        9 connections · 2.3 MB
                      </Text>
                    }
                  >
                    <Tab value="traffic">Traffic</Tab>
                    <Tab value="logs">Logs</Tab>
                  </TabList>
                  <TabPanel value="traffic" style={{ paddingTop: 12 }}>
                    <Stack gap={4}>
                      <Surface material="raised" radius="lg" padding="md">
                        <Stack gap={3}>
                          <StatStrip
                            items={[
                              { label: "Download", value: "105 KB/s", tone: "accent" },
                              { label: "Upload", value: "3.2 KB/s", tone: "success" },
                            ]}
                          />
                          <AreaChart
                            height={96}
                            min={0}
                            showLegend={false}
                            label="Throughput"
                            series={[
                              { id: "down", label: "Download", tone: "accent", data: TRAFFIC_DOWN },
                              { id: "up", label: "Upload", tone: "success", data: TRAFFIC_UP },
                            ]}
                          />
                        </Stack>
                      </Surface>
                      <SettingsGroup title="Processes">
                        <SettingsRow
                          title="Chromium"
                          description="6 connections · ↓ 2.2 MB · ↑ 110 KB"
                          control={
                            <Button size="xs" variant="soft">
                              + Rule
                            </Button>
                          }
                        />
                        <SettingsRow
                          title="Code"
                          description="3 connections · ↓ 758 KB · ↑ 36.7 KB"
                          control={
                            <Button size="xs" variant="soft">
                              + Rule
                            </Button>
                          }
                        />
                      </SettingsGroup>
                    </Stack>
                  </TabPanel>
                  <TabPanel value="logs" style={{ flex: 1, minHeight: 0, paddingTop: 8 }}>
                    <LogView entries={DEMO_LOGS} collapseLength={110} maxHeight="100%" />
                  </TabPanel>
                </Tabs>
              </div>
            ) : null}

            {section === "settings" ? (
              <div style={{ flex: 1, overflow: "auto", padding: "16px 20px" }}>
                <Stack gap={5}>
                  <PageHeader title="Settings" description="Startup, capture and appearance." />
                  <SettingsGroup title="Startup">
                    <SettingsRow
                      title="Launch at sign-in"
                      description="Start minimized in system tray"
                      control={<Switch defaultChecked aria-label="Launch at sign-in" />}
                    />
                    <SettingsRow
                      title="Connect on launch"
                      description="Restore previous exit and capture mode"
                      control={<Switch aria-label="Connect on launch" />}
                    />
                    <SettingsRow
                      title="Language"
                      control={
                        <Select variant="soft" fitContent aria-label="Language" defaultValue="auto">
                          <option value="auto">Automatic</option>
                          <option value="en">English</option>
                          <option value="ru">Русский</option>
                        </Select>
                      }
                    />
                  </SettingsGroup>
                </Stack>
              </div>
            ) : null}
          </AppShell>
        </div>
      </RootikProvider>
    </div>
  );
};
