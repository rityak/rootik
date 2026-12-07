# Plan 01 — Foundation: Color System, Backdrop, Surfaces & Layout

- **Status:** Active
- **Branch:** `reload`
- **Stage:** Этап 1 (Bottom-Up Foundation)
- **Decisions:** `DEC-001`..`DEC-010` (`docs/decisions.md`)
- **References:** `docs/reference/aether_tun_ai_ready_design_system_style_guide.md`, `aether_tun_client_ops_vpn_interface.html`, `miray_tun_arc_ide_monolith_vpn_client.html`

---

## 1. Цель этапа (Goal)

Построить фундаментальный слой **Rootik 2.0** — единую систему темизации (OKLCH + Noctalia/M3-роли + runtime-экстракция из картинки), производительный фоновый слой (`Backdrop`), неконфликтующую систему поверхностей (`Surface`) и гибкий тайловый каркас лейаутов (`AppShell` + примитивы).

По завершении этапа на этом фундаменте можно без костылей собрать:
- десктопный WebView-клиент (например, VPN-клиент в стиле `miray_tun` с `framed`-оболочкой, `dragRegion` и рамкой окна);
- веб-панель / ops-дашборд (в стиле `aether_tun` с `flush`-оболочкой и плотной `1px`-сеткой);
- мобильный клиент (с адаптацией `NavRail` + `BottomBar`);
- любой из этих интерфейсов в режиме **Minimalism / High-Clarity** (для слабовидящих и слабых устройств) и с динамическим масштабом шрифта (`11px–18px+`).

## 2. Вне рамок этапа (Non-Goals)

- Интерактивные UI-контролы (кнопки, тумблеры, инпуты, селекты, `WindowControls`, табы, аккордеоны) — это Этапы 2–3.
- Детальная типографическая система (заголовки, текстовые стили, кодовые блоки) — Этап 2 (в Этапе 1 задаём только базу `13px`, `--rk-scale`, `Inter` / `JetBrains Mono` и системные фолбэки).
- Оверлеи (`⌘K` Command Palette, модалки, тосты) и SVG-графики — Этап 4.

---

## 3. Архитектура подсистем

### 3.1. Цветовая система и OKLCH-движок (`src/theme/`)

Единый источник истины — семантические роли в **OKLCH**, вдохновлённые **Noctalia Shell / Material 3**, адаптированные под инженерный dark-first UI.

#### Базовая цветовая математика (`src/theme/color.ts`)
Чистые zero-dep функции конвертации и контраста:
- `srgbToOklch(r, g, b)` / `oklchToSrgb(l, c, h)` / `hexToOklch(hex)` / `formatOklch(oklch, alpha?)`;
- `contrastRatio(fgSrgb, bgSrgb)` и автоматический подбор светлоты `ensureContrastL()` для гарантии читаемости текста (минимум WCAG AA `>= 4.5:1` для `fg-primary`, `>= 3:1` для `fg-secondary`, и повышенный контраст в `clarity="minimal"`).

#### Семантический контракт токенов (`--rk-*`)
1. **Поверхности (строгая лестница тонов):**
   - `--rk-bg-void` — L0 (подложка окна; `#000` в `pureBlack`)
   - `--rk-bg-shell` — L3 (полупрозрачный хром ~`72%` в `rich`; сплошной в `minimal`)
   - `--rk-bg-workspace` — L4 (плотный монолит ~`97%` в `rich`; `100%` в `minimal`)
   - `--rk-bg-surface` — базовая панель внутри рабочей области
   - `--rk-bg-surface-raised` — hover / приподнятая панель / активная строка
   - `--rk-bg-recessed` — углублённый фон (инпуты, подстроки, колодцы графиков)
   - `--rk-bg-statusbar` — L5 (нижняя строка состояния ~`98%`)
   - `--rk-bg-elevated` — L6 (будущие модалки, поповеры, тосты)
2. **Текст (`on-*`):**
   - `--rk-fg-primary`, `--rk-fg-secondary`, `--rk-fg-muted`, `--rk-fg-disabled`
3. **Волосяные границы (тонко подкрашиваются в оттенок базы):**
   - `--rk-hairline`, `--rk-hairline-subtle`, `--rk-hairline-strong`
