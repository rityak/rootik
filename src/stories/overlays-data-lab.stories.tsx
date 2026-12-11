import type { Story } from "@ladle/react";
import { useMemo, useState } from "react";
import {
  ActivityIcon,
  CommandIcon,
  CopyIcon,
  MoonIcon,
  RefreshIcon,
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
  Backdrop,
  Badge,
  Button,
  Checkbox,
  type ClarityMode,
  CommandPalette,
  type CommandPaletteItem,
  Field,
  Heading,
  IconButton,
  Input,
  Kbd,
  Label,
  List,
  ListRow,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  Modal,
  Pane,
  Popover,
  ProportionBar,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  SegmentedControl,
  Sparkline,
  Stack,
  StatusBar,
  StatusDot,
  Switch,
  Tab,
  TabList,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  type TableSortDirection,
  TabPanel,
  Tabs,
  Text,
  type ThemeMode,
  ToastProvider,
  Tooltip,
  TopBar,
  useToast,
  WindowControls,
} from "../index";

interface NodeEntry {
  readonly id: string;
  readonly name: string;
  readonly country: string;
  readonly proto: string;
  readonly rtt: number;
  readonly load: number;
  readonly history: readonly number[];
  readonly status: "online" | "degraded";
}

const NODES: readonly NodeEntry[] = [
  {
    id: "de",
    name: "DE-FRA-02",
    country: "Франкфурт",
    proto: "VLESS · REALITY",
    rtt: 24,
    load: 38,
    history: [26, 25, 24, 27, 25, 23, 24, 24],
    status: "online",
  },
  {
    id: "nl",
    name: "NL-AMS-01",
    country: "Амстердам",
    proto: "WireGuard",
    rtt: 31,
    load: 62,
    history: [30, 32, 31, 34, 33, 30, 31, 31],
    status: "online",
  },
  {
    id: "ch",
    name: "CH-ZRH-01",
    country: "Цюрих",
    proto: "Hysteria2",
    rtt: 36,
    load: 21,
    history: [38, 37, 36, 35, 36, 37, 36, 36],
    status: "online",
  },
  {
    id: "jp",
    name: "JP-TYO-03",
    country: "Токио",
    proto: "Hysteria2",
    rtt: 184,
    load: 79,
    history: [172, 180, 194, 188, 179, 185, 182, 184],
    status: "degraded",
  },
];

