# Stage 3 — Interactive Controls, Form Primitives & Window Chrome

**Status:** Done
**Branch:** `reload`
**Target version:** `2.0.0`

---

## Goal

Build the complete interactive control layer and optional desktop window chrome on top of Stages 1–2 (`OKLCH` tokens, `@layer rootik`, `--rk-scale`, `clarity="minimal"`, straight `::before` indicators, and optical `text-box: trim-both` alignment):

1. **Action controls:** `Button` (including terminal `variant="bracket"`), `IconButton`.
2. **Navigation controls:** `NavItem`, `NavGroup` (integrated with `NavRail` collapsed context and straight `::before` active pill).
3. **Selection & toggle controls:** `SegmentedControl` (with per-option semantic tones), `Switch` (strict rounded-rectangle engineering geometry), `Checkbox` (`box` + terminal `bracket` `[x]` / `[ ]` / `[-]`).
4. **Form & filter primitives:** `Field` (label + description + error wrapper), `Input`, `Textarea`, `Select` (styled native `<select>`), `Slider` (styled native `<input type="range">`), `SlashFilter` (`/` prefix bar + bracket filter slot + opt-in hotkey).
5. **Desktop window chrome:** `WindowControls` (`minimal` default, `windows`, `macos`, `auto` with SSR-safe hydration + `data-rk-no-drag`).
6. **Ladle showcase & lab upgrade:** New interactive `Controls Lab` story, plus upgrading temporary raw `<button>`/`<input type="range">` placeholders in existing labs (`Overview`, `Theme Lab`, `Surfaces Lab`, `Layout Modes Lab`, `Typography Lab`, `Content Lab`) where appropriate to use real Rootik controls.

---

## Non-Goals (Deferred to Stage 4)

- Portal-based overlays: custom searchable `Combobox` / dropdown menu, `Modal` / `Dialog`, `Popover`, `Tooltip`, `Toast`, and `⌘K` `CommandPalette`.
- Complex data widgets: virtualized `DataTable`, `Accordion`, `Tabs` with animated ink bars, SVG sparklines / telemetry charts.
- Form state management libraries (React Hook Form / Zod integration stays userland; all Rootik form controls support standard controlled & uncontrolled React 19 props + `ref`).

---

## Design & Technical Approach

### 1. Shared Control Rules
- **Cascade & zero deps:** All CSS inside `@layer rootik`, bundled into `dist/styles.css`. Zero runtime dependencies.
- **Motion:** Crisp `135ms ease-out` transitions (`var(--rk-dur-fast)`), disabled automatically under `data-rk-clarity="minimal"` and `prefers-reduced-motion: reduce`.
- **Proportional sizing:** Control heights (`xs` / `sm` / `md`) scale from `--rk-font-size` and `--rk-density`. Native mobile `16px` input zoom guard from `src/styles/base.css` applies automatically to `Input`, `Textarea`, `Select`, and `SlashFilter`.
- **Optical alignment:** Single-line button/segment/nav labels wrap text in a dedicated element with `line-height: 1.2` and progressive `@supports (text-box: trim-both cap alphabetic)` (never combined with `overflow: hidden` so Cyrillic `Й`/`Ё` and descenders never clip).
- **Straight side indicators:** Rounded active items (`NavItem`) use a straight `::before` vertical pill (`width: 2.5px`, `height: 56%`, `border-radius: 999px`; `3px` in `minimal`) — never `inset 2px` or `border-left: 2px` on rounded corners.
- **Clarity `minimal` (A11y):** Solid fills, high-contrast `--rk-hairline-strong` borders, zero animations, always-visible glyph cues on `WindowControls` macOS traffic lights.

### 2. Component Contracts

#### `src/controls/button.tsx`
- **`Button`**:
  - `variant?: "secondary" | "primary" | "soft" | "ghost" | "danger" | "bracket"` (default `"secondary"`).
  - `size?: "xs" | "sm" | "md"` (default `"sm"`).
  - `tone?: "default" | "accent" | "success" | "info" | "warning" | "danger"` (used by `soft`/`ghost`/`bracket` for semantic color without extra components).
  - `active?: boolean` (sets `data-rk-active="true"` and `aria-pressed` when not explicitly passed).
  - `loading?: boolean` (sets `aria-busy="true"`, disables interaction, renders compact inline spinner without collapsing button width).
  - `leadingIcon?: ReactNode`, `trailingIcon?: ReactNode`.
  - `prefix?: ReactNode` — especially ergonomic with `variant="bracket"` for `[Route: All]` (`<Button variant="bracket" prefix="Route:">All</Button>` renders muted `[` + muted `Route:` + primary/accent `All` + muted `]`).
  - `fullWidth?: boolean`, default `type = "button"`.
