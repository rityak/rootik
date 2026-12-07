# TODO

Трекер задач проекта **Rootik 2.0** (ветка `reload`).

---

## Завершённые этапы

- [x] **Этап 0 — Подготовка фундамента и среды** (`b43f623`)
- [x] **Этап 1 — Цвета, фон, поверхности и лейаут** (`f96e806`, `docs/plans/01-foundation-color-and-layout.md`)
- [x] **Этап 2 — Типографика, Markdown/Prose, иконки, контент и офлайн-шрифты** (`docs/plans/02-typography-and-content.md`, `Status: Done`):
  - Типографика (`Text`, `Heading`, `Label`, `Link`, `Code`, `CodeBlock`, `Kbd`, `Blockquote`, `Callout`, `Prose` с `measure="default" | "wide" | "none"`, `h1–h6`, скроллируемыми таблицами, `::selection`, `text-box: trim-both`).
  - Ядро `Icon` / `IconProvider` + опциональный tree-shakeable subpath `rootik/icons` (`@tabler/icons-react`, `optional peerDependency`).
  - Контент-сигналы (`StatusDot`, `Badge` `soft`/`bracket`/`outline`/`solid`, `KeyValue` с `<bdi>` + `wrap`, `ProportionBar`, `List`/`ListRow` + `subrow` + `wrap`, `EmptyState`).
  - Опциональный офлайн-пакет шрифтов **`rootik/fonts.css`**: `Golos Text` (variable `400..900`) + `IBM Plex Mono` (`400/500/600` + нативный `400-italic`), 10 `.woff2` (184 KB, SIL OFL 1.1), Strategy A без синтеза курсива в кириллице.
  - Пройдены `bun run check`, `bun run build:stories`, аудит `api-architect` + `visual-auditor` + 2× `typography-auditor` (`jakubkrehel/skills/better-typography`) и браузерная проверка в Ladle.

---

## Следующий этап: Этап 3 — Интерактивные контролы и оконный хром

- [ ] Провести обсуждение дизайна и зафиксировать план в `docs/plans/03-controls-and-window-chrome.md`
- [ ] Спроектировать и реализовать базовые контролы (`Button`, `IconButton`, `SegmentedControl`, `Switch`, `Input`, `SlashFilter`, `NavItem`)
- [ ] Реализовать текстовые/терминальные интерактивные контролы в скобках (`[x]` / `[ ]` чекбокс/тоггл, `[Route: All]` фильтр-переключатель, `[⇤ Свернуть]` текстовые кнопки-действия)
- [ ] Реализовать `WindowControls` (свернуть / развернуть / закрыть под macOS / Windows / minimal для WebView/Tauri/Electron в связке с `TopBar dragRegion`)
- [ ] Собрать интерактивный стенд `Controls Lab` в Ladle и провести Stage 3 Checkup

---

## Backlog (будущие этапы)

- [ ] **Этап 4 — Сложные паттерны и визуализация:** Command Palette (`⌘K`), модалки, тосты, тултипы/поповеры, таблицы/аккордеоны, SVG-спарклайны и графики телеметрии
