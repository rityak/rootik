import type { Story } from "@ladle/react";
import { useMemo, useState } from "react";
import {
  ActivityIcon,
  CopyIcon,
  LayersIcon,
  LockIcon,
  MoonIcon,
  NetworkIcon,
  RefreshIcon,
  RouteIcon,
  ServerIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SunIcon,
  TerminalIcon,
} from "../icons";
import {
  AppShell,
  Backdrop,
  Badge,
  Button,
  Checkbox,
  type ClarityMode,
  Field,
  HairlineGrid,
  HairlineGridItem,
  Heading,
  IconButton,
  Input,
  Kbd,
  Label,
  List,
  ListRow,
  NavGroup,
  NavItem,
  NavRail,
  Pane,
  ProportionBar,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  SegmentedControl,
  Select,
  SlashFilter,
  Slider,
  SplitPane,
  Stack,
  StatusBar,
  StatusDot,
  Switch,
  Text,
  Textarea,
  type ThemeMode,
  TopBar,
  WindowControls,
  type WindowControlsVariant,
} from "../index";

type RoutePolicy = "proxy" | "direct" | "block";

interface RuleRow {
  readonly id: string;
  readonly domain: string;
  readonly group: string;
  readonly policy: RoutePolicy;
  readonly traffic: number;
}

const INITIAL_RULES: readonly RuleRow[] = [
  { id: "r1", domain: "api.anthropic.com", group: "RULE:AI", policy: "proxy", traffic: 78 },
  { id: "r2", domain: "github.com", group: "RULE:DEV", policy: "proxy", traffic: 54 },
  { id: "r3", domain: "localhost:61000", group: "LOCAL", policy: "direct", traffic: 92 },
  { id: "r4", domain: "telemetry.tracker.example", group: "ADBLOCK", policy: "block", traffic: 16 },
];

const ROUTE_CYCLE = ["All", "Proxy", "Direct", "Block"] as const;
const EXIT_CYCLE = ["DE-FRA-02", "NL-AMS-01", "CH-ZRH-01"] as const;

