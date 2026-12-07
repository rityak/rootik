import type { Story } from "@ladle/react";
import { useState } from "react";
import {
  AppShell,
  type AppShellChrome,
  Backdrop,
  BottomBar,
  Button,
  type ClarityMode,
  DotGrid,
  HairlineGrid,
  HairlineGridItem,
  NavGroup,
  NavItem,
  NavRail,
  Pane,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  SegmentedControl,
  SplitPane,
  Stack,
  StatusBar,
  Surface,
  TopBar,
  WindowControls,
} from "../index";

const NAV_ITEMS = [
  { id: "conn", label: "Соединение", icon: "◈" },
  { id: "groups", label: "Группы", icon: "◫" },
  { id: "routing", label: "Маршруты", icon: "⇄" },
  { id: "logs", label: "Логи", icon: ">_" },
] as const;

const NODES = [
  { id: "de", name: "DE-FRA-02", proto: "VLESS", ping: "24 ms" },
  { id: "nl", name: "NL-AMS-01", proto: "WG", ping: "31 ms" },
  { id: "pl", name: "PL-WAW-04", proto: "HY2", ping: "42 ms" },
  { id: "fi", name: "FI-HEL-01", proto: "VLESS", ping: "38 ms" },
  { id: "ch", name: "CH-ZRH-01", proto: "HY2", ping: "36 ms" },
  { id: "jp", name: "JP-TYO-03", proto: "HY2", ping: "184 ms" },
] as const;

