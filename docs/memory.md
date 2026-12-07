# Memory (Контекст текущего этапа)

Актуальный рабочий контекст. После Stage 2 Checkup черновые заметки очищены — оставлены только переиспользуемые строительные блоки и ориентиры для Этапа 3.

---

## Активный этап

**Этап 2 завершён (`Status: Done`) → готовность к обсуждению Этапа 3 (Интерактивные контролы и оконный хром)**

- Бандл после Этапа 2: `dist/styles.css` ~51.8 kB (8.34 kB gzip, 0 `@font-face`), `dist/index.js` ~45.6 kB (12.61 kB gzip, 0 `@tabler/icons-react`), `dist/icons/index.js` ~2.7 kB (1.05 kB gzip, external Tabler + `/*#__PURE__*/`), `dist/fonts.css` + 10 `.woff2` (184 KB, SIL OFL 1.1).
- Ladle dev-сервер работает на `http://localhost:61000/` (6 стендов: `Overview`, `Theme Wallpaper Lab`, `Surfaces Lab`, `Layout Modes Lab`, `Typography Lab`, `Content Lab`).

## Переиспользуемые строительные блоки (Этапы 1–2)

- **Токены и CSS (`src/styles/`, `src/fonts/`):**
  - `@layer rootik`, сырые каналы `--rk-theme-*` + публичные токены `--rk-bg-*`, `--rk-fg-*`, `--rk-hairline*`, `--rk-primary*`, `--rk-secondary*`, `--rk-tertiary*`, `--rk-success/info/warning/danger*` (включая `--rk-on-*` для всех статусов).
  - Шкала от `--rk-font-size: 0.8125rem` (`13px`) + `--rk-scale` + `--rk-density`, полы `--rk-text-xs >= 11px` / `--rk-text-sm >= 12px`, `--rk-heading-1..4`, `--rk-prose-measure: 58ch`, `--rk-tracking-upper: 0.05em`, iOS `16px` input guard, `::selection`.
  - Опциональные шрифты `rootik/fonts.css` (`Golos Text` variable + `IBM Plex Mono` 400/500/600 + 400-italic, Strategy A без синтеза курсива).
  - Хелперы: `src/lib/cx.ts` (`cx`, `RkStyle`).
- **Тема (`src/theme/`):** `RootikProvider`, `useRootikTheme()`, `createTheme()`, `getPresetTheme()`, `themePresets` (`oneDarkNight`, `cobaltMonolith`, `obsidianAmber`), `extractThemeFromImage()`.
- **Фон и поверхности (`src/backdrop/`, `src/primitives/`):** `Backdrop` (5 режимов + запечённый SVG `FilmGrain`), `DotGrid`, `Surface` (8 материалов + single-blur guard `DEC-009`), `Box`, `Stack`, `Grid`, `HairlineGrid` + `HairlineGridItem`, `Divider`, `ScrollArea`.
- **Каркас (`src/layout/`):** `AppShell` (`framed` | `flush`, `windowFrame`, container queries `rk-shell <= 680px`), `TopBar` (`dragRegion`), `NavRail`, `BottomBar`, `SplitPane` + `Pane`, `StatusBar`, `SectionHeader`.
- **Типографика и Markdown (`src/typography/`):** `Text`, `Heading`, `Label`, `Link`, `Code`, `CodeBlock`, `Kbd`, `Blockquote`, `Callout`, `Prose` (`measure="default" | "wide" | "none"`).
- **Иконки (`src/icons/`):** ядро `Icon` + `IconProvider` + `useRootikIcons()`; опциональный `rootik/icons` (`TablerIcon`, `withRootikIcon`, 28 `/*#__PURE__*/` алиасов над `@tabler/icons-react`).
- **Контент-сигналы (`src/content/`):** `StatusDot`, `Badge` (`soft` / `bracket` / `outline` / `solid`), `KeyValue` (`<bdi>`, `wrap`), `ProportionBar`, `List` + `ListRow` (`subrow`, `wrap`), `EmptyState`.

## Обязательные пункты для Этапа 3 (НЕ ЗАБЫТЬ!)

- **Текстовые/терминальные интерактивные контролы в скобках:** `[x]` / `[ ]` (текстовый чекбокс/тоггл выделения), `[Route: All]` (кнопка-фильтр в скобках), `[⇤ Свернуть]` (текстовые кнопки-действия в code-style).
- **Навигация (`NavItem`) и контролы:** прямой `::before`-индикатор (`width: 2.5px`, `height: 56%`, `border-radius: 999px`, без `inset` на скруглении) и оптическое выравнивание подписей с иконками через `text-box: trim-both cap alphabetic`.
- **Оконный хром (`WindowControls`):** свернуть / развернуть / закрыть (пресеты macOS / Windows / minimal) для WebView/Tauri/Electron в связке с `TopBar dragRegion`.
- **Окружение:** `bun` установлен в `~/.bun/bin/bun`; при запуске из bash добавлять `export PATH="$HOME/.bun/bin:$PATH"`.