4. **3 группы акцентов (Noctalia / M3):**
   - `--rk-primary`, `--rk-on-primary`, `--rk-primary-container`, `--rk-on-primary-container`, `--rk-primary-border`
   - `--rk-secondary`, `--rk-on-secondary`, `--rk-secondary-container`, `--rk-on-secondary-container`
   - `--rk-tertiary`, `--rk-on-tertiary`, `--rk-tertiary-container`, `--rk-on-tertiary-container`
5. **Статусы:**
   - `--rk-success`, `--rk-success-container`, `--rk-on-success-container`
   - `--rk-info`, `--rk-info-container`, `--rk-on-info-container`
   - `--rk-warning`, `--rk-warning-container`, `--rk-on-warning-container`
   - `--rk-danger`, `--rk-danger-container`, `--rk-on-danger-container`
6. **Атмосфера / туман:**
   - `--rk-mist-1`, `--rk-mist-2`, `--rk-mist-3` (автоматически берутся из `primary`, `secondary`, `tertiary` или переопределяются пресетом)
   - `--rk-shell-blur` (`22px`), `--rk-shell-saturate` (`130%`) — автоматически обнуляются при `data-rk-clarity="minimal"` и `prefers-reduced-transparency: reduce`.

#### Встроенные пресеты (`src/theme/presets.ts`)
- **`oneDarkNight` (дефолт):** адаптация *One Dark Pro Night Flat* (`workspace #16191d`, `void #0e1013`, `recessed #121519`, `raised #1c2026`, `elevated #21262e`, текст `#d7dce4 / #abb2bf / #636b78`, акценты `#61afef` / `#56b6c2` / `#c678dd`, статусы `#98c379` / `#e5c07b` / `#e05561`).
- **`cobaltMonolith`:** холодный сине-графитовый пресет по мотивам `miray_tun` (cyan `#38bdf8` + indigo `#6366f1`, подкрашенные голубым hairlines).
- **`obsidianAmber`:** нейтральный обсидиан по мотивам `aether_tun` (amber `#e5a93c` + нейтральные белые hairlines).
- Каждый пресет и `createTheme(seed, options)` поддерживает:
  - `mode: "dark" | "light"`
  - `pureBlack?: boolean` (OLED-чёрный фон в dark-режиме, как в Noctalia Shell)
  - `accent?: string` (быстрая смена Space/акцента без пересоздания всей базы).

#### Runtime-экстрактор темы из картинки (`src/theme/extract.ts`)
- `extractThemeFromImage(source: HTMLImageElement | ImageBitmap | Blob | string, options?: ExtractThemeOptions): Promise<RootikTheme>`
- Алгоритм (zero-dep):
  1. Загрузка и даунсемплинг изображения на offscreen `<canvas>` `64×64` (`4096` пикселей — выполняется за `< 3ms`).
  2. Перевод пикселей в OKLCH, фильтрация шумовых/экстремально тёмных и выбеленных пикселей.
  3. Гистограмма по оттенкам (hue buckets, 24–36 секторов) + взвешивание по хроматичности и площади → выбор доминантного `primary`, гармонично разнесённого `secondary` (≥30° по hue) и `tertiary`, плюс мягкий neutral hue/chroma для базы (ограниченный по `C <= 0.018`, чтобы фон не становился кислотным).
  4. Прогон через `createTheme()` с гарантией контраста текста и границ.

#### Провайдер и хук (`src/theme/rootik-provider.tsx`)
- `<RootikProvider>` принимает:
  - `theme?: RootikPresetName | RootikTheme` (по умолчанию `"oneDarkNight"`)
  - `mode?: "dark" | "light"`
  - `pureBlack?: boolean`
  - `clarity?: "rich" | "minimal"` (уважает системные `prefers-reduced-motion` / `prefers-reduced-transparency` при `clarity="auto"` или явном переопределении)
  - `fontSize?: number | string` (по умолчанию `13`, задаёт `--rk-font-size` и `--rk-scale`)
  - `density?: "compact" | "default" | "comfortable"`
- Экспортирует `useRootikTheme()` для динамического переключения темы, пресета, акцента/Space, `clarity`, `fontSize` или загрузки картинки в рантайме.

---

### 3.2. Масштабируемая типографическая база и ритм (`src/styles/tokens.css`, `src/styles/base.css`)