function OverlaysWorkspace({
  mode,
  setMode,
  clarity,
  setClarity,
}: {
  readonly mode: ThemeMode;
  readonly setMode: (next: ThemeMode) => void;
  readonly clarity: ClarityMode;
  readonly setClarity: (next: ClarityMode) => void;
}) {
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("table");
  const [routeFilter, setRouteFilter] = useState("All");
  const [selectedNode, setSelectedNode] = useState("de");
  const [sortDir, setSortDir] = useState<TableSortDirection>("asc");
  const [checkedIds, setCheckedIds] = useState<readonly string[]>(["de", "nl"]);
  const [quickDns, setQuickDns] = useState(true);
  const [newNodeName, setNewNodeName] = useState("FI-HEL-01");

  const sortedNodes = useMemo(() => {
    if (sortDir === "none") {
      return NODES;
    }
    return [...NODES].sort((a, b) => (sortDir === "asc" ? a.rtt - b.rtt : b.rtt - a.rtt));
  }, [sortDir]);

  const commands = useMemo<readonly CommandPaletteItem[]>(
    () => [
      {
        id: "switch-de",
        group: "Выходные узлы",
        label: "Переключиться на DE-FRA-02",
        description: "Франкфурт · VLESS REALITY · 24 ms",
        icon: <ServerIcon size="sm" />,
        shortcut: <Kbd>1</Kbd>,
        onSelect: () => {
          setSelectedNode("de");
          toast({
            title: "Узел переключён",
            description: "Активный выход: DE-FRA-02 (24 ms)",
            tone: "success",
          });
        },
      },
      {
        id: "switch-ch",
        group: "Выходные узлы",
        label: "Переключиться на CH-ZRH-01",
        description: "Цюрих · Hysteria2 · 36 ms",
        icon: <ServerIcon size="sm" />,
        shortcut: <Kbd>2</Kbd>,
        onSelect: () => {
          setSelectedNode("ch");
          toast({ title: "Узел переключён", description: "Активный выход: CH-ZRH-01 (36 ms)", tone: "info" });
        },
      },
      {
        id: "open-modal",
        group: "Действия",
        label: "Добавить выходной узел...",
        description: "Открыть диалог конфигурации узла",
        icon: <RouteIcon size="sm" />,
        shortcut: <Kbd>N</Kbd>,
        onSelect: () => setModalOpen(true),
      },
      {
        id: "toggle-clarity",
        group: "Интерфейс",
        label: clarity === "rich" ? "Включить Minimal A11y" : "Вернуть Rich режим",
        description: "Высококонтрастные сплошные поверхности без анимаций",
        icon: <ShieldCheckIcon size="sm" />,
        onSelect: () => setClarity(clarity === "rich" ? "minimal" : "rich"),
      },
      {
        id: "flush-dns",
        group: "Система",
        label: "Сбросить DNS-кэш и разорвать сокеты",
        description: "Принудительно переподключить активные сессии",
        icon: <TerminalIcon size="sm" />,
        tone: "danger",
        onSelect: () =>
          toast({
            title: "DNS-кэш очищен",
            description: "14 активных сокетов перезапущены через utun4",
            tone: "warning",
            action: {
              label: "Логи",
              onClick: () => setActiveTab("accordion"),
            },
          }),
      },
    ],
    [clarity, setClarity, toast],
  );

  const cycleSort = () => {
    setSortDir((d) => (d === "asc" ? "desc" : d === "desc" ? "none" : "asc"));
  };

  return (
    <>
      <AppShell
        chrome="framed"
        windowFrame
        backdrop={<Backdrop mode="baked" intensity="soft" />}
        topBar={
          <TopBar
            dragRegion
            start={
              <Text mono weight="semibold">
                <Text tone="accent" mono weight="semibold">
                  ROOTIK
                </Text>
                {" // OVERLAYS & DATA STRUCTURES"}
              </Text>
            }
            end={
              <Stack direction="row" gap={2} align="center">
                <Tooltip content="Палитра команд" shortcut={<Kbd>⌘K</Kbd>} side="bottom">
                  <Button
                    size="xs"
                    variant="secondary"
                    leadingIcon={<CommandIcon size="xs" />}
                    trailingIcon={<Kbd>⌘K</Kbd>}
                    onClick={() => setCmdOpen(true)}
                  >
                    Команды
                  </Button>
                </Tooltip>
                <Button
                  size="xs"
                  variant={clarity === "minimal" ? "soft" : "ghost"}
                  active={clarity === "minimal"}
                  onClick={() => setClarity(clarity === "rich" ? "minimal" : "rich")}
                >
                  {clarity === "minimal" ? "Minimal A11y" : "Rich"}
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
        statusBar={
          <StatusBar
            start={
              <Stack direction="row" gap={2} align="center">
                <StatusDot tone="success" pulse />
                <span>ACTIVE NODE: {selectedNode.toUpperCase()} · PORTAL: ROOTIK PROVIDER</span>
              </Stack>
            }
            end={<span>NATIVE &lt;DIALOG&gt; + ZERO-DEP FLOATING</span>}
          />
        }
      >
        <Pane>
          <SectionHeader
            start={<Heading level={3}>Оверлеи: Modal, ⌘K, Menu, Popover, Tooltip, Toast</Heading>}
            end={
              <Stack direction="row" gap={2} align="center" wrap>
                <Button size="xs" variant="primary" onClick={() => setModalOpen(true)}>
                  Открыть Modal
                </Button>
                <Button size="xs" variant="soft" onClick={() => setCmdOpen(true)}>
                  Палитра ⌘K
                </Button>

                <Menu
                  trigger={(props) => (
                    <Button {...props} variant="bracket" prefix="Route:" active={routeFilter !== "All"}>
                      {routeFilter}
                    </Button>
                  )}
                >
                  <MenuLabel>Политика маршрута</MenuLabel>
                  {(["All", "Proxy", "Direct", "Block"] as const).map((opt) => (
                    <MenuItem
                      key={opt}
                      selected={routeFilter === opt}
                      onSelect={() => {
                        setRouteFilter(opt);
                        toast({ title: `Фильтр: ${opt}`, tone: "info", duration: 2400 });
                      }}
                    >
                      {opt}
                    </MenuItem>
                  ))}
                  <MenuSeparator />
                  <MenuItem
                    tone="danger"
                    shortcut={<Kbd>⌫</Kbd>}
                    onSelect={() => {
                      setRouteFilter("All");
                      toast({ title: "Фильтры сброшены", tone: "warning", duration: 2400 });
                    }}
                  >
                    Сбросить фильтр
                  </MenuItem>
                </Menu>

                <Popover
                  align="end"
                  trigger={(props) => (
                    <Button {...props} size="xs" variant="secondary" leadingIcon={<SettingsIcon size="xs" />}>
                      Popover
                    </Button>
                  )}
                >
                  {({ close }) => (
                    <Stack gap={3} style={{ width: "240px" }}>
                      <Label tone="accent">Быстрые настройки</Label>
                      <Switch
                        checked={quickDns}
                        onCheckedChange={setQuickDns}
                        tone="success"
                        label="Strict DNS-over-HTTPS"
                      />
                      <Stack direction="row" justify="end" gap={2}>
                        <Button size="xs" variant="ghost" onClick={close}>
                          Закрыть
                        </Button>
                        <Button
                          size="xs"
                          variant="primary"
                          onClick={() => {
                            toast({ title: "Настройки DNS применены", tone: "success" });
                            close();
                          }}
                        >
                          Готово
                        </Button>
                      </Stack>
                    </Stack>
                  )}
                </Popover>

                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() =>
                    toast({
                      title: "Туннель пересобран",
                      description: "DE-FRA-02 · рукопожатие за 24 ms",
                      tone: "success",
                      action: { label: "Отменить", onClick: () => undefined },
                    })
                  }
                >
                  + Toast
                </Button>
              </Stack>
            }
          />

          <Tabs value={activeTab} onValueChange={setActiveTab} style={{ flex: 1, minHeight: 0 }}>
            <TabList>
              <Tab
                value="table"
                icon={<ServerIcon size="xs" />}
                badge={<Badge size="xs">{NODES.length}</Badge>}
              >
                Таблица узлов (Table)
              </Tab>
              <Tab value="accordion" icon={<ActivityIcon size="xs" />} badge={<Badge size="xs">2</Badge>}>
                Аккордеон сокетов (Accordion)
              </Tab>
              <Tab value="bracket-tabs" icon={<CopyIcon size="xs" />}>
                Bracket-вкладки
              </Tab>
            </TabList>

            <ScrollArea style={{ flex: 1 }}>
              <TabPanel value="table">
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableHeaderCell style={{ width: "36px" }}>#</TableHeaderCell>
                      <TableHeaderCell>Узел</TableHeaderCell>
                      <TableHeaderCell>Протокол</TableHeaderCell>
                      <TableHeaderCell sortable sortDirection={sortDir} onSort={cycleSort} numeric>
                        Задержка
                      </TableHeaderCell>
                      <TableHeaderCell>Тренд RTT</TableHeaderCell>
                      <TableHeaderCell>Нагрузка</TableHeaderCell>
                      <TableHeaderCell align="end">Статус</TableHeaderCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sortedNodes.map((node) => {
                      const checked = checkedIds.includes(node.id);
                      return (
                        <TableRow
                          key={node.id}
                          interactive
                          active={selectedNode === node.id}
                          onClick={() => setSelectedNode(node.id)}
                        >
                          <TableCell
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <Checkbox
                              variant="bracket"
                              checked={checked}
                              aria-label={`Выбрать ${node.name}`}
                              onCheckedChange={(next) =>
                                setCheckedIds((prev) =>
                                  next ? [...prev, node.id] : prev.filter((item) => item !== node.id),
                                )
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <Stack gap={1}>
                              <Text mono weight="semibold">
                                {node.name}
                              </Text>
                              <Text size="xs" tone="muted">
                                {node.country}
                              </Text>
                            </Stack>
                          </TableCell>
                          <TableCell mono>{node.proto}</TableCell>
                          <TableCell numeric>{`${node.rtt}\u00A0ms`}</TableCell>
                          <TableCell>
                            <Sparkline
                              data={node.history}
                              tone={node.status === "online" ? "accent" : "warning"}
                              width={80}
                              height={22}
                            />
                          </TableCell>
                          <TableCell>
                            <ProportionBar
                              segments={[
                                {
                                  id: "used",
                                  value: node.load,
                                  tone: node.load > 70 ? "warning" : "success",
                                },
                                { id: "free", value: 100 - node.load, tone: "muted" },
                              ]}
                            />
                          </TableCell>
                          <TableCell align="end">
                            <Badge variant="bracket" tone={node.status === "online" ? "success" : "warning"}>
                              {node.status === "online" ? "ONLINE" : "HIGH RTT"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TabPanel>

              <TabPanel value="accordion">
                <Accordion variant="row" defaultValue={["chrome"]}>
                  <AccordionItem
                    value="chrome"
                    title="Google Chrome"
                    description="/usr/bin/google-chrome · PID 4812 · 2 активных сокета"
                    leading={<StatusDot tone="success" pulse />}
                    meta={
                      <Stack direction="row" gap={3} align="center">
                        <Sparkline data={[4, 7, 6, 12, 15, 11, 14]} tone="accent" width={72} height={20} />
                        <ProportionBar
                          segments={[
                            { id: "p", value: 70, tone: "accent" },
                            { id: "d", value: 30, tone: "info" },
                          ]}
                        />
                      </Stack>
                    }
                    trailing={
                      <SegmentedControl
                        size="xs"
                        aria-label="Маршрут для Chrome"
                        defaultValue="proxy"
                        options={[
                          { value: "proxy", label: "Proxy", tone: "accent" },
                          { value: "direct", label: "Direct", tone: "info" },
                          { value: "block", label: "Block", tone: "danger" },
                        ]}
                      />
                    }
                  >
                    <List>
                      <ListRow
                        variant="subrow"
                        title="api.anthropic.com:443"
                        description="TLS 1.3 · DE-FRA-02"
                        trailing={
                          <Badge variant="bracket" tone="accent">
                            RULE:AI
                          </Badge>
                        }
                      />
                      <ListRow
                        variant="subrow"
                        title="github.com:443"
                        description="TLS 1.3 · DIRECT"
                        trailing={
                          <Badge variant="bracket" tone="info">
                            DIRECT
                          </Badge>
                        }
                      />
                    </List>
                  </AccordionItem>

                  <AccordionItem
                    value="cargo"
                    title="cargo / rustup"
                    description="crates.io · PID 9104 · 1 активный сокет"
                    leading={<StatusDot tone="info" />}
                    meta={<Sparkline data={[2, 3, 9, 14, 18, 12, 8]} tone="info" width={72} height={20} />}
                    trailing={
                      <Badge variant="bracket" tone="info">
                        DIRECT
                      </Badge>
                    }
                  >
                    <List>
                      <ListRow
                        variant="subrow"
                        title="static.crates.io:443"
                        description="HTTP/2 · 18.4 MB/s"
                        trailing={
                          <Badge variant="bracket" tone="success">
                            200 OK
                          </Badge>
                        }
                      />
                    </List>
                  </AccordionItem>
                </Accordion>
              </TabPanel>

              <TabPanel value="bracket-tabs" style={{ padding: "var(--rk-space-4)" }}>
                <Stack gap={4}>
                  <Label tone="accent">Терминальный вариант вкладок (variant=&quot;bracket&quot;)</Label>
                  <Tabs variant="bracket" defaultValue="raw">
                    <TabList>
                      <Tab value="raw">RAW CONFIG</Tab>
                      <Tab value="diff">DIFF</Tab>
                      <Tab value="logs">AUDIT LOG</Tab>
                    </TabList>
                    <TabPanel value="raw" style={{ paddingBlockStart: "var(--rk-space-3)" }}>
                      <Text mono size="sm" tone="secondary">
                        interface = &quot;utun4&quot; · mtu = 1420 · outbound = &quot;
                        {selectedNode.toUpperCase()}&quot;
                      </Text>
                    </TabPanel>
                    <TabPanel value="diff" style={{ paddingBlockStart: "var(--rk-space-3)" }}>
                      <Text mono size="sm" tone="success">
                        + route.default = &quot;DE-FRA-02&quot;
                      </Text>
                    </TabPanel>
                    <TabPanel value="logs" style={{ paddingBlockStart: "var(--rk-space-3)" }}>
                      <Text mono size="sm" tone="muted">
                        [00:42:18] handshake complete · 0 packet drops
                      </Text>
                    </TabPanel>
                  </Tabs>
                </Stack>
              </TabPanel>
            </ScrollArea>
          </Tabs>
        </Pane>
      </AppShell>

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        size="sm"
        title="Добавить выходной узел"
        description="Нативный top-layer <dialog> внутри портала RootikProvider: автоматически наследует OKLCH-тему и режим Minimal A11y."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Отмена
            </Button>
            <Button
              variant="primary"
              leadingIcon={<RefreshIcon size="xs" />}
              onClick={() => {
                setModalOpen(false);
                toast({
                  title: `Узел ${newNodeName} добавлен`,
                  description: "Проверка рукопожатия запущена в фоне",
                  tone: "success",
                });
              }}
            >
              Сохранить узел
            </Button>
          </>
        }
      >
        <Stack gap={3}>
          <Field label="Идентификатор узла" htmlFor="modal-node-id" required>
            <Input
              id="modal-node-id"
              mono
              value={newNodeName}
              onChange={(e) => setNewNodeName(e.currentTarget.value)}
            />
          </Field>
          <Switch defaultChecked tone="success" label="Автоматически проверять RTT каждые 30 сек" />
        </Stack>
      </Modal>

      <CommandPalette
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        hotkey="mod+k"
        placeholder="Поиск команды или узла..."
        emptyText="Ничего не найдено"
        items={commands}
      />
    </>
  );
}

export const OverlaysAndDataLab: Story = () => {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [clarity, setClarity] = useState<ClarityMode>("rich");

  return (
    <RootikProvider mode={mode} clarity={clarity} style={{ height: "100vh", width: "100%" }}>
      <ToastProvider position="bottom-right">
        <OverlaysWorkspace mode={mode} setMode={setMode} clarity={clarity} setClarity={setClarity} />
      </ToastProvider>
    </RootikProvider>
  );
};
OverlaysAndDataLab.storyName = "Overlays & Data Lab";
