# Stage 4 — Overlays, Data Structures & Telemetry Visualization

**Status:** Done
**Completed:** 2026-12-08
**Branch:** `reload`
**Target version:** `2.0.0`

---

## Goal

Complete the flagship layer of **Rootik 2.0** (zero runtime dependencies, `@layer rootik`, OKLCH semantic roles, `clarity="minimal"`):

1. **Portal & Positioning Foundation:**
   - `RootikProvider` portal target (`portalContainer` via `useRootikTheme()`, rendered inside `.rk-root > .rk-portal-root` with `display: contents`) so every overlay inherits local `--rk-*` tokens, fonts, scale, and `clarity="minimal"`.
   - Lightweight zero-dep anchor positioning engine (`src/lib/floating.ts`): `top | bottom | left | right` + `start | center | end`, automatic viewport flip & edge clamping, scroll/resize/`ResizeObserver` tracking.
2. **Overlays & `⌘K` (`src/overlays/`):**
   - `Modal` (native HTML `<dialog>` top-layer, `showModal()`, `Esc`, backdrop click, focus return, `sm | md | lg`, `title`/`description`/`footer` slots).
   - `CommandPalette` (native `<dialog>` + search input + grouped items with icons & `<Kbd>` shortcuts + `↑`/`↓`/`Enter`/`Esc` + opt-in global `hotkey="mod+k"`).
   - `Tooltip` (hover + keyboard focus, optional `<Kbd>` hint, delay, zero-dep portal positioning).
   - `Popover` (anchored floating panel, outside-click & `Esc` dismiss, controlled/uncontrolled).
   - `Menu` / `MenuItem` / `MenuSeparator` / `MenuLabel` (built on `Popover`, `role="menu"`, `↑`/`↓`/`Home`/`End`/`Enter`/`Esc` keyboard navigation, semantic tones, checkable items).
   - `ToastProvider` + `useToast()` (`info | success | warning | danger`, optional action button, pause-on-hover, auto-dismiss, accessible `aria-live="polite"`).
3. **Structured Data & Panel Navigation (`src/data/`):**
   - `Tabs` / `TabList` / `Tab` / `TabPanel` (`line` with `2px` `--rk-primary` underline & `bracket` variants, `←`/`→`/`Home`/`End` roving focus, badges/icons).
   - `Accordion` / `AccordionItem` (`single` or `multiple`, monolithic `1px` borders, `variant="default" | "row"` supporting Portmaster 44px main row + 34px recessed subrows).
   - `Table` / `TableHead` / `TableBody` / `TableRow` / `TableHeaderCell` / `TableCell` (compositional JSX, `stickyHeader`, `1px` hairlines, `tabular-nums`, `align`, `sortable` + `sortDirection`, `active` straight `inset 2px` row bar).
4. **Engineering SVG Telemetry (`src/telemetry/`):**
   - `Sparkline` (smooth cubic Bezier `C cx,y0 cx,y1 x1,y1`, vertical linear gradient fill hidden in `minimal`, live beacon `<circle r="2">` on last point, semantic `tone`).
   - `AreaChart` (multi-series cubic Bezier area chart e.g. `Proxy` + `Direct`, `1px` dashed grid, `IBM Plex Mono` tabular axis labels, interactive vertical dashed crosshair on pointer move + keyboard `←`/`→`, live HUD readout, dashed secondary stroke in `minimal` for colorblind clarity).
5. **Ladle Labs & Full App Showcase:**
   - `Overlays & Data Lab` (`src/stories/overlays-data-lab.stories.tsx`) — testing `Modal`, `CommandPalette`, `Tooltip`, `Popover`, `Menu`, `Toast`, `Tabs`, `Accordion`, `Table`.
   - `Telemetry Lab` (`src/stories/telemetry-lab.stories.tsx`) — testing `Sparkline` & `AreaChart` across modes, `minimal`, and live streaming updates.
   - `Full App Showcase` (`src/stories/full-app-showcase.stories.tsx`) — complete integrated desktop VPN / ops console combining all 4 stages (`AppShell`, `Backdrop`, `NavRail` + `NavItem`, `WindowControls`, `SlashFilter` + `Menu`, `AreaChart`, `Accordion` process/socket inspector with `Sparkline` & `ProportionBar`, `SegmentedControl`, `⌘K CommandPalette`, `Modal`, `Toast`).

---

## Design & Technical Approach

