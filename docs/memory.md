# Memory (Контекст текущего этапа)

Актуальный рабочий контекст текущего этапа.
После завершения этапа временные заметки удаляются во время Stage Checkup, а долгосрочные вещи переносятся в `docs/decisions.md` или `docs/rules.md`.

---

## Активный этап

**Этап 2 — Типографика, Markdown/Prose, иконки и контент-примитивы (код готов и проверен, ждём выбор шрифтовой пары для `rootik/fonts.css`)**
- Активный план: `docs/plans/02-typography-and-content.md` (`Status: Active` до упаковки `rootik/fonts.css`).
- Ladle запущен на `http://localhost:61000/` (`Typography Lab` и `Content Lab` готовы к просмотру).
- Осталось выбрать финальную шрифтовую пару (`Golos Text` / `Onest` / `Inter` × `JetBrains Mono` / `IBM Plex Mono`), упаковать локальные `.woff2` в опциональный `rootik/fonts.css`, и закрыть Stage 2 Checkup.

## Переиспользуемые строительные блоки (Этапы 1–2)

- **CSS & масштаб (`src/styles/`):**
  - Все стили в `@layer rootik`; `vite.lib.config.ts` сам инжектит CSS-вход и держит `react*` и `@tabler/icons-react*` внешними.
  - Сырые каналы `--rk-theme-*` + публичные токены `--rk-bg-*`, `--rk-fg-*`, `--rk-hairline*`, `--rk-primary*`, `--rk-secondary*`, `--rk-tertiary*`, `--rk-success/info/warning/danger*` (включая отдельные `--rk-on-success/info/warning/danger`).
  - Масштабируемые переменные от `--rk-font-size: 13px` + `--rk-scale` + `--rk-density`.
  - Хелперы: `src/lib/cx.ts` (`cx`, `RkStyle`).
- **Тема (`src/theme/`):** `RootikProvider`, `useRootikTheme()`, `createTheme()`, `getPresetTheme()`, `themePresets` (`oneDarkNight`, `cobaltMonolith`, `obsidianAmber`), `extractThemeFromImage()`.
- **Фон и поверхности (`src/backdrop/`, `src/primitives/`):** `Backdrop` (5 режимов + запечённый SVG `FilmGrain`), `DotGrid`, `Surface` (8 материалов + single-blur guard `DEC-009`), `Box`, `Stack`, `Grid`, `HairlineGrid` + `HairlineGridItem`, `Divider`, `ScrollArea`.
- **Каркас (`src/layout/`):** `AppShell` (`framed` | `flush` + `windowFrame` + container queries `rk-shell <= 680px`), `TopBar` (`dragRegion`), `NavRail`, `BottomBar`, `SplitPane` + `Pane`, `StatusBar`, `SectionHeader`.
- **Типографика и Markdown (`src/typography/`):** `Text`, `Heading`, `Label`, `Link`, `Code`, `CodeBlock`, `Kbd`, `Blockquote`, `Callout`, `Prose`.
- **Иконки (`src/icons/`):** ядро `Icon` + `IconProvider` + `useRootikIcons()` (в `rootik`); опциональный tree-shakeable адаптер `rootik/icons` (`TablerIcon`, `withRootikIcon`, 28 `/*#__PURE__*/`-алиасов над `@tabler/icons-react`).
- **Контент-сигналы (`src/content/`):** `StatusDot`, `Badge` (`soft` / `bracket` `[RULE:AI]` / `outline` / `solid`), `KeyValue`, `ProportionBar`, `List` + `ListRow` (включая `recessed` `subrow`), `EmptyState`.

## Заметки на будущие этапы (НЕ ЗАБЫТЬ!)

- **Этап 3 — Текстовые/терминальные интерактивные контролы в скобках:**
  - Обязательно сохранить и оформить как опциональные варианты/компоненты: текстовый чекбокс/тоггл `[x]` / `[ ]` (выделено или нет в виде текста), фильтры в скобках `[Route: All]` и текстовые кнопки-действия `[⇤ Свернуть]`.
- **Этап 3 — Оконный хром (`WindowControls`):**
  - Отдельный компонент кнопок окна (свернуть / развернуть / закрыть под macOS / Windows / minimal) для WebView/Tauri/Electron в связке с `TopBar dragRegion`.
- **Окружение:** `bun` установлен в `~/.bun/bin/bun`; при запуске из bash добавлять `export PATH="$HOME/.bun/bin:$PATH"`.
