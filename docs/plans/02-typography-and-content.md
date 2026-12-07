# Plan 02 — Typography, Markdown Prose, Icons & Content Primitives

- **Status:** Active
- **Branch:** `reload`
- **Stage:** Этап 2 (Information & Visual Language Layer)
- **Decisions:** `DEC-001`..`DEC-012` (`docs/decisions.md`)
- **Depends on:** Этап 1 (`docs/plans/01-foundation-color-and-layout.md`, `Status: Done`)

---

## 1. Цель этапа (Goal)

Построить полноценный слой типографики, Markdown-разметки (`Prose`), векторной иконографии (ядро `<Icon>` + опциональный адаптер `rootik/icons` для `@tabler/icons-react`) и структурных примитивов отображения данных (`StatusDot`, `Badge`, `KeyValue`, `ProportionBar`, `List`/`ListRow`, `EmptyState`).

По завершении этапа можно наполнять каркас Этапа 1 реальным читаемым контентом, документацией из Markdown, списками узлов/процессов, метриками и иконками, а в Ladle сравнить кириллические шрифтовые пары (`Golos Text` / `Onest` / `Inter` × `JetBrains Mono` / `IBM Plex Mono`) перед упаковкой выбранной пары в `rootik/fonts.css`.

## 2. Вне рамок этапа (Non-Goals)

- Интерактивные контролы (`Button`, `Switch`, `SegmentedControl`, `Input`, `SlashFilter`, текстовые `[x]`/`[ ]` переключатели, `WindowControls`) — Этап 3.
- Оверлеи (`⌘K` Command Palette, модалки, тосты, тултипы) и SVG-графики/спарклайны — Этап 4.
- Упаковка финальных `.woff2` файлов в `rootik/fonts.css` — выполняется отдельным коротким шагом сразу после того, как пользователь выберет лучшую пару в `Font Pairing Lab`.

---

## 3. Архитектура подсистем

### 3.1. Типографика и Markdown-разметка (`src/typography/`)

Все размеры и отступы масштабируются от `--rk-font-size` (`13px`) и поддерживают `clarity="minimal"`.

- **`Text`:**
  - `as?: "span" | "p" | "div" | "strong" | "em" | "small"` (дефолт `"span"`)
  - `size?: "xs" | "sm" | "md" | "lg" | "xl"`
  - `tone?: "primary" | "secondary" | "muted" | "accent" | "success" | "info" | "warning" | "danger"`
  - `weight?: "normal" | "medium" | "semibold"`
  - `mono?: boolean`, `tabular?: boolean`, `uppercase?: boolean`, `truncate?: boolean`
- **`Heading`:**
  - `level?: 1 | 2 | 3 | 4` (рендерит семантический `h1..h4`, можно переопределить визуальный размер через `size`)
  - `tone?: "primary" | "secondary"`, `mono?: boolean`, `truncate?: boolean`
  - Инженерный компактный масштаб (без огромных маркетинговых отступов): `h1 ~1.38em`, `h2 ~1.18em`, `h3 ~1.05em`, `h4 ~0.95em`.
- **`Label`:**
  - `as?: "span" | "label"` (для подписей секций и будущих форм)
  - Компактный моноширинный верхнерегистровый стиль (`letter-spacing: 0.08em`, `color: var(--rk-fg-muted)`), опционально `tone` и `required`.
- **`Link`:**
  - Нативный `<a>` с чётким `1px` подчёркиванием (`text-underline-offset: 0.2em`), `tone?: "accent" | "primary" | "muted"`, `underline?: "hover" | "always" | "none"`, `external?: boolean`.
- **`Code`:**
  - Инлайн-код (`<code>`): моноширинный, `recessed`-подложка, `1px` `hairline`, `radius-xs`, `0.9em` размер.
- **`CodeBlock`:**
  - Монолитный блок кода с опциональной шапкой (`title` / `language` / `actions`), опциональной нумерацией строк (`showLineNumbers` с `tabular-nums`), горизонтальным `ScrollArea`, `1px`-рамкой и `recessed`-фоном. Совместим с внешними подсветчиками (Shiki/Prism) через `children`.
- **`Kbd`:**
  - Клавиши шорткатов (`⌘K`, `Ctrl+B`, `ESC`, `1–4`): `<kbd>`, моноширинный `xs`, `1px` `hairline`, `radius-xs`, тонкий нижний скос/тень (убирается в `minimal`).
- **`Blockquote`:**
  - Семантический `<blockquote>` с `2px` левой акцентной полоской (`--rk-primary` или `tone`), мягкой подложкой и опциональным `cite` / `author`.
- **`Callout`:**
  - Информационный блок для документации и Markdown (`tone?: "note" | "info" | "success" | "warning" | "danger"`), слоты `title`, `icon`, `children`, `2px` левая полоска + `1px` hairline, без тяжёлых теней.
- **`Prose`:**
  - Контейнер `.rk-prose` для готового HTML из Markdown-парсеров (`react-markdown`, `marked`, `MDX`): стилизует `h1–h4`, `p`, `a`, `strong`, `em`, `del`, `ul`, `ol`, `li`, чекбоксы task-lists, `blockquote`, `pre`, `code`, `hr`, `table` (монолитная `1px`-таблица с `recessed`-шапкой и `tabular-nums`), `img`.

### 3.2. Система иконок и опциональный адаптер `@tabler/icons-react` (`src/icons/`)

