# TODO

Трекер задач проекта **Rootik 2.0** (ветка `reload`).

---

## Завершённые этапы

- [x] **Этап 0 — Подготовка фундамента и среды** (`b43f623`)
- [x] **Этап 1 — Цвета, фон, поверхности и лейаут** (`f96e806`, `docs/plans/01-foundation-color-and-layout.md`)

---

## Текущий этап: Этап 2 — Типографика, Markdown/Prose, иконки и контент (`docs/plans/02-typography-and-content.md`)

### 2.1. Инфраструктура опциональных расширений (`rootik/icons`)
- [x] Добавить `@tabler/icons-react` в `devDependencies` и optional `peerDependencies` (`peerDependenciesMeta.optional: true`)
- [x] Обновить `vite.lib.config.ts`, `tsconfig.build.json`, `package.json` (`exports["./icons"]`) и `scripts/check-dist.ts` под multi-entry сборку с внешним `@tabler/icons-react` и проверкой границ `.d.ts`

### 2.2. Типографика и Markdown `Prose` (`src/typography/`)
- [x] Реализовать `typography.css` и `prose.css` в `@layer rootik` (масштаб от `--rk-font-size`, WCAG AA контраст, `clarity="minimal"` и `prefers-reduced-transparency`)
- [x] Реализовать `Text`, `Heading`, `Label`, `Link` (`src/typography/text.tsx`)
- [x] Реализовать `Code`, `CodeBlock`, `Kbd` (`src/typography/code.tsx`)
- [x] Реализовать `Blockquote`, `Callout` (`src/typography/callout.tsx`)
- [x] Реализовать `Prose` (`src/typography/prose.tsx`) для стилизации HTML из Markdown-парсеров

### 2.3. Иконки и контент-сигналы (`src/icons/`, `src/content/`)
- [x] Реализовать ядро `Icon` + `IconProvider` + `useRootikIcons` (`src/icons/icon.tsx`, `icon.css`)
- [x] Реализовать опциональный tree-shakeable адаптер `rootik/icons` под `@tabler/icons-react` (`src/icons/tabler.tsx`, `index.ts` с `/*#__PURE__*/`)
- [x] Реализовать `StatusDot`, `Badge` (`soft`/`bracket`/`outline`/`solid`), `KeyValue`, `ProportionBar`, `List`/`ListRow`, `EmptyState` (`src/content/`)

### 2.4. Экспорты, стенды Ladle и аудит
- [x] Обновить `src/index.ts`, `src/styles/styles.css` и подключить сравнительные кириллические шрифты в `.ladle/ladle.css`
- [x] Сделать `src/stories/typography-lab.stories.tsx` (Font Pairing Lab 3×2 + Markdown `Prose`) и `src/stories/content-lab.stories.tsx`
- [x] Прогнать `bun run check`, `bun run build:stories`, аудит `api-architect` + `visual-auditor` и визуальную проверку в Ladle через `browser`

### 2.5. Финализация шрифтовой пары и Stage 2 Checkup
- [ ] Выбрать с пользователем финальную шрифтовую пару в `Typography Lab` (`Golos Text` / `Onest` / `Inter` × `JetBrains Mono` / `IBM Plex Mono`)
- [ ] Упаковать локальные `.woff2` в опциональный subpath `rootik/fonts.css` (`DEC-011`)
- [ ] Закрыть Stage 2 Checkup (`docs/plans/02-typography-and-content.md` → `Status: Done`, проредить `docs/memory.md`)

---

## Backlog (будущие этапы)

- [ ] **Этап 3 — Интерактивные контролы и оконный хром:**
  - `Button`, `IconButton`, `SegmentedControl`, `Switch`, `Input`, `SlashFilter`, `NavItem`
  - **Текстовые/терминальные контролы в скобках:** `[x]` / `[ ]` (текстовый чекбокс/тоггл выделения), `[Route: All]` (кнопка-фильтр в скобках), `[⇤ Свернуть]` (текстовые кнопки-действия в code-style)
  - `WindowControls` (свернуть / развернуть / закрыть под macOS / Windows / minimal для WebView-окон)
- [ ] **Этап 4 — Сложные паттерны и визуализация:** Command Palette (`⌘K`), модалки, тосты, таблицы/аккордеоны, SVG-спарклайны и графики телеметрии
