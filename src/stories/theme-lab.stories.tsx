import type { Story } from "@ladle/react";
import { type ChangeEvent, type CSSProperties, useEffect, useRef, useState } from "react";
import {
  AppShell,
  Backdrop,
  type BackdropIntensity,
  type BackdropMode,
  type ClarityMode,
  type DensityMode,
  extractThemeFromImage,
  HairlineGrid,
  HairlineGridItem,
  type RootikPresetName,
  RootikProvider,
  type RootikTheme,
  ScrollArea,
  SectionHeader,
  Stack,
  StatusBar,
  type ThemeMode,
  TopBar,
  useRootikTheme,
} from "../index";

const SAMPLE_WALLPAPERS: readonly { id: string; label: string; src: string }[] = [
  {
    id: "aurora",
    label: "Aurora Teal",
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='400'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230b192c'/%3E%3Cstop offset='45%25' stop-color='%2310b981'/%3E%3Cstop offset='80%25' stop-color='%2338bdf8'/%3E%3Cstop offset='100%25' stop-color='%236366f1'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='400' fill='url(%23g)'/%3E%3C/svg%3E",
  },
  {
    id: "sunset",
    label: "Kyoto Ember",
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='400'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231c0d19'/%3E%3Cstop offset='45%25' stop-color='%23f97316'/%3E%3Cstop offset='78%25' stop-color='%23ec4899'/%3E%3Cstop offset='100%25' stop-color='%238b5cf6'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='400' fill='url(%23g)'/%3E%3C/svg%3E",
  },
  {
    id: "cyber",
    label: "Synth Violet",
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='400'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='1' x2='1' y2='0'%3E%3Cstop offset='0%25' stop-color='%23090a1a'/%3E%3Cstop offset='50%25' stop-color='%23a855f7'/%3E%3Cstop offset='100%25' stop-color='%2322d3ee'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='400' fill='url(%23g)'/%3E%3C/svg%3E",
  },
];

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

function TokenSwatches() {
  const { theme } = useRootikTheme();
  const roles: readonly { label: string; value: string; fg?: string }[] = [
    { label: "bg-void", value: theme.tokens.bgVoid },
    { label: "bg-shell", value: theme.tokens.bgShell },
    { label: "bg-workspace", value: theme.tokens.bgWorkspace },
    { label: "bg-raised", value: theme.tokens.bgSurfaceRaised },
    { label: "bg-recessed", value: theme.tokens.bgRecessed },
    { label: "bg-elevated", value: theme.tokens.bgElevated },
    { label: "primary", value: theme.tokens.primary, fg: theme.tokens.onPrimary },
    { label: "secondary", value: theme.tokens.secondary, fg: theme.tokens.onSecondary },
    { label: "tertiary", value: theme.tokens.tertiary, fg: theme.tokens.onTertiary },
    { label: "success", value: theme.tokens.success },
    { label: "warning", value: theme.tokens.warning },
    { label: "danger", value: theme.tokens.danger },
  ];

  return (
    <HairlineGrid minColWidth="190px">
      {roles.map((role) => (
        <HairlineGridItem key={role.label}>
          <Stack gap={2}>
            <div
              style={{
                height: "2.2em",
                borderRadius: "var(--rk-radius-sm)",
                background: role.value,
                border: "1px solid var(--rk-hairline)",
                display: "flex",
                alignItems: "center",
                paddingInline: "0.5em",
                color: role.fg ?? "var(--rk-fg-primary)",
                fontFamily: "var(--rk-font-mono)",
                fontSize: "var(--rk-text-xs)",
              }}
            >
              {role.fg ? "Aa" : ""}
            </div>
            <span data-rk-mono="" style={{ fontSize: "var(--rk-text-xs)", fontWeight: 600 }}>
              {role.label}
            </span>
            <span
              data-rk-mono=""
              style={{
                fontSize: "var(--rk-text-xs)",
                color: "var(--rk-fg-muted)",
                overflowWrap: "anywhere",
              }}
            >
              {role.value}
            </span>
          </Stack>
        </HairlineGridItem>
      ))}
    </HairlineGrid>
  );
}