- **Native `<dialog>` top-layer (`Modal`, `CommandPalette`):** Uses `dialogRef.current.showModal()` / `.close()` synced cleanly with `open` prop. Native `cancel` event calls `onOpenChange(false)`. Backdrop click closes only when `closeOnBackdropClick` is true and click target is the `<dialog>` element itself (with bounding rect check so clicks inside children never misfire).
- **`DEC-009` Single-Blur Compliance:** Modal `::backdrop` uses subtle dim + gentle blur (`blur(4px)`) ONLY in `rich` mode, collapsing to solid dark veil (`backdrop-filter: none`) in `clarity="minimal"` and `prefers-reduced-transparency: reduce`. Floating `Popover`/`Menu`/`Tooltip`/`Toast` surfaces use solid `--rk-bg-elevated` with `1px` `--rk-hairline-strong` (never blur inside workspace).
- **Zero-Dep Floating Positioner (`src/lib/floating.ts`):** Pure TypeScript helper computing `{ top, left, side, ready }` from anchor and floating rects, flipping across main axis when space is insufficient and clamping along cross axis within viewport padding (`8px`). Updates via `useLayoutEffect` + `scroll` (capture) + `resize` + `ResizeObserver`.
- **Smooth Bezier Path Builder (`src/telemetry/path.ts`):** Pure math utility generating smooth horizontal-tangent cubic Bezier paths (`C midX,y0 midX,y1 x1,y1`) and closed area fill paths with graceful handling for 0, 1, or flat identical data points (`min === max`).
- **SSR & React 19 Hygiene:** Portals guard against `typeof document === "undefined"` (returning `null` on server), `createContext` annotated `/*#__PURE__*/`, `ref` passed as regular prop, all CSS in `@layer rootik`.

---

## File Structure

```text
src/
  lib/
    floating.ts              # zero-dep anchor positioning + flip/clamp hook
  theme/
    rootik-provider.tsx      # add portalContainer (.rk-portal-root) to context
  overlays/
    overlays.css             # Modal, CommandPalette, Tooltip, Popover, Menu, Toast
    portal.tsx               # public Portal + private native-dialog scopes
    modal.tsx                # Modal
    command-palette.tsx      # CommandPalette
    tooltip.tsx              # Tooltip
    popover.tsx              # Popover
    menu.tsx                 # Menu, MenuItem, MenuSeparator, MenuLabel
    toast.tsx                # ToastProvider, useToast
  data/
    data.css                 # Tabs, Accordion, Table
    tabs.tsx                 # Tabs, TabList, Tab, TabPanel
    accordion.tsx            # Accordion, AccordionItem
    table.tsx                # Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell
  telemetry/
    telemetry.css            # Sparkline, AreaChart
    path.ts                  # cubic Bezier curve & area math
    sparkline.tsx            # Sparkline
    area-chart.tsx           # AreaChart
  styles/
    styles.css               # import overlays.css, data.css, telemetry.css
  index.ts                   # public exports for all Stage 4 components & types
  stories/
    overlays-data-lab.stories.tsx
    telemetry-lab.stories.tsx
    full-app-showcase.stories.tsx
```

---

## Verification Criteria

1. `bun run check` (`tsc --noEmit`, `biome check`, `vite build`, `tsc -p tsconfig.build.json`, `scripts/check-dist.ts`) passes with 0 errors and 0 warnings.
2. `bun run build:stories` compiles cleanly; `bun run clean` removes generated artifacts while preserving working changes.
3. Zero runtime dependencies; no Tabler or font leaks into `dist/index.js` / `dist/styles.css`.
4. Interactive & visual verification in Ladle across `Overlays & Data Lab`, `Telemetry Lab`, and `Full App Showcase` (including `dark`/`light`, `rich`/`minimal`, keyboard navigation, crosshair, `⌘K`, modals, menus, toasts).
5. Stage 4 Checkup (`api-architect` + `visual-auditor` + `browser` + `docs/` hygiene).


## Completion — 2026-12-08

- Реализованы портал Provider, позиционер, все запланированные оверлеи, структуры данных, SVG-телеметрия и три основных Ladle-стенда.
- Приёмочные дефекты закрыты в совместной стабилизации с Этапом 5: initial-open/SSR, нативный top-layer и вложенные popup, порядок Escape/focus, Tooltip trigger, Unicode/SSR Tabs, пропуски и общие индексы графиков.
- Пройдены `bun run check`, `bun run build:stories`, браузерные регрессии 18/18, consumer SSR/hydration и API/CSS-аудиты без блокирующих замечаний. Витрина и Labs проверены в Ladle; подробная итоговая матрица — в [плане 05](05-stabilization-and-consumer-readiness.md#completion--2026-12-08).
- Финальная общая очистка артефактов выполнена через `bun run clean` при повторном checkup 2026-12-09 и отмечена в [todo](../todo.md#закрытие-общего-checkup). Публикация не выполнялась.
