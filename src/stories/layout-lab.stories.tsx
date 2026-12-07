import type { Story } from "@ladle/react";
import { type CSSProperties, useState } from "react";
import {
  AppShell,
  type AppShellChrome,
  Backdrop,
  BottomBar,
  type ClarityMode,
  DotGrid,
  HairlineGrid,
  HairlineGridItem,
  NavRail,
  Pane,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  SplitPane,
  Stack,
  StatusBar,
  Surface,
  TopBar,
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

const btnStyle = (active: boolean): CSSProperties => ({
  padding: "0.28em 0.65em",
  borderRadius: "var(--rk-radius-sm)",
  border: `1px solid ${active ? "var(--rk-primary-border)" : "var(--rk-hairline)"}`,
  background: active ? "var(--rk-primary-container)" : "transparent",
  color: active ? "var(--rk-on-primary-container)" : "var(--rk-fg-secondary)",
  cursor: "pointer",
  fontFamily: "var(--rk-font-mono)",
  fontSize: "var(--rk-text-xs)",
});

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
        <button type="button" style={btnStyle(chrome === "framed")} onClick={() => setChrome("framed")}>
          chrome=&quot;framed&quot; (VPN Client)
        </button>
        <button type="button" style={btnStyle(chrome === "flush")} onClick={() => setChrome("flush")}>
          chrome=&quot;flush&quot; (Web Panel)
        </button>
        <button type="button" style={btnStyle(windowFrame)} onClick={() => setWindowFrame((v) => !v)}>
          windowFrame: {windowFrame ? "ON" : "OFF"}
        </button>
        <button
          type="button"
          style={btnStyle(viewport === "mobile")}
          onClick={() => setViewport((v) => (v === "desktop" ? "mobile" : "desktop"))}
        >
          viewport: {viewport.toUpperCase()}
        </button>
        <button
          type="button"
          style={btnStyle(clarity === "minimal")}
          onClick={() => setClarity((c) => (c === "rich" ? "minimal" : "rich"))}
        >
          clarity: {clarity.toUpperCase()}
        </button>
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
                  <button
                    type="button"
                    onClick={() => setCollapsed((c) => !c)}
                    style={btnStyle(false)}
                    title="Toggle NavRail"
                  >
                    ☰
                  </button>
                  <span data-rk-mono="" style={{ fontWeight: 600 }}>
                    <span style={{ color: "var(--rk-primary)" }}>rootik</span>
                    <span style={{ color: "var(--rk-fg-muted)" }}>{" // "}</span>
                    <span>{chrome === "framed" ? "CLIENT" : "OPS PANEL"}</span>
                  </span>
                </Stack>
              }
              end={
                <span
                  data-rk-mono=""
                  data-rk-tabular=""
                  style={{ color: "var(--rk-fg-secondary)", fontSize: "var(--rk-text-xs)" }}
                >
                  DE-FRA-02 · 24ms
                </span>
              }
            />
          }
          navRail={
            <NavRail
              collapsed={collapsed}
              header={
                !collapsed ? (
                  <div
                    data-rk-mono=""
                    style={{
                      padding: "var(--rk-space-2) var(--rk-space-3)",
                      fontSize: "var(--rk-text-xs)",
                      color: "var(--rk-fg-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Разделы
                  </div>
                ) : null
              }
              footer={
                <button
                  type="button"
                  onClick={() => setCollapsed((c) => !c)}
                  style={{ ...btnStyle(false), width: "100%" }}
                >
                  {collapsed ? "⇥" : "[⇤ Свернуть]"}
                </button>
              }
            >
              <Stack gap={1}>
                {NAV_ITEMS.map((item) => {
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveNav(item.id)}
                      style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: collapsed ? "center" : "flex-start",
                        gap: "var(--rk-space-2)",
                        width: "100%",
                        padding: "var(--rk-space-2) var(--rk-space-3)",
                        border: "none",
                        borderRadius: "var(--rk-radius-sm)",
                        background: active ? "var(--rk-primary-container)" : "transparent",
                        color: active ? "var(--rk-on-primary-container)" : "var(--rk-fg-secondary)",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      {active ? (
                        <span
                          aria-hidden="true"
                          style={{
                            position: "absolute",
                            insetInlineStart: 0,
                            top: "50%",
                            transform: "translateY(-50%)",
                            width: "2.5px",
                            height: "56%",
                            borderRadius: "999px",
                            backgroundColor: "var(--rk-primary)",
                            pointerEvents: "none",
                          }}
                        />
                      ) : null}
                      <span data-rk-mono="">{item.icon}</span>
                      {!collapsed ? <span>{item.label}</span> : null}
                    </button>
                  );
                })}
              </Stack>
            </NavRail>
          }
          bottomBar={
            <BottomBar mobileOnly>
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  style={btnStyle(activeNav === item.id)}
                >
                  {item.icon} {item.label}
                </button>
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
