import type { Story } from "@ladle/react";
import { useMemo, useState } from "react";
import {
  ActivityIcon,
  CommandIcon,
  GlobeIcon,
  LayersIcon,
  LockIcon,
  MoonIcon,
  RouteIcon,
  ServerIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SunIcon,
  TerminalIcon,
} from "../icons";
import {
  Accordion,
  AccordionItem,
  AppShell,
  type AppShellChrome,
  AreaChart,
  Backdrop,
  type BackdropMode,
  Badge,
  Button,
  type ClarityMode,
  Combobox,
  CommandPalette,
  type CommandPaletteItem,
  CopyButton,
  DatePicker,
  Drawer,
  Field,
  FileDrop,
  Heading,
  IconButton,
  Kbd,
  KeyValue,
  Label,
  List,
  ListRow,
  Menu,
  MenuItem,
  MenuLabel,
  MultiSelect,
  NavGroup,
  NavItem,
  NavRail,
  NumberInput,
  Pane,
  PasswordInput,
  ProportionBar,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  SegmentedControl,
  SlashFilter,
  Sparkline,
  SplitPane,
  Stack,
  StatusBar,
  StatusDot,
  Surface,
  Switch,
  Text,
  type ThemeMode,
  ToastProvider,
  Tooltip,
  TopBar,
  useToast,
  WindowControls,
} from "../index";

type RoutePolicy = "proxy" | "direct" | "block";

interface SpacePreset {
  readonly id: string;
  readonly key: string;
  readonly name: string;
  readonly accent: string;
  readonly exit: string;
  readonly rtt: string;
}

const SPACES: readonly SpacePreset[] = [
  { id: "dev", key: "1", name: "Dev / Work", accent: "#61afef", exit: "DE-FRA-02", rtt: "24 ms" },
  { id: "default", key: "2", name: "Amber Ops", accent: "#e5a93c", exit: "NL-AMS-01", rtt: "31 ms" },
  { id: "gaming", key: "3", name: "Low-RTT", accent: "#3fb950", exit: "FI-HEL-01", rtt: "19 ms" },
  { id: "stealth", key: "4", name: "Stealth", accent: "#c678dd", exit: "CH-ZRH-01", rtt: "36 ms" },
];

interface ProcessItem {
  readonly id: string;
  readonly name: string;
  readonly binary: string;
  readonly policy: RoutePolicy;
  readonly proxyPct: number;
  readonly spark: readonly number[];
  readonly sockets: readonly {
    readonly host: string;
    readonly meta: string;
    readonly rule: string;
    readonly tone: "accent" | "info" | "danger" | "success";
  }[];
}

const INITIAL_PROCESSES: readonly ProcessItem[] = [
  {
    id: "cursor",
    name: "Antigravity / Code",
    binary: "/usr/bin/agy · PID 2048",
    policy: "proxy",
    proxyPct: 86,
    spark: [6, 9, 12, 18, 15, 22, 19, 24],
    sockets: [
      {
        host: "generativelanguage.googleapis.com:443",
        meta: "HTTP/3 · DE-FRA-02 · 24 ms",
        rule: "RULE:AI",
        tone: "accent",
      },
      { host: "api.github.com:443", meta: "TLS 1.3 · DE-FRA-02 · 28 ms", rule: "RULE:DEV", tone: "accent" },
    ],
  },
  {
    id: "browser",
    name: "Chromium Browser",
    binary: "/usr/bin/chromium · PID 4812",
    policy: "proxy",
    proxyPct: 62,
    spark: [10, 14, 11, 16, 13, 15, 12, 14],
    sockets: [
      { host: "docs.rs:443", meta: "HTTP/2 · DE-FRA-02 · 31 ms", rule: "RULE:DEV", tone: "accent" },
      { host: "localhost:61000", meta: "Loopback · DIRECT · <1 ms", rule: "LOCAL", tone: "info" },
      { host: "metrics.ads.example:443", meta: "Dropped by DNS filter", rule: "ADBLOCK", tone: "danger" },
    ],
  },
  {
    id: "bun",
    name: "bun / vite dev",
    binary: "~/.bun/bin/bun · PID 7391",
    policy: "direct",
    proxyPct: 12,
    spark: [2, 4, 3, 8, 5, 4, 3, 2],
    sockets: [
      { host: "registry.npmjs.org:443", meta: "TLS 1.3 · DIRECT · 19 ms", rule: "DIRECT", tone: "info" },
    ],
  },
];

