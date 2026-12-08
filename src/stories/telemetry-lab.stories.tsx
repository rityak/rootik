import type { Story } from "@ladle/react";
import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "../icons";
import {
  AppShell,
  AreaChart,
  Backdrop,
  Badge,
  Button,
  type ClarityMode,
  HairlineGrid,
  HairlineGridItem,
  Heading,
  IconButton,
  Label,
  Pane,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  Sparkline,
  Stack,
  StatusBar,
  StatusDot,
  Text,
  type ThemeMode,
  TopBar,
  WindowControls,
} from "../index";

const INITIAL_PROXY = [12.4, 15.1, 14.2, 18.8, 22.4, 19.6, 24.8, 28.1, 23.5, 26.2, 21.9, 25.4, 29.1, 24.3];
const INITIAL_DIRECT = [4.1, 5.2, 4.8, 6.5, 7.1, 6.2, 8.9, 9.4, 7.8, 8.1, 6.9, 7.5, 8.2, 7.4];
const INITIAL_LABELS = [
  "-13m",
  "-12m",
  "-11m",
  "-10m",
  "-9m",
  "-8m",
  "-7m",
  "-6m",
  "-5m",
  "-4m",
  "-3m",
  "-2m",
  "-1m",
  "now",
];

export const TelemetryLab: Story = () => {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [clarity, setClarity] = useState<ClarityMode>("rich");
  const [live, setLive] = useState(false);
  const [proxyData, setProxyData] = useState<readonly number[]>(INITIAL_PROXY);
  const [directData, setDirectData] = useState<readonly number[]>(INITIAL_DIRECT);

  useEffect(() => {
    if (!live) {
      return;
    }
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      setProxyData((prev) => {
        const last = prev[prev.length - 1] ?? 20;
        const delta = Math.sin(step * 1.1) * 4.2 + Math.cos(step * 0.7) * 2.1;
        const next = Math.max(6, Math.min(42, Number((last + delta).toFixed(1))));
        return [...prev.slice(1), next];
      });
      setDirectData((prev) => {
        const last = prev[prev.length - 1] ?? 7;
        const delta = Math.cos(step * 0.9) * 1.8;
        const next = Math.max(2, Math.min(18, Number((last + delta).toFixed(1))));
        return [...prev.slice(1), next];
      });
    }, 900);
    return () => {
      window.clearInterval(timer);
    };
  }, [live]);

  return (
    <RootikProvider mode={mode} clarity={clarity} style={{ height: "100vh", width: "100%" }}>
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
                {" // SVG TELEMETRY LAB"}
              </Text>
            }
            end={
              <Stack direction="row" gap={2} align="center">
                <Button
                  size="xs"
                  variant={live ? "soft" : "secondary"}
                  tone={live ? "success" : "default"}
                  active={live}
                  onClick={() => setLive((v) => !v)}
                >
                  {live ? "LIVE: ON" : "LIVE: PAUSED"}
                </Button>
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
                  aria-label={mode === "dark" ? "Светлая тема" : "Тёмная тема"}
                  onClick={() => setMode((m) => (m === "dark" ? "light" : "dark"))}
                >
                  {mode === "dark" ? <SunIcon size="sm" /> : <MoonIcon size="sm" />}
                </IconButton>
                <WindowControls variant="minimal" />
              </Stack>
            }
          />
        }
        statusBar={
          <StatusBar
            start={
              <Stack direction="row" gap={2} align="center">
                <StatusDot tone={live ? "success" : "info"} pulse={live} />
                <span>CUBIC BEZIER PATHS · INTERACTIVE CROSSHAIR · ZERO CHART DEPS</span>
              </Stack>
            }
            end={<span>MINIMAL MODE: DASHED SECONDARY SERIES</span>}
          />
        }
      >
        <Pane>
          <SectionHeader
            start={<Heading level={3}>Двухпоточный трафик (Tunnel / Proxy vs Direct / Bypass)</Heading>}
            end={
              <Badge variant="bracket" tone="accent">
                HOVER OR ←/→
              </Badge>
            }
          />

          <ScrollArea style={{ flex: 1 }}>
            <div
              style={{
                padding: "var(--rk-space-4)",
                borderBottom: "var(--rk-hairline-width) solid var(--rk-hairline)",
              }}
            >
              <AreaChart
                label="Агрегированный сетевой трафик за 14 минут"
                height={200}
                unit="MB/s"
                labels={INITIAL_LABELS}
                series={[
                  { id: "proxy", label: "Tunnel / Proxy", data: proxyData, tone: "accent" },
                  { id: "direct", label: "Direct / Bypass", data: directData, tone: "info" },
                ]}
              />
            </div>

            <HairlineGrid minColWidth="280px">
              {(
                [
                  {
                    title: "TUNNEL RX",
                    value: `${proxyData[proxyData.length - 1] ?? 0} MB/s`,
                    tone: "accent" as const,
                    data: proxyData,
                  },
                  {
                    title: "DIRECT BYPASS",
                    value: `${directData[directData.length - 1] ?? 0} MB/s`,
                    tone: "info" as const,
                    data: directData,
                  },
                  {
                    title: "HANDSHAKE RTT",
                    value: "24.3 ms",
                    tone: "success" as const,
                    data: [27, 26, 25, 24, 25, 24, 23, 24, 24.3],
                  },
                  {
                    title: "PACKET LOSS",
                    value: "0.02 %",
                    tone: "warning" as const,
                    data: [0.01, 0.04, 0.02, 0.06, 0.03, 0.01, 0.02],
                  },
                  {
                    title: "BLOCKED TRACKERS",
                    value: "148 / min",
                    tone: "danger" as const,
                    data: [92, 118, 134, 121, 160, 142, 148],
                  },
                  {
                    title: "STEALTH OBFUSCATION",
                    value: "99.8 %",
                    tone: "tertiary" as const,
                    data: [99.1, 99.4, 99.6, 99.5, 99.7, 99.8],
                  },
                ] as const
              ).map((metric) => (
                <HairlineGridItem key={metric.title}>
                  <Stack gap={2}>
                    <Label>{metric.title}</Label>
                    <Stack direction="row" justify="between" align="center" gap={2}>
                      <Text mono tabular size="lg" weight="semibold">
                        {metric.value}
                      </Text>
                      <Sparkline data={metric.data} tone={metric.tone} width={96} height={26} />
                    </Stack>
                  </Stack>
                </HairlineGridItem>
              ))}
            </HairlineGrid>
          </ScrollArea>
        </Pane>
      </AppShell>
    </RootikProvider>
  );
};
TelemetryLab.storyName = "Telemetry Lab";