- Внутри `.rk-root`:
  - `--rk-font-size: 13px;`
  - `--rk-scale: calc(var(--rk-font-size) / 13px);` (или `em`-токены, производные от `--rk-font-size`, чтобы не зависеть от внешнего `html { font-size }`)
  - `--rk-space-1`..`--rk-space-8`, `--rk-radius-xs`..`--rk-radius-xl`, `--rk-bar-height`, `--rk-statusbar-height`, `--rk-row-height`, `--rk-subrow-height` — все вычисляются пропорционально `--rk-font-size`!
  - `--rk-hairline-width: 1px;` (линии всегда остаются чёткими `1px`).
  - `--rk-font-sans`: `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI Variable", "Segoe UI", "Noto Sans", "Ubuntu", "Cantarell", system-ui, sans-serif`
  - `--rk-font-mono`: `"JetBrains Mono", ui-monospace, "SF Mono", "Cascadia Code", "Segoe UI Mono", "Noto Sans Mono", "Ubuntu Mono", monospace`
  - Утилита/атрибут `data-rk-tabular` (`font-variant-numeric: tabular-nums`) и стандартные переходы `--rk-dur-fast: 135ms` (`0ms` в `minimal` и при `prefers-reduced-motion`).

---

### 3.3. Производительный фон и атмосфера (`src/backdrop/`)

- **`<Backdrop>`:**
  - `mode?: "animated" | "baked" | "static" | "image" | "off"` (дефолт `"baked"` или `"animated"`)
  - `intensity?: "soft" | "vivid"` (дефолт `"soft"`)
  - `grain?: boolean` (дефолт `true` в `rich`, авто-выключен в `minimal`)
  - `imageSrc?: string` (для `mode="image"`, мягкий `object-fit: cover` + защитный scrim, чтобы текст поверх `shell` всегда оставался читаемым)
  - **Реализация `<canvas>` для `animated` и `baked`:**
    - Внутренний размер буфера ограничен (`max 320×200`, с сохранением пропорций контейнера) + CSS `width: 100%; height: 100%` (аппаратный bilinear upscale убирает бандинг и экономит 30–60× GPU).
    - 12-стоповые нелинейные градиенты (`EASED_STOPS`), `globalCompositeOperation = "screen"`, 9–11 сфер в цветах `--rk-mist-1/2/3` (читаются из computed styles при смене темы!).
    - В `animated`: троттлинг ~24–30fps + пауза при `document.hidden` и `prefers-reduced-motion`.
    - В `baked`: 1 кадр при монтировании / смене темы / смене `intensity` → 0% CPU.
  - **Запечённый `FilmGrain`:** статический `data:image/svg+xml` (`feTurbulence` в CSS `background-image`, `opacity: 0.03`, `pointer-events: none`) — никогда не анимируется.
  - При `clarity="minimal"` весь туман, `image`, и `grain` автоматически скрываются, остаётся чистый `--rk-bg-void`.
- **`<DotGrid>`:** лёгкий контейнер с `16px` технической точечной сеткой (`radial-gradient` на `--rk-hairline`), автоматически приглушается/убирается в `minimal`.

---

### 3.4. Поверхности и строительные блоки (`src/primitives/`)

- **`<Surface>`:**
  - `material?: "void" | "shell" | "workspace" | "surface" | "raised" | "recessed" | "statusbar" | "elevated"`
  - `border?: boolean | "top" | "bottom" | "left" | "right" | "x" | "y"`
  - `radius?: "none" | "xs" | "sm" | "md" | "lg"`
  - `padding?: "none" | "xs" | "sm" | "md" | "lg"`
  - **Защита от двойного блюра в CSS:** `[data-rk-surface="shell"] [data-rk-surface="shell"]` и `[data-rk-surface="workspace"] [data-rk-surface="shell"]` сбрасывают `backdrop-filter: none` и используют безопасный ступенчатый тон, чтобы никогда не получалась «мутная каша».
- **`<Box>`:** базовый блок-обёртка с токенами `padding`, `border`, `radius`, `overflow`, `as` (полиморфный тег).
- **`<Stack>`:** flex-примитив (`direction`, `gap`, `align`, `justify`, `wrap`, `inline`).
- **`<Grid>`:** CSS Grid-примитив (`columns`, `minColWidth`, `gap`, `align`).
- **`<HairlineGrid>`:** фирменная монолитная сетка (`gap: 1px` поверх `background: var(--rk-hairline)`, внутренние ячейки с `border-radius: 0` и фоном `--rk-bg-surface`, опциональный `HairlineGrid.Item` с `active` и `inset 2px` полоской акцента).
- **`<Divider>`:** волосяная линия `1px` (`orientation="horizontal" | "vertical"`, `tone="default" | "subtle" | "strong"`).
- **`<ScrollArea>`:** контейнер с тонким скроллбаром в цветах темы (`scrollbar-width: thin` + `::-webkit-scrollbar`).

