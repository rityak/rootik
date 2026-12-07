import type { Story } from "@ladle/react";
import {
  AppShell,
  Backdrop,
  Divider,
  HairlineGrid,
  HairlineGridItem,
  SectionHeader,
  Stack,
  StatusBar,
  TopBar,
} from "../index";

export const Kit: Story = () => (
  <div style={{ height: "100vh", width: "100%" }}>
    <AppShell
      chrome="framed"
      backdrop={<Backdrop mode="baked" intensity="soft" />}
      topBar={
        <TopBar
          dragRegion
          start={
            <span data-rk-mono="" style={{ fontWeight: 600, letterSpacing: "0.06em" }}>
              <span style={{ color: "var(--rk-primary)" }}>ROOTIK</span>
              <span style={{ color: "var(--rk-fg-muted)", margin: "0 0.35em" }}>{"//"}</span>
              <span>2.0 FOUNDATION</span>
            </span>
          }
          end={
            <span data-rk-mono="" style={{ color: "var(--rk-fg-secondary)", fontSize: "var(--rk-text-xs)" }}>
              STAGE 1 · COLOR &amp; LAYOUT
            </span>
          }
        />
      }
      statusBar={
        <StatusBar
          start={<span>PRESET: ONE DARK NIGHT (OKLCH)</span>}
          end={<span>ZERO RUNTIME DEPS · @LAYER ROOTIK</span>}
        />
      }
    >
      <SectionHeader
        start={<strong style={{ fontSize: "var(--rk-text-lg)" }}>Rootik 2.0 — Bottom-Up Architecture</strong>}
        end={
          <span data-rk-mono="" style={{ color: "var(--rk-fg-muted)", fontSize: "var(--rk-text-xs)" }}>
            13PX PROPORTIONAL SCALE
          </span>
        }
      />
      <HairlineGrid minColWidth="240px">
        <HairlineGridItem active>
          <Stack gap={2}>
            <span data-rk-mono="" style={{ color: "var(--rk-primary)", fontSize: "var(--rk-text-xs)" }}>
              01 / THEME ENGINE
            </span>
            <strong>OKLCH + Noctalia Semantic Roles</strong>
            <span style={{ color: "var(--rk-fg-secondary)" }}>
              One Dark Pro Night Flat default, Dark/Light/OLED Black, and live wallpaper theme extraction.
            </span>
          </Stack>
        </HairlineGridItem>
        <HairlineGridItem>
          <Stack gap={2}>
            <span data-rk-mono="" style={{ color: "var(--rk-secondary)", fontSize: "var(--rk-text-xs)" }}>
              02 / BACKDROP &amp; SURFACES
            </span>
            <strong>Single-Blur Non-Compounding Stack</strong>
            <span style={{ color: "var(--rk-fg-secondary)" }}>
              Low-res 12-stop mist, baked SVG film grain, image wallpapers, and Minimalism (A11y) mode.
            </span>
          </Stack>
        </HairlineGridItem>
        <HairlineGridItem>
          <Stack gap={2}>
            <span data-rk-mono="" style={{ color: "var(--rk-tertiary)", fontSize: "var(--rk-text-xs)" }}>
              03 / TILING LAYOUT
            </span>
            <strong>Framed, Flush &amp; Mobile Ready</strong>
            <span style={{ color: "var(--rk-fg-secondary)" }}>
              AppShell, TopBar (dragRegion), NavRail, BottomBar, resizable SplitPane, StatusBar &amp;
              HairlineGrid.
            </span>
          </Stack>
        </HairlineGridItem>
      </HairlineGrid>
      <Divider />
      <Stack gap={2} style={{ padding: "var(--rk-space-5)", color: "var(--rk-fg-secondary)" }}>
        <span>
          Open the interactive stories in the sidebar to test live theming, wallpaper extraction, surfaces,
          and responsive layouts:
        </span>
        <span data-rk-mono="" style={{ color: "var(--rk-fg-primary)" }}>
          Theme Lab · Surfaces Lab · Layout Lab
        </span>
      </Stack>
    </AppShell>
  </div>
);
Kit.storyName = "Kit";