- **Ядро (`src/icons/icon.tsx`, экспортируется из `rootik`):**
  - `IconProvider` + `useRootikIcons()` — задаёт глобальные дефолты (`size`, `strokeWidth: 1.45`).
  - `Icon` — унифицированная обёртка для любого SVG/ReactNode (`size?: "xs" | "sm" | "md" | "lg" | number | string`, `tone?: "inherit" | "primary" | "secondary" | "muted" | "accent" | "success" | "info" | "warning" | "danger"`, `label?: string` для `role="img"` или `aria-hidden="true"` по умолчанию).
  - Крошечные внутренние структурные иконки (`src/icons/structural.tsx`) — только для собственных нужд кита (без раздувания бандла).
- **Опциональный subpath-адаптер (`src/icons/index.ts` → `rootik/icons`):**
  - `@tabler/icons-react` объявлен как optional peerDependency (`"peerDependenciesMeta": { "@tabler/icons-react": { "optional": true } }`) и external в `vite.lib.config.ts`.
  - Экспортирует:
    - `TablerIcon` (или `createTablerIcon` / `withRootikIcon` — обёртка любого Tabler-компонента с дефолтами Rootik `size` в `em`, `stroke={1.45}`, `tone`, `IconProvider`);
    - `TablerIconProvider` / `ROOTIK_ICON_DEFAULTS` (единый конфиг `stroke: 1.45`);
    - курируемый набор часто используемых алиасов-реэкспортов с преднастроенным стилем Rootik (навигация, статус, сеть, терминал, настройки, поиск, окно, копирование, тема — полностью tree-shakeable).

### 3.3. Контент-сигналы и микро-данные (`src/content/`)

- **`StatusDot`:**
  - `tone?: "success" | "info" | "warning" | "danger" | "accent" | "muted"`
  - `size?: "sm" | "md" | "lg"`
  - `pulse?: boolean` (автоматически отключается при `clarity="minimal"` и `prefers-reduced-motion: reduce`)
  - `label?: string` (доступное имя при наличии)
- **`Badge`:**
  - `variant?: "soft" | "bracket" | "outline" | "solid"`
  - `tone?: "neutral" | "accent" | "secondary" | "tertiary" | "success" | "info" | "warning" | "danger"`
  - `size?: "xs" | "sm" | "md"`
  - `variant="bracket"` рендерит фирменные инженерные скобки `[...]` через `::before`/`::after` (не мешает копированию текста при выделении, выглядит как `[RULE:AI]`, `[Route: All]`).
- **`KeyValue`:**
  - Компактная пара «ключ → значение» (`label`, `value`, `orientation?: "horizontal" | "vertical"`, `monoValue?: boolean`, `tabular?: boolean`, `tone`).
- **`ProportionBar`:**
  - Пропорциональный микро-бар (`segments: readonly { id: string; value: number; tone: ...; label?: string }[]`, `size?: "xs" | "sm" | "md"`, `width?: number | string`), чистый CSS flex/OKLCH, `role="img"` с `aria-label`.
- **`List` и `ListRow`:**
  - `List` (`bordered?: boolean`) + `ListRow` (`variant?: "default" | "subrow"`, `active?: boolean`, `leading`, `title`, `description`, `meta`, `trailing`, `onClick` — семантический `<button>` если кликабельный, иначе `<div>`, `0px` радиус, `1px` `hairline-subtle` снизу, `inset 2px` полоска акцента при `active`).
- **`EmptyState`:**
  - Компактная заглушка (`icon`, `title`, `description`, `action`, `dotGrid?: boolean`).

---

## 4. Структура файлов

```text
src/
├── icons/
│   ├── icon.css
│   ├── icon.tsx                      # Icon, IconProvider, useRootikIcons (в ядре rootik)
│   └── index.ts                      # Опциональная точка входа rootik/icons (@tabler/icons-react адаптер)
├── typography/
│   ├── typography.css                # Text, Heading, Label, Link, Code, CodeBlock, Kbd, Blockquote, Callout
│   ├── prose.css                     # .rk-prose (Markdown HTML styling)
│   ├── text.tsx                      # Text, Heading, Label, Link
│   ├── code.tsx                      # Code, CodeBlock, Kbd
│   ├── callout.tsx                   # Blockquote, Callout
│   └── prose.tsx                     # Prose
├── content/
│   ├── content.css                   # StatusDot, Badge, KeyValue, ProportionBar, List/ListRow, EmptyState
│   ├── status-dot.tsx
│   ├── badge.tsx
│   ├── key-value.tsx
│   ├── proportion-bar.tsx
│   ├── list.tsx
│   └── empty-state.tsx
└── stories/
    ├── typography-lab.stories.tsx    # Font Pairing Lab (Golos / Onest / Inter × JetBrains / IBM Plex Mono) + Prose Markdown
    └── content-lab.stories.tsx       # Icons (Tabler), Badges ([RULE:AI]), StatusDots, ListRow/Subrow, KeyValue, ProportionBar, EmptyState
```

---

## 5. Критерии приёмки

- `bun run check` (`tsc`, `biome`, `vite build`, `tsc -p tsconfig.build.json`, `check:dist`) и `bun run build:stories` проходят с 0 ошибок.
- `dist/` содержит `index.js`, `index.d.ts`, `icons/index.js`, `icons/index.d.ts`, `styles.css`; `@tabler/icons-react` остаётся external (не бандлится в `dist/`), а в `.d.ts` нет `.css`-импортов.
- Все компоненты масштабируются от `--rk-font-size` (`11px–18px`), чисто работают в `dark`, `light`, `pureBlack` и `clarity="minimal"`.
- В `Typography Lab` можно вживую переключать все 6 комбинаций кириллических шрифтов (3 Sans × 2 Mono) на реальном Markdown, таблицах, коде и интерфейсных блоках.
- Пройден аудит `api-architect` + `visual-auditor` и визуальная проверка новых стендов в Ladle через `browser`.