const TRAFFIC_PROXY = [11.2, 14.5, 13.8, 18.2, 22.1, 20.4, 25.6, 29.0, 24.8, 27.3, 23.1, 26.8];
const TRAFFIC_DIRECT = [3.8, 4.4, 4.1, 5.9, 6.2, 5.5, 7.4, 8.1, 6.8, 7.2, 6.1, 6.6];
const TRAFFIC_LABELS = ["-11m", "-10m", "-9m", "-8m", "-7m", "-6m", "-5m", "-4m", "-3m", "-2m", "-1m", "now"];

function ShowcaseApp({
  space,
  setSpaceId,
  mode,
  setMode,
  clarity,
  setClarity,
}: {
  readonly space: SpacePreset;
  readonly setSpaceId: (id: string) => void;
  readonly mode: ThemeMode;
  readonly setMode: (next: ThemeMode) => void;
  readonly clarity: ClarityMode;
  readonly setClarity: (next: ClarityMode) => void;
}) {
  const { toast } = useToast();
  const [chrome, setChrome] = useState<AppShellChrome>("framed");
  const [backdropMode, setBackdropMode] = useState<BackdropMode>("baked");
  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState("traffic");
  const [connected, setConnected] = useState(true);
  const [killSwitch, setKillSwitch] = useState(true);
  const [query, setQuery] = useState("");
  const [routeFilter, setRouteFilter] = useState("All");
  const [processes, setProcesses] = useState<readonly ProcessItem[]>(INITIAL_PROCESSES);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mtu, setMtu] = useState<number | null>(1420);

  const filteredProcesses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return processes.filter((proc) => {
      if (routeFilter !== "All" && proc.policy !== routeFilter.toLowerCase()) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        proc.name.toLowerCase().includes(q) ||
        proc.sockets.some((s) => s.host.toLowerCase().includes(q) || s.rule.toLowerCase().includes(q))
      );
    });
  }, [processes, query, routeFilter]);

  const commands = useMemo<readonly CommandPaletteItem[]>(
    () => [
      ...SPACES.map((s) => ({
        id: `space-${s.id}`,
        group: "Пространства (Spaces)",
        label: `Space ${s.key}: ${s.name}`,
        description: `Выход ${s.exit} · ${s.rtt}`,
        icon: <LayersIcon size="sm" />,
        shortcut: <Kbd>{s.key}</Kbd>,
        onSelect: () => {
          setSpaceId(s.id);
          toast({ title: `Пространство: ${s.name}`, description: `Узел ${s.exit} · ${s.rtt}`, tone: "info" });
        },
      })),
      {
        id: "toggle-vpn",
        group: "Туннель",
        label: connected ? "Отключить туннель utun4" : "Подключить туннель utun4",
        icon: <ShieldCheckIcon size="sm" />,
        tone: connected ? "danger" : "default",
        onSelect: () => {
          setConnected((v) => !v);
          toast({
            title: connected ? "Туннель остановлен" : "Туннель активен",
            description: connected ? "Трафик переведён в Direct" : `Подключено к ${space.exit}`,
            tone: connected ? "warning" : "success",
          });
        },
      },
      {
        id: "open-settings",
        group: "Система",
        label: "Параметры интерфейса utun4...",
        icon: <SettingsIcon size="sm" />,
        onSelect: () => setSettingsOpen(true),
      },
    ],
    [connected, setSpaceId, space.exit, toast],
  );

  const updatePolicy = (id: string, next: RoutePolicy) => {
    setProcesses((prev) => prev.map((p) => (p.id === id ? { ...p, policy: next } : p)));
    toast({
      title: `Политика обновлена → ${next.toUpperCase()}`,
      tone: next === "block" ? "danger" : "info",
      duration: 2200,
    });
  };

  return (
    <>
      <AppShell
        chrome={chrome}
        windowFrame={chrome === "framed"}
        backdrop={<Backdrop mode={backdropMode} intensity="soft" />}
        topBar={
          <TopBar
            dragRegion
            start={
              <Stack direction="row" gap={3} align="center">
                <Text mono weight="semibold">
                  <Text tone="accent" mono weight="semibold">
                    AETHER
                  </Text>
                  {" // TUN"}
                </Text>
                <Stack direction="row" gap={1} align="center">
                  {SPACES.map((s) => (
                    <Button
                      key={s.id}
                      variant="bracket"
                      size="xs"
                      active={space.id === s.id}
                      onClick={() => setSpaceId(s.id)}
                    >
                      {s.key}:{s.name}
                    </Button>
                  ))}
                </Stack>
              </Stack>
            }
            end={
              <Stack direction="row" gap={2} align="center">
                <Button
                  size="xs"
                  variant="secondary"
                  leadingIcon={<CommandIcon size="xs" />}
                  trailingIcon={<Kbd>⌘K</Kbd>}
                  onClick={() => setCmdOpen(true)}
                >
                  Поиск
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => setChrome((c) => (c === "framed" ? "flush" : "framed"))}
                >
                  {chrome === "framed" ? "Framed" : "Flush"}
                </Button>
                <Button
                  size="xs"
                  variant={clarity === "minimal" ? "soft" : "ghost"}
                  active={clarity === "minimal"}
                  onClick={() => setClarity(clarity === "rich" ? "minimal" : "rich")}
                >
                  {clarity === "minimal" ? "A11y" : "Rich"}
                </Button>
                <Tooltip content={mode === "dark" ? "Светлая тема" : "Тёмная тема"} side="bottom">
                  <IconButton
                    size="xs"
                    variant="ghost"
                    aria-label={mode === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
                    onClick={() => setMode(mode === "dark" ? "light" : "dark")}
                  >
                    {mode === "dark" ? <SunIcon size="sm" /> : <MoonIcon size="sm" />}
                  </IconButton>
                </Tooltip>
                <WindowControls variant="minimal" />
              </Stack>
            }
          />
        }
        navRail={
          <NavRail
            collapsed={collapsed}
            footer={
              <Button variant="bracket" fullWidth onClick={() => setCollapsed((c) => !c)}>
                {collapsed ? "⇥" : "⇤ Свернуть"}
              </Button>
            }
          >
            <NavGroup title="Мониторинг">
              <NavItem
                icon={<ActivityIcon size="sm" />}
                label="Трафик и сокеты"
                badge={<Badge size="xs">{processes.length}</Badge>}
                active={activeNav === "traffic"}
                onClick={() => setActiveNav("traffic")}
              />
              <NavItem
                icon={<RouteIcon size="sm" />}
                label="Маршруты"
                active={activeNav === "routes"}
                onClick={() => setActiveNav("routes")}
              />
              <NavItem
                icon={<GlobeIcon size="sm" />}
                label="Узлы"
                badge={<StatusDot tone="success" size="sm" />}
                active={activeNav === "nodes"}
                onClick={() => setActiveNav("nodes")}
              />
            </NavGroup>
            <NavGroup title="Система">
              <NavItem
                icon={<TerminalIcon size="sm" />}
                label="Логи ядра"
                active={activeNav === "logs"}
                onClick={() => setActiveNav("logs")}
              />
              <NavItem
                icon={<SettingsIcon size="sm" />}
                label="Конфигурация"
                active={activeNav === "settings"}
                onClick={() => setSettingsOpen(true)}
              />
            </NavGroup>
          </NavRail>
        }
        statusBar={
          <StatusBar
            start={
              <Stack direction="row" gap={2} align="center">
                <StatusDot tone={connected ? "success" : "warning"} pulse={connected} />
                <span>
                  TUN: utun4 │ EXIT: {space.exit} ({space.rtt}) │ MTU {mtu}
                </span>
              </Stack>
            }
            end={<span>ROOTIK 2.0 FULL SHOWCASE · 0 DEPS</span>}
          />
        }
      >
        <SplitPane
          resizable
          defaultSize={284}
          minSize={228}
          maxSize={380}
          primary={
            <Pane>
              <SectionHeader
                start={<Label tone="primary">ЩИТ СОСТОЯНИЯ</Label>}
                end={
                  <Badge variant="bracket" tone={connected ? "success" : "warning"}>
                    {connected ? "PROTECTED" : "DIRECT"}
                  </Badge>
                }
              />
              <ScrollArea style={{ flex: 1 }}>
                <Stack gap={3} style={{ padding: "var(--rk-space-4)" }}>
                  <Surface material="recessed" border radius="sm" padding="md">
                    <Stack gap={3}>
                      <Stack direction="row" justify="between" align="center">
                        <Stack gap={1}>
                          <Text weight="semibold">{connected ? "Туннель активен" : "Отключено"}</Text>
                          <Text mono size="xs" tone="secondary">
                            {space.exit} · VLESS REALITY
                          </Text>
                        </Stack>
                        <Switch
                          checked={connected}
                          onCheckedChange={setConnected}
                          tone="success"
                          aria-label="Переключить туннель"
                        />
                      </Stack>
                      <Sparkline
                        data={[26, 25, 24, 23, 25, 24, 24]}
                        tone={connected ? "success" : "warning"}
                        width={186}
                        height={28}
                      />
                    </Stack>
                  </Surface>

                  <Stack gap={2}>
                    <KeyValue label="Внешний IP" value="185.22.142.19" monoValue />
                    <KeyValue label="Задержка RTT" value={space.rtt} tone="success" monoValue />
                    <KeyValue label="DNS утечки" value="0 detected" tone="success" monoValue />
                    <KeyValue label="Фон тумана" value={backdropMode.toUpperCase()} monoValue />
                  </Stack>

                  <Switch
                    checked={killSwitch}
                    onCheckedChange={setKillSwitch}
                    label="Kill Switch"
                    description="Блокировать трафик вне туннеля"
                  />

                  <Button
                    variant="secondary"
                    size="xs"
                    fullWidth
                    leadingIcon={<LockIcon size="xs" />}
                    onClick={() =>
                      setBackdropMode((m) =>
                        m === "baked" ? "animated" : m === "animated" ? "off" : "baked",
                      )
                    }
                  >
                    Фон: {backdropMode.toUpperCase()}
                  </Button>
                </Stack>

                <SectionHeader start={<Label>БЫСТРЫЕ УЗЛЫ</Label>} />
                <List>
                  {SPACES.map((s) => (
                    <ListRow
                      key={s.id}
                      active={space.id === s.id}
                      leading={<ServerIcon size="sm" />}
                      title={s.exit}
                      description={s.name}
                      trailing={
                        <Text mono tabular size="xs" tone="accent">
                          {s.rtt}
                        </Text>
                      }
                      onClick={() => setSpaceId(s.id)}
                    />
                  ))}
                </List>
              </ScrollArea>
            </Pane>
          }
          secondary={
            <Pane>
              <SectionHeader
                start={<Heading level={3}>Телеметрия трафика и активные процессы</Heading>}
                end={
                  <Badge variant="bracket" tone="accent">
                    SPACE: {space.name.toUpperCase()}
                  </Badge>
                }
              />

              <div
                style={{
                  padding: "var(--rk-space-3) var(--rk-space-4)",
                  borderBottom: "var(--rk-hairline-width) solid var(--rk-hairline)",
                }}
              >
                <AreaChart
                  label="Живой поток Tunnel / Proxy и Direct / Bypass"
                  height={156}
                  unit="MB/s"
                  labels={TRAFFIC_LABELS}
                  series={[
                    { id: "proxy", label: "Tunnel / Proxy", data: TRAFFIC_PROXY, tone: "accent" },
                    { id: "direct", label: "Direct / Bypass", data: TRAFFIC_DIRECT, tone: "info" },
                  ]}
                />
              </div>

              <SlashFilter
                value={query}
                onValueChange={setQuery}
                placeholder="фильтр по процессу, домену или [RULE]..."
                filters={
                  <Menu
                    trigger={(props) => (
                      <Button {...props} variant="bracket" prefix="Route:" active={routeFilter !== "All"}>
                        {routeFilter}
                      </Button>
                    )}
                  >
                    <MenuLabel>Фильтр политики</MenuLabel>
                    {(["All", "Proxy", "Direct", "Block"] as const).map((opt) => (
                      <MenuItem key={opt} selected={routeFilter === opt} onSelect={() => setRouteFilter(opt)}>
                        {opt}
                      </MenuItem>
                    ))}
                  </Menu>
                }
              />

              <ScrollArea style={{ flex: 1 }}>
                <Accordion variant="row" defaultValue={["cursor"]}>
                  {filteredProcesses.map((proc) => (
                    <AccordionItem
                      key={proc.id}
                      value={proc.id}
                      title={proc.name}
                      description={`${proc.binary} · ${proc.sockets.length} сок.`}
                      leading={
                        <StatusDot
                          tone={
                            proc.policy === "block" ? "danger" : proc.policy === "direct" ? "info" : "success"
                          }
                        />
                      }
                      meta={
                        <Stack direction="row" gap={3} align="center">
                          <Sparkline
                            data={proc.spark}
                            tone={
                              proc.policy === "block"
                                ? "danger"
                                : proc.policy === "direct"
                                  ? "info"
                                  : "accent"
                            }
                            width={68}
                            height={20}
                          />
                          <ProportionBar
                            segments={[
                              { id: "p", value: proc.proxyPct, tone: "accent" },
                              { id: "d", value: 100 - proc.proxyPct, tone: "info" },
                            ]}
                          />
                        </Stack>
                      }
                      trailing={
                        <SegmentedControl
                          size="xs"
                          aria-label={`Политика для ${proc.name}`}
                          value={proc.policy}
                          onValueChange={(next) => updatePolicy(proc.id, next)}
                          options={[
                            { value: "proxy", label: "Proxy", tone: "accent" },
                            { value: "direct", label: "Direct", tone: "info" },
                            { value: "block", label: "Block", tone: "danger" },
                          ]}
                        />
                      }
                    >
                      <List>
                        {proc.sockets.map((sock) => (
                          <ListRow
                            key={sock.host}
                            variant="subrow"
                            title={sock.host}
                            description={sock.meta}
                            trailing={
                              <Badge variant="bracket" tone={sock.tone}>
                                {sock.rule}
                              </Badge>
                            }
                          />
                        ))}
                      </List>
                    </AccordionItem>
                  ))}
                </Accordion>
              </ScrollArea>
            </Pane>
          }
        />
      </AppShell>

      <CommandPalette
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        hotkey="mod+k"
        placeholder="Переключить Space, узел или команду..."
        emptyText="Команды не найдены"
        items={commands}
      />

      <Drawer
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        size="sm"
        title="Параметры интерфейса utun4"
        description="Изменения применяются без перезапуска активных сокетов."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSettingsOpen(false)}>
              Отмена
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setSettingsOpen(false);
                toast({ title: "Конфигурация сохранена", description: `MTU = ${mtu}`, tone: "success" });
              }}
            >
              Применить
            </Button>
          </>
        }
      >
        <Stack gap={3}>
          <CopyButton value="rootik://interface/utun4" copiedLabel="Скопировано">
            Копировать адрес интерфейса
          </CopyButton>
          <Field label="Ключ доступа">
            {(field) => (
              <PasswordInput
                {...field}
                defaultValue="rootik-local"
                showLabel="Показать ключ"
                hideLabel="Скрыть ключ"
              />
            )}
          </Field>
          <Field label="Дата обслуживания">
            {(field) => (
              <DatePicker
                {...field}
                referenceDate="2026-12-09"
                calendarLabel="Дата обслуживания"
                openCalendarLabel="Открыть календарь"
              />
            )}
          </Field>
          <FileDrop
            label="Файл конфигурации"
            accept=".json,application/json"
            onFilesChange={(files) => {
              if (files[0]) toast({ title: "Файл выбран", description: files[0].name });
            }}
          />
          <Field label="MTU" htmlFor="showcase-mtu">
            {(field) => (
              <NumberInput {...field} mono value={mtu} onValueChange={setMtu} min={576} max={9000} unit="B" />
            )}
          </Field>
          <Field label="DNS-резолвер" htmlFor="showcase-dns">
            {(field) => (
              <Combobox
                {...field}
                mono
                defaultValue="cf"
                options={[
                  { value: "cf", label: "Cloudflare DoH (1.1.1.1)" },
                  { value: "q9", label: "Quad9 DoT (9.9.9.9)" },
                  { value: "local", label: "System Resolver" },
                ]}
              />
            )}
          </Field>
          <Field label="Протоколы маршрутизации">
            {(field) => (
              <MultiSelect
                {...field}
                defaultValue={["tcp"]}
                options={[
                  { value: "tcp", label: "TCP" },
                  { value: "udp", label: "UDP" },
                ]}
              />
            )}
          </Field>
        </Stack>
      </Drawer>
    </>
  );
}

export const FullAppShowcase: Story = () => {
  const [spaceId, setSpaceId] = useState("dev");
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [clarity, setClarity] = useState<ClarityMode>("rich");

  const space = SPACES.find((s) => s.id === spaceId) ?? (SPACES[0] as SpacePreset);

  return (
    <RootikProvider
      mode={mode}
      clarity={clarity}
      accent={space.accent}
      style={{ height: "100vh", width: "100%" }}
    >
      <ToastProvider position="bottom-right">
        <ShowcaseApp
          space={space}
          setSpaceId={setSpaceId}
          mode={mode}
          setMode={setMode}
          clarity={clarity}
          setClarity={setClarity}
        />
      </ToastProvider>
    </RootikProvider>
  );
};
FullAppShowcase.storyName = "Full App Showcase";