---

### 3.5. Каркас приложений (`src/layout/`)

- **`<AppShell>`:**
  - `chrome?: "framed" | "flush"` (по умолчанию `"framed"`)
  - `windowFrame?: boolean` (внешняя `1px`-рамка + скругление для десктопных WebView-окон в Tauri/Electron)
  - `backdrop?: ReactNode` (или встроенный слот для `<Backdrop>`)
  - Слоты через композицию или именованные субкомпоненты: `TopBar`, `NavRail`, `Main` (монолит), `BottomBar`, `StatusBar`.
  - **Адаптивность:** через CSS `@container` (container queries на самом `AppShell`!) — при узкой ширине (`< 680px`) `NavRail` может сворачиваться или скрываться в пользу `BottomBar`, а `SplitPane` складывается вертикально или переключается между master и detail, что позволяет собирать и десктопный, и мобильный клиент из одного каркаса!
- **`<TopBar>`:** высота масштабируется от `--rk-font-size` (база `36px` в `framed`, `44px` в `flush`), слоты `start` / `center` / `end`, проп `dragRegion?: boolean` (`-webkit-app-region: drag` с автоматическим `no-drag` на интерактивных элементах внутри!).
- **`<NavRail>`:** сворачиваемая боковая навигация (`collapsed`, `defaultCollapsed`, `onCollapsedChange`, `expandedWidth`, `collapsedWidth`), плавный переход ширины (`170ms cubic-bezier`, `0ms` в `minimal`), слоты `header`, `children`, `footer`.
- **`<BottomBar>`:** компактная нижняя навигация с `1px` верхней линией и поддержкой `env(safe-area-inset-bottom)` для мобильного клиента / узких экранов.
- **`<SplitPane>` и `<Pane>`:** тайловое разделение на 2+ панелей через `1px` hairline (`direction="horizontal" | "vertical"`, `resizable?: boolean` с интерактивным pointer-drag разделителем `1px` и широкой невидимой hit-area `7px`, `minSize` / `maxSize` / `defaultSize` / `onSizeChange`).
- **`<StatusBar>`:** нижняя строка состояния (`24px` при `13px` шрифте), `tabular-nums`, `98%` непрозрачности, слоты `start` / `end`.
- **`<SectionHeader>`:** компактная шапка панели / полоса фильтров (`border-bottom: 1px solid var(--rk-hairline)`), слоты `start` / `end`.

---

## 4. Структура файлов (`src/`)

```text
src/
├── index.ts                          # Публичные экспорты библиотеки + импорт styles.css
├── lib/
│   └── cx.ts                         # Минимальная утилита склейки className
├── styles/
│   ├── styles.css                    # Единая точка входа (@layer rootik + импорты)
│   ├── tokens.css                    # Дефолтные токены (One Dark Night), шкалы, --rk-scale
│   └── base.css                      # Reset внутри .rk-root, scrollbars, clarity=minimal, a11y media
├── theme/
│   ├── types.ts                      # Типы RootikTheme, RootikPresetName, ClarityMode и т.д.
│   ├── color.ts                      # OKLCH/sRGB математика и расчёт контраста
│   ├── presets.ts                    # oneDarkNight, cobaltMonolith, obsidianAmber + createTheme()
│   ├── extract.ts                    # extractThemeFromImage() (canvas 64×64 → OKLCH тема)
│   └── rootik-provider.tsx           # RootikProvider + useRootikTheme()
├── backdrop/
│   ├── backdrop.css
│   ├── backdrop.tsx                  # Backdrop (animated / baked / static / image / off + FilmGrain)
│   ├── dot-grid.css
│   └── dot-grid.tsx                  # DotGrid
├── primitives/
│   ├── surface.css / surface.tsx     # Surface (лестница материалов + запрет двойного блюра)
│   ├── layout-blocks.css             # Box, Stack, Grid, Divider, ScrollArea
│   ├── box.tsx
│   ├── stack.tsx
│   ├── grid.tsx
│   ├── hairline-grid.css / hairline-grid.tsx
│   ├── divider.tsx
│   └── scroll-area.tsx
├── layout/
│   ├── app-shell.css / app-shell.tsx # AppShell (framed | flush, windowFrame, container queries)
│   ├── top-bar.tsx                   # TopBar (start/center/end + dragRegion)
│   ├── nav-rail.tsx                  # NavRail (expanded ↔ collapsed)
│   ├── bottom-bar.tsx                # BottomBar (mobile / compact nav)
│   ├── split-pane.css / split-pane.tsx # SplitPane + Pane (1px hairline + pointer resize)
│   ├── status-bar.tsx                # StatusBar (24px tabular-nums)
│   └── section-header.tsx            # SectionHeader
└── stories/
    ├── overview.stories.tsx          # Обзор фундамента Rootik 2.0
    ├── theme-lab.stories.tsx         # Theme & Wallpaper Lab (загрузка картинки, пресеты, minimal, fontSize)
    ├── surfaces-lab.stories.tsx      # Матрица поверхностей, проверка запрета двойного блюра, DotGrid, HairlineGrid
    └── layout-lab.stories.tsx        # Framed (VPN client) vs Flush (Ops panel) vs Mobile (BottomBar) + SplitPane resize
```