export const ThemeAndWallpaperLab: Story = () => {
  const [preset, setPreset] = useState<RootikPresetName>("oneDarkNight");
  const [customTheme, setCustomTheme] = useState<RootikTheme | null>(null);
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [pureBlack, setPureBlack] = useState(false);
  const [clarity, setClarity] = useState<ClarityMode>("rich");
  const [density, setDensity] = useState<DensityMode>("default");
  const [fontSize, setFontSize] = useState(13);
  const [backdropMode, setBackdropMode] = useState<BackdropMode>("baked");
  const [intensity, setIntensity] = useState<BackdropIntensity>("soft");
  const [wallpaperSrc, setWallpaperSrc] = useState<string | undefined>(undefined);
  const [statusNote, setStatusNote] = useState("Preset: oneDarkNight");
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const applyWallpaper = async (src: string, label: string) => {
    setWallpaperSrc(src);
    setBackdropMode("image");
    try {
      const extracted = await extractThemeFromImage(src, {
        name: label,
        mode,
        pureBlack,
      });
      setCustomTheme(extracted);
      setStatusNote(`Extracted OKLCH theme from "${label}"`);
    } catch (error) {
      setStatusNote(error instanceof Error ? error.message : "Extraction failed");
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    void applyWallpaper(url, file.name);
  };

  return (
    <RootikProvider
      theme={customTheme ?? preset}
      mode={mode}
      pureBlack={pureBlack}
      clarity={clarity}
      density={density}
      fontSize={fontSize}
      style={{ height: "100vh", width: "100%" }}
    >
      <AppShell
        chrome="framed"
        backdrop={<Backdrop mode={backdropMode} intensity={intensity} imageSrc={wallpaperSrc} />}
        topBar={
          <TopBar
            start={
              <span data-rk-mono="" style={{ fontWeight: 600 }}>
                <span style={{ color: "var(--rk-primary)" }}>ROOTIK</span>
                {" // THEME & WALLPAPER LAB"}
              </span>
            }
            end={
              <Stack direction="row" gap={2} align="center">
                <button
                  type="button"
                  style={pillStyle(clarity === "minimal")}
                  onClick={() => setClarity((c) => (c === "rich" ? "minimal" : "rich"))}
                >
                  {clarity === "minimal" ? "CLARITY: MINIMAL (A11Y)" : "CLARITY: RICH"}
                </button>
                <button
                  type="button"
                  style={pillStyle(mode === "light")}
                  onClick={() => setMode((m) => (m === "dark" ? "light" : "dark"))}
                >
                  MODE: {mode.toUpperCase()}
                </button>
              </Stack>
            }
          />
        }
        statusBar={
          <StatusBar
            start={<span>{statusNote}</span>}
            end={
              <span>
                FONT: {fontSize}px · DENSITY: {density.toUpperCase()} · MIST: {backdropMode.toUpperCase()}
              </span>
            }
          />
        }
      >
        <SectionHeader
          start={<strong>Live OKLCH Controls &amp; Wallpaper Extraction</strong>}
          end={
            <label style={pillStyle(false)}>
              Upload Wallpaper…
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
            </label>
          }
        />

        <ScrollArea style={{ flex: 1 }}>
          <HairlineGrid minColWidth="240px">
            <HairlineGridItem>
              <Stack gap={2}>
                <span data-rk-mono="" style={{ fontSize: "var(--rk-text-xs)", color: "var(--rk-fg-muted)" }}>
                  PRESETS
                </span>
                <Stack direction="row" gap={2} wrap>
                  {(["oneDarkNight", "cobaltMonolith", "obsidianAmber"] as const).map((name) => (
                    <button
                      key={name}
                      type="button"
                      style={pillStyle(!customTheme && preset === name)}
                      onClick={() => {
                        setCustomTheme(null);
                        setPreset(name);
                        if (backdropMode === "image") {
                          setBackdropMode("baked");
                        }
                        setStatusNote(`Preset: ${name}`);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                  <button type="button" style={pillStyle(pureBlack)} onClick={() => setPureBlack((v) => !v)}>
                    OLED Black
                  </button>
                </Stack>
              </Stack>
            </HairlineGridItem>

            <HairlineGridItem>
              <Stack gap={2}>
                <span data-rk-mono="" style={{ fontSize: "var(--rk-text-xs)", color: "var(--rk-fg-muted)" }}>
                  WALLPAPER AUTO-THEME (NOCTALIA STYLE)
                </span>
                <Stack direction="row" gap={2} wrap>
                  {SAMPLE_WALLPAPERS.map((wp) => (
                    <button
                      key={wp.id}
                      type="button"
                      style={pillStyle(customTheme?.name === wp.label)}
                      onClick={() => void applyWallpaper(wp.src, wp.label)}
                    >
                      {wp.label}
                    </button>
                  ))}
                </Stack>
              </Stack>
            </HairlineGridItem>

            <HairlineGridItem>
              <Stack gap={2}>
                <span data-rk-mono="" style={{ fontSize: "var(--rk-text-xs)", color: "var(--rk-fg-muted)" }}>
                  BACKDROP ENGINE
                </span>
                <Stack direction="row" gap={2} wrap>
                  {(["baked", "animated", "static", "image", "off"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      style={pillStyle(backdropMode === m)}
                      onClick={() => {
                        if (m === "image" && !wallpaperSrc && SAMPLE_WALLPAPERS[0]) {
                          void applyWallpaper(SAMPLE_WALLPAPERS[0].src, SAMPLE_WALLPAPERS[0].label);
                        } else {
                          setBackdropMode(m);
                        }
                      }}
                    >
                      {m}
                    </button>
                  ))}
                  <button
                    type="button"
                    style={pillStyle(intensity === "vivid")}
                    onClick={() => setIntensity((v) => (v === "soft" ? "vivid" : "soft"))}
                  >
                    {intensity}
                  </button>
                </Stack>
              </Stack>
            </HairlineGridItem>

            <HairlineGridItem>
              <Stack gap={2}>
                <span data-rk-mono="" style={{ fontSize: "var(--rk-text-xs)", color: "var(--rk-fg-muted)" }}>
                  PROPORTIONAL FONT SCALE ({fontSize}px) &amp; DENSITY
                </span>
                <Stack direction="row" gap={3} align="center" wrap>
                  <input
                    type="range"
                    min={11}
                    max={18}
                    step={1}
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                  />
                  {(["compact", "default", "comfortable"] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      style={pillStyle(density === d)}
                      onClick={() => setDensity(d)}
                    >
                      {d}
                    </button>
                  ))}
                </Stack>
              </Stack>
            </HairlineGridItem>
          </HairlineGrid>

          <SectionHeader
            start={<span data-rk-mono="">SEMANTIC TOKEN MATRIX (OKLCH)</span>}
            end={
              <span data-rk-mono="" style={{ color: "var(--rk-fg-muted)" }}>
                CONTRAST-VERIFIED
              </span>
            }
          />
          <TokenSwatches />
        </ScrollArea>
      </AppShell>
    </RootikProvider>
  );
};
ThemeAndWallpaperLab.storyName = "Theme Wallpaper Lab";
