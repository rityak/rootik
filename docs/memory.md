# Memory (Контекст текущего этапа)

Актуальный рабочий контекст. После Stage 1 Checkup черновые заметки этапа очищены — оставлены только переиспользуемые строительные блоки и ориентиры для следующих этапов.

---

## Активный этап

**Этап 1 завершён (`Status: Done`) → готовность к обсуждению Этапа 2 (Типографика и базовые контент-примитивы)**

- Прошла полная проверка: `bun run check` (`tsc`, `biome`, `vite build`, `tsc build`, `check:dist`), `bun run build:stories`, аудит `api-architect` + `visual-auditor`, визуальная проверка в Ladle через `browser`.
- Бандл Этапа 1: `dist/styles.css` ~25.6 kB (4.68 kB gzip), `dist/index.js` ~33.1 kB (10.08 kB gzip), 0 runtime-зависимостей.

## Переиспользуемые строительные блоки (из Этапа 1)

- **CSS & масштаб (`src/styles/`):**
  - Все стили в `@layer rootik`; `vite.lib.config.ts` сам инжектит CSS-вход при сборке, оставляя `src/index.ts` и `dist/index.d.ts` чистым TS.
  - Сырые каналы `--rk-theme-*` + публичные токены `--rk-bg-*`, `--rk-fg-*`, `--rk-hairline*`, `--rk-primary*`, `--rk-secondary*`, `--rk-tertiary*`, `--rk-success/info/warning/danger*`.
  - Масштабируемые переменные от `--rk-font-size: 13px` + `--rk-scale` + `--rk-density`: `--rk-text-xs..xl`, `--rk-space-1..8`, `--rk-radius-xs..xl`, `--rk-bar-height`, `--rk-row-height`, `--rk-subrow-height`, `--rk-statusbar-height`.
  - Хелперы: `src/lib/cx.ts` (`cx`, `RkStyle`).
- **Тема (`src/theme/`):**
  - `RootikProvider` (`theme`, `mode`, `pureBlack`, `accent`, `clarity="rich" | "minimal"`, `density`, `fontSize`), `useRootikTheme()`, `createTheme()`, `getPresetTheme()`, `themePresets` (`oneDarkNight`, `cobaltMonolith`, `obsidianAmber`), `extractThemeFromImage()`.
- **Фон и поверхности (`src/backdrop/`, `src/primitives/`):**
  - `Backdrop` (`baked` / `animated` / `static` / `image` / `off` + запечённый SVG `FilmGrain`), `DotGrid`.
  - `Surface` (8 материалов с CSS-защитой от двойного блюра `DEC-009`), `Box`, `Stack`, `Grid`, `HairlineGrid` + `HairlineGridItem`, `Divider` (`<hr>`), `ScrollArea`.
- **Каркас (`src/layout/`):**
  - `AppShell` (`chrome="framed" | "flush"`, `windowFrame`, container queries `rk-shell <= 680px`), `TopBar` (`dragRegion`), `NavRail`, `BottomBar`, `SplitPane` + `Pane` (`--rk-split-size`, pointer + keyboard resize), `StatusBar`, `SectionHeader`.

## Заметки на будущие этапы

- **Этап 2 (Типографика и контент):** детально проработать типографическую шкалу, кириллические шрифтовые пары, текстовые компоненты, иконки (`16×16`, `stroke 1.3–1.4`), бейджи (`[RULE:TAG]`) и строки списков.
- **Этап 3 (Контролы и оконный хром):** `WindowControls` (свернуть / развернуть / закрыть под macOS / Windows / minimal для WebView/Tauri/Electron) в связке с `TopBar dragRegion`.
- **Окружение:** `bun` установлен в `~/.bun/bin/bun`; при запуске из bash добавлять `export PATH="$HOME/.bun/bin:$PATH"`.