---

## 5. План реализации по шагам (порядок внутри Этапа 1)

1. **Шаг 1.1 — Базовые CSS-токены и масштаб (`src/styles/`, `src/lib/cx.ts`):** `@layer rootik`, дефолтная палитра *One Dark Pro Night Flat*, `--rk-font-size` (`13px`) + `--rk-scale`, `clarity="minimal"` и `@media (prefers-reduced-*)`.
2. **Шаг 1.2 — OKLCH-движок, пресеты, `extractThemeFromImage` и `RootikProvider` (`src/theme/`):** генератор тем (`dark` / `light` / `pureBlack`), 3 пресета, runtime-экстракция из картинки, контекст и хук.
3. **Шаг 1.3 — `Backdrop` и `DotGrid` (`src/backdrop/`):** low-res 12-стоповый `<canvas>` (`animated` / `baked`), `static` CSS, `image` обои, запечённый SVG `FilmGrain`, `DotGrid`.
4. **Шаг 1.4 — Поверхности и строительные блоки (`src/primitives/`):** `Surface` (с защитой от двойного блюра), `Box`, `Stack`, `Grid`, `HairlineGrid`, `Divider`, `ScrollArea`.
5. **Шаг 1.5 — Каркас приложений (`src/layout/`):** `AppShell` (`framed` / `flush` / `windowFrame`), `TopBar` (`dragRegion`), `NavRail`, `BottomBar`, `SplitPane` + `Pane` (с ресайзом), `StatusBar`, `SectionHeader`.
6. **Шаг 1.6 — Публичные экспорты и стенды в Ladle (`src/index.ts`, `.ladle/`, `src/stories/`):** подключить `Inter` и `JetBrains Mono` в Ladle, собрать `Theme & Wallpaper Lab`, `Surfaces Lab` и `Layout Lab`.
7. **Шаг 1.7 — Stage Checkup:** проверка сборки (`bun run check` + `bun run build:stories`), аудит через `visual-auditor` и `api-architect`, ревизия `docs/` через `docs-steward`, закрытие Этапа 1.

---

## 6. Критерии приёмки (Verification Criteria)

- `bun run check` (`typecheck`, `biome`, `vite build`, `tsc`, `check:dist`) и `bun run build:stories` проходят с 0 ошибок (после синхронизации окружения с `bun`).
- Переключение `oneDarkNight` / `cobaltMonolith` / `obsidianAmber` / `light` / `pureBlack` и загрузка произвольной картинки в `Theme Lab` мгновенно перестраивает всю палитру и туман без потери читаемости текста.
- Включение `clarity="minimal"` полностью убирает анимации, туман, градиенты, `grain` и `backdrop-filter`, оставляя чёткие контрастные границы.
- Изменение `fontSize` в диапазоне `11px–18px` пропорционально масштабирует панели, сетку и строки без обрезания и наложений.
- Вложение `Surface` внутрь `Surface` не создаёт двойного блюра и грязного затемнения.
- `AppShell` чисто работает в режимах `framed` (VPN-окно), `flush` (веб-панель) и на узком мобильном экране (`BottomBar`).
- В `dist/` попадают только чистые `index.js`, `index.d.ts`, `styles.css`, при `0` runtime-зависимостей.
