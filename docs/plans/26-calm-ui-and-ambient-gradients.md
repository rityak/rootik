# Stage 26 — Calm Single-Window UI, Ambient Gradients & Open Bug Fixes

**Status:** Done (2026-12-12, PR #83, released as `2.1.0`)  
**Tracks:** [#76](https://github.com/rityak/rootik/issues/76), [#77](https://github.com/rityak/rootik/issues/77), [#78](https://github.com/rityak/rootik/issues/78), [#79](https://github.com/rityak/rootik/issues/79), [#80](https://github.com/rityak/rootik/issues/80), [#81](https://github.com/rityak/rootik/issues/81), [#82](https://github.com/rityak/rootik/issues/82)

## Goal

Refactor Rootik 2.x so single-window desktop clients and modern web panels can be built cleanly with zero box-in-box clutter, harmonized OKLCH image-to-gradient atmosphere with external color influence, calm control variants, and full fixes for open issues `#76–#82`.

## Delivered Changes

1. **Theme Engine, Contrast & Ambient Gradients:**
   - Guaranteed `>= 4.5:1` contrast for `fgMuted` and `fgSecondary` against worst-case surfaces (`elevated` in dark, `recessed` in light; closes `#79`).
   - Added `RootikProvider` `geometry?: "soft" | "sharp"` (default `"soft"`), `ambient?: AmbientTint`, `ambientInfluence?: number`, and built-in two-frame transition suppression on theme/mode switches (`suppressTransitionsOnThemeChange`, closes `#80`).
   - Added `blendOklch`, `composeAmbientGradient`, and `extractThemeFromPixels` with optional external `influenceColor` / `influenceWeight`.
   - Added `Backdrop` `placement?: "full" | "top" | "edges"`, local `ambient` / `ambientInfluence` overrides, and SSR-safe reduced-transparency sync.
2. **Cohesive Window Chrome & Layout:**
   - Added `AppShell` `chrome="unified"` (single seamless surface with ambient top wash), `TopBar` `bordered?: boolean`, `SectionHeader` `variant?: "bar" | "plain"`.
   - Upgraded `BottomBar` with desktop-first `layout="inline" | "stacked"`, `align="center" | "stretch" | "start"`, `variant="bar" | "dock"`, roving arrow-key navigation, and removed the vertical rail indicator (closes `#77`).
   - Added `HeroBand`, `PageHeader`, `SettingsGroup`, `SettingsRow`, and `StatStrip`.
3. **Anti-Box Core Controls & Lists:**
   - Added `Chip` and `ChipGroup` (pill choice/filter controls with keyboard navigation).
   - Upgraded `PowerButton` (`variant="tile" | "circle" | "button"`, `onTone="success" | "accent"`).
   - Added quiet variants: `Badge` `variant="plain"`, `SegmentedControl` `variant="soft"` + `mono={false}`, `Switch` `shape="auto" | "pill" | "square"`, `Tabs` `variant="pill"` + `TabList` `bordered` & `end` slot, `SlashFilter` `variant="subtle"` + `expandOnFocus`, `Select` `variant="soft" | "ghost"` + `fitContent`, `Input` `variant="soft"`, `CopyButton` `inline`, `Surface` `radius="full"` + `tint`.
   - Upgraded `List` (`variant="inset" | "divided" | "plain"`) and `ListRow` (`onSelect` stretched primary action with valid interactive leading/trailing controls, `trailingReveal="hover"`, inline `subtitle`).
   - Upgraded `LogView` (optional `referenceNow`, aligned borderless level grid, `sources` filter, built-in `collapseLength`).
4. **Open Bug Fixes & Stage 4+ Style Harmonization:**
   - Replaced heavy modal blur scrim & monolith shadow with crisp WebKitGTK-safe `--rk-overlay-shadow` (closes `#76`).
   - Restored explicit `list-style-type` rules in `Prose` under CSS resets (closes `#78`).
   - Made `Stepper` transparent and surface-agnostic with marker-to-marker connectors above centered labels in horizontal mode (closes `#81`).
   - Harmonized `Tour` buttons, `TokenField` pills, `Tree`, `SelectionBar`, `Pagination`, and `SortableList` handles with `--rk-control-radius` and smooth transitions.
5. **Showcase & Catalogue Sync:**
   - Added `src/stories/calm-single-window.stories.tsx` demonstrating a full single-window desktop client with live theme/geometry/external-glow controls using 100% public Rootik APIs.
   - Synced `docs/component-audit.md` and `docs/scripts/verification/catalogue.spec.ts` (180 core + 29 optional = 209 components).