export const LayoutModesLab: Story = () => {
  const [chrome, setChrome] = useState<AppShellChrome>("framed");
  const [windowFrame, setWindowFrame] = useState(true);
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [collapsed, setCollapsed] = useState(false);
  const [clarity, setClarity] = useState<ClarityMode>("rich");
  const [activeNav, setActiveNav] = useState<string>("conn");
  const [activeNode, setActiveNode] = useState<string>("de");

  return (
    <RootikProvider
      theme={chrome === "framed" ? "cobaltMonolith" : "obsidianAmber"}
      clarity={clarity}
      style={{
        height: "100vh",
        width: "100%",
        padding: viewport === "mobile" || windowFrame ? "var(--rk-space-4)" : 0,
        display: "flex",
        flexDirection: "column",
        gap: "var(--rk-space-3)",
        background: "var(--rk-bg-void)",
      }}
    >
      {/* External demo toolbar */}
      <Stack direction="row" gap={2} align="center" wrap>
        <SegmentedControl
          size="xs"
          aria-label="Режим оболочки"
          value={chrome}
          onValueChange={setChrome}
          options={[
            { value: "framed", label: 'chrome="framed" (VPN)' },
            { value: "flush", label: 'chrome="flush" (Web)' },
          ]}
        />
        <Button
          size="xs"
          variant={windowFrame ? "soft" : "secondary"}
          active={windowFrame}
          onClick={() => setWindowFrame((v) => !v)}
        >
          windowFrame: {windowFrame ? "ON" : "OFF"}
        </Button>
        <Button
          size="xs"
          variant={viewport === "mobile" ? "soft" : "secondary"}
          active={viewport === "mobile"}
          onClick={() => setViewport((v) => (v === "desktop" ? "mobile" : "desktop"))}
        >
          viewport: {viewport.toUpperCase()}
        </Button>
        <Button
          size="xs"
          variant={clarity === "minimal" ? "soft" : "secondary"}
          active={clarity === "minimal"}
          onClick={() => setClarity((c) => (c === "rich" ? "minimal" : "rich"))}
        >
          clarity: {clarity.toUpperCase()}
        </Button>
      </Stack>

      {/* Shell container */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          width: viewport === "mobile" ? "390px" : "100%",
          marginInline: viewport === "mobile" ? "auto" : undefined,
        }}
      >
        <AppShell
          chrome={chrome}
          windowFrame={windowFrame}
          backdrop={<Backdrop mode="baked" intensity="soft" />}
          topBar={
            <TopBar
              dragRegion
              start={
                <Stack direction="row" gap={2} align="center">
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => setCollapsed((c) => !c)}
                    title="Toggle NavRail"
                  >
                    ☰
                  </Button>
                  <span data-rk-mono="" style={{ fontWeight: 600 }}>
                    <span style={{ color: "var(--rk-primary)" }}>rootik</span>
                    <span style={{ color: "var(--rk-fg-muted)" }}>{" // "}</span>
                    <span>{chrome === "framed" ? "CLIENT" : "OPS PANEL"}</span>
                  </span>
                </Stack>
              }
              end={
                <Stack direction="row" gap={3} align="center">
                  <span
                    data-rk-mono=""
                    data-rk-tabular=""
                    style={{ color: "var(--rk-fg-secondary)", fontSize: "var(--rk-text-xs)" }}
                  >
                    DE-FRA-02 · 24ms
                  </span>
                  {windowFrame ? <WindowControls variant="minimal" /> : null}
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
              <NavGroup title="Разделы">
                {NAV_ITEMS.map((item) => (
                  <NavItem
                    key={item.id}
                    icon={<span data-rk-mono="">{item.icon}</span>}
                    label={item.label}
                    active={activeNav === item.id}
                    onClick={() => setActiveNav(item.id)}
                  />
                ))}
              </NavGroup>
            </NavRail>
          }
          bottomBar={
            <BottomBar mobileOnly>
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.id}
                  size="xs"
                  variant={activeNav === item.id ? "soft" : "ghost"}
                  active={activeNav === item.id}
                  onClick={() => setActiveNav(item.id)}
                >
                  {item.icon} {item.label}
                </Button>
              ))}
            </BottomBar>
          }
          statusBar={
            <StatusBar
              start={<span>TUN: utun4 │ UP 01:17:42 │ RX 1.48 GB</span>}
              end={<span>RESIZABLE SPLIT PANE · 1PX HAIRLINES</span>}
            />
          }
        >
          <SplitPane
            resizable
            defaultSize={270}
            minSize={200}
            maxSize={420}
            primary={
              <Pane>
                <SectionHeader
                  start={<span data-rk-mono="">TUNNEL STATUS</span>}
                  end={
                    <span data-rk-mono="" style={{ color: "var(--rk-success)" }}>
                      ONLINE
                    </span>
                  }
                />
                <Stack gap={3} style={{ padding: "var(--rk-space-4)" }}>
                  <Surface material="recessed" border radius="sm" padding="sm">
                    <Stack gap={1}>
                      <span data-rk-mono="" style={{ color: "var(--rk-success)", fontWeight: 600 }}>
                        ПОДКЛЮЧЁН
                      </span>
                      <span
                        data-rk-mono=""
                        style={{ color: "var(--rk-fg-secondary)", fontSize: "var(--rk-text-xs)" }}
                      >
                        Drag the 1px border on the right to resize
                      </span>
                    </Stack>
                  </Surface>
                  <Surface material="recessed" border radius="sm">
                    <DotGrid style={{ height: "7em", padding: "var(--rk-space-3)" }}>
                      <span
                        data-rk-mono=""
                        style={{ color: "var(--rk-fg-muted)", fontSize: "var(--rk-text-xs)" }}
                      >
                        LIVE TELEMETRY SLOT
                      </span>
                    </DotGrid>
                  </Surface>
                </Stack>
              </Pane>
            }
            secondary={
              <Pane>
                <SectionHeader
                  start={<strong>Выходные узлы ({NODES.length})</strong>}
                  end={
                    <span
                      data-rk-mono=""
                      style={{ color: "var(--rk-fg-muted)", fontSize: "var(--rk-text-xs)" }}
                    >
                      TAB: {activeNav.toUpperCase()}
                    </span>
                  }
                />
                <ScrollArea style={{ flex: 1 }}>
                  <HairlineGrid minColWidth="190px">
                    {NODES.map((node) => (
                      <HairlineGridItem
                        key={node.id}
                        active={activeNode === node.id}
                        onClick={() => setActiveNode(node.id)}
                      >
                        <Stack gap={2}>
                          <Stack direction="row" justify="between" align="center">
                            <strong data-rk-mono="">{node.name}</strong>
                            <span
                              data-rk-mono=""
                              data-rk-tabular=""
                              style={{ color: "var(--rk-primary)", fontSize: "var(--rk-text-xs)" }}
                            >
                              {node.ping}
                            </span>
                          </Stack>
                          <span
                            data-rk-mono=""
                            style={{ color: "var(--rk-fg-muted)", fontSize: "var(--rk-text-xs)" }}
                          >
                            [{node.proto}] · 0px tile radius
                          </span>
                        </Stack>
                      </HairlineGridItem>
                    ))}
                  </HairlineGrid>
                </ScrollArea>
              </Pane>
            }
          />
        </AppShell>
      </div>
    </RootikProvider>
  );
};
LayoutModesLab.storyName = "Layout Modes Lab";