export const ControlsAndChromeLab: Story = () => {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [clarity, setClarity] = useState<ClarityMode>("rich");
  const [fontSize, setFontSize] = useState(13);
  const [winVariant, setWinVariant] = useState<WindowControlsVariant>("minimal");
  const [maximized, setMaximized] = useState(false);
  const [lastWindowEvent, setLastWindowEvent] = useState("READY");

  const [collapsed, setCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState("rules");

  const [query, setQuery] = useState("");
  const [routeFilterIdx, setRouteFilterIdx] = useState(0);
  const [exitIdx, setExitIdx] = useState(0);
  const [rules, setRules] = useState<readonly RuleRow[]>(INITIAL_RULES);
  const [selectedIds, setSelectedIds] = useState<readonly string[]>(["r1", "r2"]);

  const [globalMode, setGlobalMode] = useState<RoutePolicy>("proxy");
  const [killSwitch, setKillSwitch] = useState(true);
  const [dnsOverHttps, setDnsOverHttps] = useState(true);
  const [saving, setSaving] = useState(false);
  const [endpoint, setEndpoint] = useState("185.22.142.19:443");
  const [protocol, setProtocol] = useState("vless-reality");
  const [mtu, setMtu] = useState(1420);
  const [notes, setNotes] = useState(
    "Маршрутизация ИИ-сервисов через Франкфурт (DE-FRA-02), локальная сеть — напрямую.",
  );

  const routeFilter = ROUTE_CYCLE[routeFilterIdx] ?? "All";
  const activeExit = EXIT_CYCLE[exitIdx] ?? "DE-FRA-02";

  const filteredRules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rules.filter((row) => {
      if (routeFilter !== "All" && row.policy !== routeFilter.toLowerCase()) {
        return false;
      }
      if (!q) {
        return true;
      }
      return row.domain.toLowerCase().includes(q) || row.group.toLowerCase().includes(q);
    });
  }, [rules, query, routeFilter]);

  const allChecked = filteredRules.length > 0 && filteredRules.every((r) => selectedIds.includes(r.id));
  const someChecked = filteredRules.some((r) => selectedIds.includes(r.id)) && !allChecked;

  const toggleAll = (next: boolean) => {
    if (next) {
      setSelectedIds(Array.from(new Set([...selectedIds, ...filteredRules.map((r) => r.id)])));
    } else {
      const visible = new Set(filteredRules.map((r) => r.id));
      setSelectedIds(selectedIds.filter((id) => !visible.has(id)));
    }
  };

  const toggleOne = (id: string, next: boolean) => {
    setSelectedIds((prev) => (next ? [...prev, id] : prev.filter((item) => item !== id)));
  };

  const updatePolicy = (id: string, policy: RoutePolicy) => {
    setRules((prev) => prev.map((row) => (row.id === id ? { ...row, policy } : row)));
  };

  const isEndpointInvalid = endpoint.trim().length === 0 || !endpoint.includes(":");

  const windowControlsEl = (
    <WindowControls
      variant={winVariant}
      maximized={maximized}
      onMinimize={() => setLastWindowEvent("MINIMIZE")}
      onMaximize={() => {
        setMaximized((m) => !m);
        setLastWindowEvent(maximized ? "RESTORE" : "MAXIMIZE");
      }}
      onClose={() => setLastWindowEvent("CLOSE")}
    />
  );

  return (
    <RootikProvider
      mode={mode}
      clarity={clarity}
      fontSize={fontSize}
      style={{ height: "100vh", width: "100%" }}
    >
      <AppShell
        chrome="framed"
        windowFrame
        backdrop={<Backdrop mode="baked" intensity="soft" />}
        topBar={
          <TopBar
            dragRegion
            start={
              <Stack direction="row" gap={3} align="center">
                {winVariant === "macos" ? windowControlsEl : null}
                <Text mono weight="semibold">
                  <Text tone="accent" mono weight="semibold">
                    ROOTIK
                  </Text>
                  {" // CONTROLS & WINDOW CHROME"}
                </Text>
              </Stack>
            }
            end={
              <Stack direction="row" gap={2} align="center">
                <SegmentedControl
                  size="xs"
                  aria-label="Стиль кнопок окна"
                  value={winVariant}
                  onValueChange={setWinVariant}
                  options={[
                    { value: "minimal", label: "MINIMAL" },
                    { value: "windows", label: "WIN" },
                    { value: "macos", label: "MAC" },
                    { value: "auto", label: "AUTO" },
                  ]}
                />
                <Button
                  size="xs"
                  variant={clarity === "minimal" ? "soft" : "ghost"}
                  active={clarity === "minimal"}
                  onClick={() => setClarity((c) => (c === "rich" ? "minimal" : "rich"))}
                >
                  {clarity === "minimal" ? "Minimal A11y" : "Rich"}
                </Button>
                <IconButton
                  size="xs"
                  variant="ghost"
                  aria-label={mode === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
                  onClick={() => setMode((m) => (m === "dark" ? "light" : "dark"))}
                >
                  {mode === "dark" ? <SunIcon size="sm" /> : <MoonIcon size="sm" />}
                </IconButton>
                {winVariant !== "macos" ? windowControlsEl : null}
              </Stack>
            }
          />
        }
        navRail={
          <NavRail
            collapsed={collapsed}
            footer={
              <Button
                variant="bracket"
                fullWidth
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? "Развернуть меню" : "Свернуть меню"}
              >
                {collapsed ? "⇥" : "⇤ Свернуть"}
              </Button>
            }
          >
            <NavGroup title="Управление">
              <NavItem
                icon={<RouteIcon size="sm" />}
                label="Правила"
                badge={<Badge size="xs">{rules.length}</Badge>}
                active={activeNav === "rules"}
                onClick={() => setActiveNav("rules")}
              />
              <NavItem
                icon={<ServerIcon size="sm" />}
                label="Узлы"
                badge={<StatusDot tone="success" size="sm" />}
                active={activeNav === "nodes"}
                onClick={() => setActiveNav("nodes")}
              />
              <NavItem
                icon={<ActivityIcon size="sm" />}
                label="Соединения"
                active={activeNav === "conn"}
                onClick={() => setActiveNav("conn")}
              />
            </NavGroup>
            <NavGroup title="Система">
              <NavItem
                icon={<TerminalIcon size="sm" />}
                label="Логи"
                active={activeNav === "logs"}
                onClick={() => setActiveNav("logs")}
              />
              <NavItem
                icon={<SettingsIcon size="sm" />}
                label="Настройки"
                active={activeNav === "settings"}
                onClick={() => setActiveNav("settings")}
              />
            </NavGroup>
          </NavRail>
        }
        statusBar={
          <StatusBar
            start={
              <Stack direction="row" gap={2} align="center">
                <StatusDot tone={killSwitch ? "success" : "warning"} pulse={killSwitch} />
                <span>
                  WIN: {winVariant.toUpperCase()} ({lastWindowEvent}) · SELECTED: {selectedIds.length}/
                  {rules.length}
                </span>
              </Stack>
            }
            end={
              <span>
                EXIT: {activeExit} · MTU {mtu} · BASE {fontSize}PX
              </span>
            }
          />
        }
      >
        <SplitPane
          resizable
          defaultSize={500}
          minSize={340}
          maxSize={640}
          primary={
            <Pane>
              <SectionHeader
                start={<Heading level={3}>Правила маршрутизации и SlashFilter</Heading>}
                end={
                  <Stack direction="row" gap={2} align="center">
                    <Checkbox
                      variant="bracket"
                      checked={allChecked}
                      indeterminate={someChecked}
                      onCheckedChange={toggleAll}
                      label="Все"
                    />
                    <IconButton
                      size="xs"
                      variant="ghost"
                      aria-label="Сбросить фильтр"
                      onClick={() => {
                        setQuery("");
                        setRouteFilterIdx(0);
                      }}
                    >
                      <RefreshIcon size="sm" />
                    </IconButton>
                  </Stack>
                }
              />

              <SlashFilter
                value={query}
                onValueChange={setQuery}
                placeholder="домен или группа..."
                filters={
                  <>
                    <Button
                      variant="bracket"
                      prefix="Route:"
                      active={routeFilter !== "All"}
                      onClick={() => setRouteFilterIdx((i) => (i + 1) % ROUTE_CYCLE.length)}
                    >
                      {routeFilter}
                    </Button>
                    <Button
                      variant="bracket"
                      prefix="Exit:"
                      tone="info"
                      onClick={() => setExitIdx((i) => (i + 1) % EXIT_CYCLE.length)}
                    >
                      {activeExit}
                    </Button>
                  </>
                }
              />

              <ScrollArea style={{ flex: 1 }}>
                <List>
                  {filteredRules.map((row) => {
                    const checked = selectedIds.includes(row.id);
                    return (
                      <ListRow
                        key={row.id}
                        active={checked}
                        leading={
                          <Checkbox
                            variant="bracket"
                            checked={checked}
                            aria-label={`Выбрать ${row.domain}`}
                            onCheckedChange={(next) => toggleOne(row.id, next)}
                          />
                        }
                        title={row.domain}
                        description={row.group}
                        meta={
                          <ProportionBar
                            segments={[
                              {
                                id: "active",
                                value: row.traffic,
                                tone:
                                  row.policy === "block"
                                    ? "danger"
                                    : row.policy === "direct"
                                      ? "info"
                                      : "accent",
                              },
                              { id: "rest", value: 100 - row.traffic, tone: "muted" },
                            ]}
                          />
                        }
                        trailing={
                          <SegmentedControl
                            size="xs"
                            aria-label={`Политика для ${row.domain}`}
                            value={row.policy}
                            onValueChange={(next) => updatePolicy(row.id, next)}
                            options={[
                              { value: "proxy", label: "Proxy", tone: "accent" },
                              { value: "direct", label: "Direct", tone: "info" },
                              { value: "block", label: "Block", tone: "danger" },
                            ]}
                          />
                        }
                      />
                    );
                  })}
                </List>
              </ScrollArea>
            </Pane>
          }
          secondary={
            <Pane>
              <SectionHeader
                start={<Heading level={3}>Матрица контролов и формы</Heading>}
                end={
                  <Stack direction="row" gap={2} align="center">
                    <Button
                      size="xs"
                      variant="primary"
                      loading={saving}
                      leadingIcon={<ShieldCheckIcon size="sm" />}
                      onClick={() => {
                        setSaving(true);
                        window.setTimeout(() => setSaving(false), 900);
                      }}
                    >
                      {saving ? "Применение..." : "Применить"}
                    </Button>
                  </Stack>
                }
              />

              <ScrollArea style={{ flex: 1 }}>
                <HairlineGrid minColWidth="280px">
                  <HairlineGridItem>
                    <Stack gap={3}>
                      <Label tone="accent">Кнопки и варианты</Label>
                      <Stack direction="row" gap={2} wrap align="center">
                        <Button variant="primary">Primary</Button>
                        <Button variant="soft">Soft</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="danger">Block</Button>
                      </Stack>
                      <Stack direction="row" gap={2} wrap align="center">
                        <Button variant="bracket" prefix="Mode:" active>
                          TUN
                        </Button>
                        <Button variant="bracket" leadingIcon={<CopyIcon size="xs" />}>
                          Копировать конфиг
                        </Button>
                        <Button variant="soft" size="xs" disabled>
                          Disabled
                        </Button>
                        <IconButton variant="secondary" aria-label="Слои">
                          <LayersIcon size="sm" />
                        </IconButton>
                        <IconButton variant="soft" aria-label="Защита">
                          <LockIcon size="sm" />
                        </IconButton>
                      </Stack>
                    </Stack>
                  </HairlineGridItem>

                  <HairlineGridItem>
                    <Stack gap={3}>
                      <Label tone="accent">Переключатели и чекбоксы</Label>
                      <SegmentedControl
                        fullWidth
                        aria-label="Режим маршрутизации по умолчанию"
                        value={globalMode}
                        onValueChange={setGlobalMode}
                        options={[
                          { value: "proxy", label: "Proxy", tone: "accent" },
                          { value: "direct", label: "Direct", tone: "info" },
                          { value: "block", label: "Block", tone: "danger" },
                        ]}
                      />
                      <Switch
                        checked={killSwitch}
                        onCheckedChange={setKillSwitch}
                        tone="success"
                        label="Kill Switch (строгий прямоугольный трек)"
                        description="Блокировать весь внешний трафик при разрыве туннеля"
                      />
                      <Switch
                        checked={dnsOverHttps}
                        onCheckedChange={setDnsOverHttps}
                        label="DNS-over-HTTPS"
                      />
                      <Stack direction="row" gap={4} wrap align="center">
                        <Checkbox defaultChecked label="Box чекбокс" />
                        <Checkbox indeterminate label="Indeterminate" />
                        <Checkbox variant="bracket" defaultChecked label="Bracket [x]" />
                      </Stack>
                    </Stack>
                  </HairlineGridItem>

                  <HairlineGridItem>
                    <Stack gap={3}>
                      <Label tone="accent">Поля формы (Input, Select, Slider)</Label>
                      <Field
                        label="Адрес выходного узла"
                        htmlFor="ctrl-endpoint"
                        required
                        error={isEndpointInvalid ? "Укажите адрес в формате host:port" : undefined}
                        description="Поддерживает IPv4, IPv6 и доменные имена"
                      >
                        <Input
                          id="ctrl-endpoint"
                          mono
                          clearable
                          invalid={isEndpointInvalid}
                          value={endpoint}
                          onChange={(e) => setEndpoint(e.currentTarget.value)}
                          onClear={() => setEndpoint("")}
                          start={<NetworkIcon size="sm" />}
                          end={<Kbd>TCP</Kbd>}
                        />
                      </Field>

                      <Field label="Протокол туннеля" htmlFor="ctrl-proto">
                        <Select
                          id="ctrl-proto"
                          mono
                          value={protocol}
                          onChange={(e) => setProtocol(e.currentTarget.value)}
                        >
                          <option value="vless-reality">VLESS · REALITY (XTLS-Vision)</option>
                          <option value="wireguard">WireGuard · Kernel TUN</option>
                          <option value="hysteria2">Hysteria2 · QUIC Brutal</option>
                        </Select>
                      </Field>

                      <Field
                        label="MTU интерфейса"
                        htmlFor="ctrl-mtu"
                        meta={
                          <Text mono tabular size="xs" tone="accent">
                            {mtu} B
                          </Text>
                        }
                      >
                        <Slider
                          id="ctrl-mtu"
                          min={1280}
                          max={9000}
                          step={20}
                          value={mtu}
                          onValueChange={setMtu}
                        />
                      </Field>

                      <Field
                        label="Масштаб шрифта UI"
                        htmlFor="ctrl-fontsize"
                        meta={
                          <Text mono tabular size="xs" tone="secondary">
                            {fontSize}px
                          </Text>
                        }
                      >
                        <Slider
                          id="ctrl-fontsize"
                          min={12}
                          max={18}
                          step={1}
                          value={fontSize}
                          onValueChange={setFontSize}
                        />
                      </Field>
                    </Stack>
                  </HairlineGridItem>

                  <HairlineGridItem>
                    <Stack gap={3}>
                      <Label tone="accent">Textarea и встроенный SlashFilter</Label>
                      <Field label="Заметка к профилю" htmlFor="ctrl-notes">
                        <Textarea
                          id="ctrl-notes"
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.currentTarget.value)}
                        />
                      </Field>
                      <Field
                        label="Inline SlashFilter"
                        description="Нажмите Esc для очистки или снятия фокуса"
                      >
                        <SlashFilter
                          variant="inline"
                          placeholder="быстрый поиск по конфигу..."
                          filters={
                            <Button variant="bracket" size="xs" prefix="Scope:">
                              Local
                            </Button>
                          }
                        />
                      </Field>
                    </Stack>
                  </HairlineGridItem>
                </HairlineGrid>
              </ScrollArea>
            </Pane>
          }
        />
      </AppShell>
    </RootikProvider>
  );
};
ControlsAndChromeLab.storyName = "Controls Lab";