- **`IconButton`**:
  - Extends button attributes with **required `aria-label: string`** (enforced at TypeScript level).
  - `variant?: "ghost" | "secondary" | "soft" | "primary" | "danger"` (default `"ghost"`).
  - `size?: "xs" | "sm" | "md"` (default `"sm"`), `active?: boolean`, `loading?: boolean`.

#### `src/controls/nav-item.tsx` (+ `NavRail` context in `src/layout/nav-rail.tsx`)
- Add lightweight `NavRailContext` (`{ collapsed: boolean }`) inside `NavRail` so `NavItem` and `NavGroup` adapt automatically when collapsed (with explicit `collapsed` prop override still supported).
- **`NavItem`**:
  - Polymorphic `<button>` (default) or `<a>` when `href` is provided.
  - Props: `icon?: ReactNode`, `label: ReactNode`, `badge?: ReactNode`, `active?: boolean`, `collapsed?: boolean`, `disabled?: boolean`.
  - Active styling: translucent `--rk-primary-container` fill + straight `::before` vertical pill (`2.5px`, `56%`, `999px`).
  - When collapsed: hides label & badge, centers icon, sets native `title` fallback from string `label` if `title` not provided.
- **`NavGroup`**:
  - Props: `title?: ReactNode`, `children`. Renders compact mono section label (`РАЗДЕЛЫ`) hidden cleanly when `NavRail` is collapsed.

