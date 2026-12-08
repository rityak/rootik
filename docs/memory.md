# Memory (Контекст текущего этапа)

Актуальный рабочий контекст. После Stage 3 Checkup черновые заметки очищены — оставлены только переиспользуемые строительные блоки и ориентиры для Этапа 4.

---

## Активный этап

**Этап 4 — Оверлеи, структуры данных и SVG-телеметрия (`Status: Active`, план: `docs/plans/04-overlays-and-visualization.md`)**

- Решения зафиксированы в `DEC-014`:
  - `RootikProvider` отдаёт `portalContainer` (`.rk-portal-root` с `display: contents`) для всех оверлеев.
  - Zero-dep позиционер (`src/lib/floating.ts`) + нативный `<dialog>` для `Modal` и `CommandPalette` (`hotkey` opt-in).
  - Композиционная `Table`, `Tabs`, `Accordion`, `Sparkline` + `AreaChart` на кубических кривых Безье + `Full App Showcase`.
- Ladle dev-сервер работает на `http://localhost:61000/`.

## Переиспользуемые строительные блоки (Этапы 1–3)

- **Токены, утилиты и CSS (`src/styles/`, `src/fonts/`, `src/lib/`):**
  - `@layer rootik`, сырые каналы `--rk-theme-*` + публичные токены `--rk-bg-*`, `--rk-fg-*`, `--rk-hairline*`, `--rk-primary*`, `--rk-secondary*`, `--rk-tertiary*`, `--rk-success/info/warning/danger*`.
  - Шкала от `--rk-font-size: 0.8125rem` (`13px`) + `--rk-scale` + `--rk-density`, полы `--rk-text-xs >= 11px` / `--rk-text-sm >= 12px`, `--rk-heading-1..4`, `--rk-prose-measure: 58ch`, `--rk-tracking-upper: 0.05em`, iOS `16px` input guard (`:is(...)`), `.rk-sr-only`, `::selection`.
  - Опциональные шрифты `rootik/fonts.css` (`Golos Text` variable + `IBM Plex Mono` 400/500/600 + 400-italic, Strategy A).
  - Приватные хелперы: `src/lib/cx.ts` (`cx`, `RkStyle`), `src/lib/merge-refs.ts` (`mergeRefs`, `useMergedRefs` — React 19 cleanup-safe).
- **Тема (`src/theme/`):** `RootikProvider`, `useRootikTheme()`, `createTheme()`, `getPresetTheme()`, `themePresets` (`oneDarkNight`, `cobaltMonolith`, `obsidianAmber`), `extractThemeFromImage()`.
- **Фон и поверхности (`src/backdrop/`, `src/primitives/`):** `Backdrop` (5 режимов + запечённый SVG `FilmGrain`), `DotGrid`, `Surface` (8 материалов + single-blur guard `DEC-009`), `Box`, `Stack`, `Grid`, `HairlineGrid` + `HairlineGridItem`, `Divider`, `ScrollArea`.
- **Каркас (`src/layout/`):** `AppShell` (`framed` | `flush`, `windowFrame`, container queries `rk-shell <= 680px`), `TopBar` (`dragRegion`), `NavRail` (+ `useNavRail()`), `BottomBar`, `SplitPane` + `Pane`, `StatusBar`, `SectionHeader`.
- **Типографика и Markdown (`src/typography/`):** `Text`, `Heading`, `Label`, `Link`, `Code`, `CodeBlock`, `Kbd`, `Blockquote`, `Callout`, `Prose`.
- **Иконки (`src/icons/`):** ядро `Icon` + `IconProvider` + `useRootikIcons()`; опциональный `rootik/icons` (`TablerIcon`, `withRootikIcon`, 28 `/*#__PURE__*/` алиасов над `@tabler/icons-react`).
- **Контент-сигналы (`src/content/`):** `StatusDot`, `Badge` (`soft` / `bracket` / `outline` / `solid`), `KeyValue` (`<bdi>`, `wrap`), `ProportionBar`, `List` + `ListRow`, `EmptyState`.
- **Контролы и оконный хром (`src/controls/`):** `Button` (`secondary`/`primary`/`soft`/`ghost`/`danger`/`bracket` + `prefix`), `IconButton`, `NavItem` + `NavGroup`, `SegmentedControl`, `Switch`, `Checkbox` (`box` | `bracket`), `Field`, `Input`, `Textarea`, `Select`, `Slider`, `SlashFilter`, `WindowControls`.

## Окружение

- `bun` установлен в `~/.bun/bin/bun`; при запуске из bash добавлять `export PATH="$HOME/.bun/bin:$PATH"`.
