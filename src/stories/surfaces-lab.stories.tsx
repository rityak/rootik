import type { Story } from "@ladle/react";
import { useState } from "react";
import {
  AppShell,
  Backdrop,
  type ClarityMode,
  DotGrid,
  HairlineGrid,
  HairlineGridItem,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  Stack,
  StatusBar,
  Surface,
  type SurfaceMaterial,
  TopBar,
} from "../index";

const MATERIALS: readonly { material: SurfaceMaterial; desc: string }[] = [
  { material: "void", desc: "L0 deepest backdrop canvas" },
  { material: "shell", desc: "L3 translucent outer chrome (single blur source)" },
  { material: "workspace", desc: "L4 dense 97.5% opaque main monolith" },
  { material: "surface", desc: "Standard flat tile / panel inside workspace" },
  { material: "raised", desc: "Hover / elevated panel step" },
  { material: "recessed", desc: "Sunken well for inputs, code, and sub-rows" },
  { material: "statusbar", desc: "L5 grounded 98.5% opaque bottom bar" },
  { material: "elevated", desc: "L6 modals, command palettes, and toasts" },
];

export const SurfacesAndSingleBlur: Story = () => {
  const [clarity, setClarity] = useState<ClarityMode>("rich");
  const [selectedIdx, setSelectedIdx] = useState(2);

  return (
    <RootikProvider
      clarity={clarity}
      style={{ height: "100vh", width: "100%", display: "flex", flexDirection: "column" }}
    >
      <div
        style={{
          position: "relative",
          padding: "var(--rk-space-4)",
          borderBottom: "1px solid var(--rk-hairline)",
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        <Backdrop mode="baked" intensity="vivid" />
        <div style={{ position: "relative", zIndex: 2 }}>
          <Surface material="shell" border radius="md" padding="sm">
            <Stack direction="row" justify="between" align="center" gap={3} wrap>
              <span data-rk-mono="" style={{ fontSize: "var(--rk-text-xs)", color: "var(--rk-primary)" }}>
                LIVE TOP-LEVEL SHELL OVER BACKDROP (REAL FROSTED GLASS IN RICH, SOLID IN MINIMAL)
              </span>
              <span style={{ color: "var(--rk-fg-secondary)", fontSize: "var(--rk-text-xs)" }}>
                Outside workspace: single backdrop-filter applies cleanly.
              </span>
            </Stack>
          </Surface>
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <AppShell
          chrome="framed"
          backdrop={<Backdrop mode="baked" intensity="vivid" />}
          topBar={
            <TopBar
              start={
                <span data-rk-mono="" style={{ fontWeight: 600 }}>
                  <span style={{ color: "var(--rk-primary)" }}>SURFACES</span>
                  {" // NON-COMPOUNDING LADDER"}
                </span>
              }
              end={
                <button
                  type="button"
                  onClick={() => setClarity((c) => (c === "rich" ? "minimal" : "rich"))}
                  style={{
                    padding: "0.28em 0.65em",
                    borderRadius: "var(--rk-radius-sm)",
                    border: "1px solid var(--rk-hairline)",
                    background: "var(--rk-bg-recessed)",
                    fontFamily: "var(--rk-font-mono)",
                    fontSize: "var(--rk-text-xs)",
                    cursor: "pointer",
                  }}
                >
                  CLARITY: {clarity.toUpperCase()}
                </button>
              }
            />
          }
          statusBar={
            <StatusBar
              start={<span>DEC-009: SINGLE BLUR GUARD ACTIVE</span>}
              end={<span>CLICK TILES TO INSPECT SELECTION BAR</span>}
            />
          }
        >
          <ScrollArea style={{ flex: 1 }}>
            <SectionHeader start={<strong>Surface Elevation Ladder</strong>} />
            <HairlineGrid minColWidth="220px">
              {MATERIALS.map((item, idx) => (
                <HairlineGridItem
                  key={item.material}
                  active={selectedIdx === idx}
                  onClick={() => setSelectedIdx(idx)}
                >
                  <Stack gap={2}>
                    <Surface
                      material={item.material}
                      border
                      radius="sm"
                      padding="md"
                      style={{ minHeight: "4.5em" }}
                    >
                      <Stack gap={1}>
                        <span data-rk-mono="" style={{ fontWeight: 600 }}>
                          material=&quot;{item.material}&quot;
                        </span>
                        <span style={{ color: "var(--rk-fg-secondary)", fontSize: "var(--rk-text-sm)" }}>
                          {item.desc}
                        </span>
                      </Stack>
                    </Surface>
                  </Stack>
                </HairlineGridItem>
              ))}
            </HairlineGrid>

            <SectionHeader start={<strong>Nested Shell Guard &amp; DotGrid</strong>} />
            <HairlineGrid columns={2}>
              <HairlineGridItem>
                <Stack gap={2}>
                  <span data-rk-mono="" style={{ fontSize: "var(--rk-text-xs)", color: "var(--rk-primary)" }}>
                    NESTED SHELL INSIDE WORKSPACE (AUTO-FLATTENED)
                  </span>
                  <Surface material="shell" border radius="sm" padding="md">
                    <Stack gap={2}>
                      <span>
                        Even if a child component requests <code>material=&quot;shell&quot;</code> inside a
                        workspace, CSS automatically disables redundant <code>backdrop-filter</code> to
                        prevent muddy compositing.
                      </span>
                      <Surface material="recessed" border radius="xs" padding="sm">
                        <span data-rk-mono="" style={{ color: "var(--rk-fg-secondary)" }}>
                          recessed well inside safe surface
                        </span>
                      </Surface>
                    </Stack>
                  </Surface>
                </Stack>
              </HairlineGridItem>

              <HairlineGridItem>
                <Stack gap={2}>
                  <span
                    data-rk-mono=""
                    style={{ fontSize: "var(--rk-text-xs)", color: "var(--rk-secondary)" }}
                  >
                    TECHNICAL DOT GRID (16PX)
                  </span>
                  <Surface material="recessed" border radius="sm">
                    <DotGrid style={{ minHeight: "8em", padding: "var(--rk-space-4)" }}>
                      <span data-rk-mono="" style={{ color: "var(--rk-fg-secondary)" }}>
                        Oscilloscope / telemetry matrix surface (auto-cleared in Minimal mode)
                      </span>
                    </DotGrid>
                  </Surface>
                </Stack>
              </HairlineGridItem>
            </HairlineGrid>
          </ScrollArea>
        </AppShell>
      </div>
    </RootikProvider>
  );
};
SurfacesAndSingleBlur.storyName = "Surfaces Lab";