#### `src/controls/segmented-control.tsx`
- **`SegmentedControl<T extends string = string>`**:
  - `options: readonly SegmentedOption<T>[]` where `SegmentedOption<T> = { value: T; label: ReactNode; icon?: ReactNode; tone?: "accent" | "info" | "success" | "warning" | "danger"; disabled?: boolean }`.
  - Controlled (`value`, `onValueChange`) or uncontrolled (`defaultValue`).
  - `size?: "xs" | "sm" | "md"`, `fullWidth?: boolean`, `aria-label?: string`.
  - Keyboard: `role="radiogroup"` + `role="radio"` with roving `tabIndex` and `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation (skips disabled options).
  - Per-option semantic tone highlights the active segment with soft tinted container (`--rk-*-container` + `--rk-on-*-container`) matching `Proxy | Direct | Block`.

#### `src/controls/switch.tsx` & `src/controls/checkbox.tsx`
- **`Switch`**:
  - Strict rounded-rectangle engineering geometry: track `border-radius: var(--rk-radius-sm)` (`4px`), square-ish thumb `border-radius: var(--rk-radius-xs)` (`2px`), `135ms ease-out` slide.
  - Native `<button role="switch" aria-checked={checked}>` (or hidden input sync if `name` is provided).
  - Controlled (`checked`, `onCheckedChange`) & uncontrolled (`defaultChecked`), `size?: "sm" | "md"`, `tone?: "accent" | "success"`, `label?: ReactNode`, `description?: ReactNode`, `disabled?: boolean`.
- **`Checkbox`**:
  - Built on real `<input type="checkbox">` (100% native form submission, keyboard `Space`, focus-visible, label click).
  - `variant?: "box" | "bracket"` (default `"box"`):
    - `box`: crisp `1px`-bordered square box with geometric SVG checkmark / minus for indeterminate.
    - `bracket`: terminal monospace `[ ]` / `[x]` / `[-]` (muted brackets, accented `x`/`-`, zero layout shift via `tabular-nums` / fixed `ch` width).
  - Supports `indeterminate?: boolean` (synced to DOM `input.indeterminate`), `label?: ReactNode`, `description?: ReactNode`, `size?: "sm" | "md"`.

#### `src/controls/form.tsx` & `src/controls/slider.tsx`
- **`Field`**:
  - Ergonomic form wrapper: `label?: ReactNode`, `htmlFor?: string`, `required?: boolean`, `description?: ReactNode`, `error?: ReactNode`, `orientation?: "vertical" | "horizontal"`.
- **`Input`**:
  - Wrapper with `start?: ReactNode`, `end?: ReactNode`, `size?: "sm" | "md"`, `mono?: boolean`, `invalid?: boolean`, `clearable?: boolean` + `onClear?: () => void`.
  - Focus ring uses `:focus-within` on the `.rk-input-shell` with clean `1px` `--rk-primary` border.
- **`Textarea`**:
  - Styled native `<textarea>` with `mono?: boolean`, `invalid?: boolean`, `resize?: "vertical" | "none" | "both"`.
- **`Select`**:
  - Styled native `<select>` with custom geometric chevron indicator (inline SVG data-URI or crisp icon overlay with `pointer-events: none`), `size?: "sm" | "md"`, `mono?: boolean`, `invalid?: boolean`, full OS/mobile native accessibility.
- **`Slider`**:
  - Styled native `<input type="range">` with `--rk-slider-pct` CSS custom property synced on input/change so the filled track renders in `--rk-primary` across Chromium, WebKit, and Firefox; strict rounded-rectangle thumb matching `Switch`.
  - Optional `showValue?: boolean` or `formatValue?: (val: number) => ReactNode`? Keep `Slider` clean and atomic (standard `min`/`max`/`step`/`value`/`defaultValue`/`onValueChange`) so it composes effortlessly inside `Field` or `Stack`.

#### `src/controls/slash-filter.tsx`
- **`SlashFilter`**:
  - Monolithic filter bar designed for workspace headers (`border-bottom: 1px hairline` or inline `variant="bar" | "inline"`):
    - Leading `/` glyph in `--rk-primary` monospace,
    - Borderless transparent `<input type="search">` filling available width,
    - Optional right-side clear button + `<Kbd>` hint,
    - `filters?: ReactNode` slot for bracket filter buttons (`[Route: All]`, `[Exit: DE-FRA-02]`, `[Sort: Activity]`).
  - Controlled (`value`, `onValueChange`) or uncontrolled (`defaultValue`).
  - `Esc` clears text if non-empty, or blurs the input if empty.
  - **Opt-in global hotkey:** `hotkey?: string | false` (default **`false`** — zero unexpected global listeners; when set e.g. `hotkey="/"`, focuses input when pressed outside editable elements).

#### `src/controls/window-controls.tsx`
- **`WindowControls`**:
  - Always emits `data-rk-no-drag=""` so it works inside `<TopBar dragRegion>` in Tauri / Electron WebView.
  - `variant?: "minimal" | "windows" | "macos" | "auto"` (default **`"minimal"`** — neutral, crisp, zero SSR hydration mismatch, graceful default before host backend sends OS platform).
  - When `variant="auto"`, starts SSR-safely as `"minimal"` and resolves on client mount via `useEffect` (`mac` → `"macos"`, else `"windows"`).
  - Props: `onMinimize?: () => void`, `onMaximize?: () => void`, `onClose?: () => void`, `maximized?: boolean`, `hideMinimize?: boolean`, `hideMaximize?: boolean`, `hideClose?: boolean`, `labels?: { minimize?: string; maximize?: string; restore?: string; close?: string }`.
  - Self-contained geometric SVG icons (`10–12px`, `stroke-width: 1.35`) so `WindowControls` works cleanly in core `rootik` without requiring `rootik/icons`.

---

## File Structure

```text
src/
  layout/
    nav-rail.tsx           # add NavRailContext for collapsed propagation
  controls/
    controls.css           # all Stage 3 control & WindowControls styles in @layer rootik
    button.tsx             # Button, IconButton
    nav-item.tsx           # NavItem, NavGroup
    segmented-control.tsx  # SegmentedControl
    switch.tsx             # Switch
    checkbox.tsx           # Checkbox (box | bracket)
    form.tsx               # Field, Input, Textarea, Select
    slider.tsx             # Slider
    slash-filter.tsx       # SlashFilter
    window-controls.tsx    # WindowControls
  index.ts                 # re-export all Stage 3 components & types + import controls.css
  stories/
    controls-lab.stories.tsx  # interactive Controls & Window Chrome showcase
    layout-lab.stories.tsx    # upgrade NavRail items & controls to real NavItem/Button/WindowControls
    typography-lab.stories.tsx # upgrade raw range input / pills where clean
```

---

## Verification Criteria

1. `bun run check` (`tsc --noEmit`, `biome check`, `vite build`, `tsc -p tsconfig.build.json`, `scripts/check-dist.ts`) passes with 0 errors and 0 warnings.
2. `bun run build:stories` compiles cleanly; `bun run clean` leaves clean tree.
3. Zero runtime dependencies added; `dist/styles.css` remains self-contained in `@layer rootik`; no `@tabler/icons-react` leaks into `dist/index.js`.
4. Visual + interactive inspection in Ladle (`Controls Lab` + updated `Layout Modes Lab`) across:
   - `dark` + `light` + `pureBlack` modes,
   - `clarity="rich"` + `clarity="minimal"` (solid fills, crisp contrast, macOS glyphs visible, no animations),
   - proportional font scaling (`12px`–`18px`),
   - Cyrillic + Latin text in every control,
   - keyboard navigation (`Tab`, `Space`, `Enter`, `ArrowLeft`/`ArrowRight` in `SegmentedControl`, `Esc` in `SlashFilter`),
   - optical alignment of icons + text + bracket controls + straight `::before` pill on `NavItem`.
5. Stage 3 Checkup (`api-architect` + `visual-auditor` + `docs-steward`).
