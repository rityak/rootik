# TODO

Трекер задач проекта **Rootik 2.0** (ветка `reload`).

---

## Завершённые этапы

- [x] **Этап 0 — Подготовка фундамента и среды** (`b43f623`)
- [x] **Этап 1 — Цвета, фон, поверхности и лейаут** (`f96e806`, `docs/plans/01-foundation-color-and-layout.md`)
- [x] **Этап 2 — Типографика, Markdown/Prose, иконки, контент и офлайн-шрифты** (`03e8bb8`, `d44ba72`, `69bd26d`, `docs/plans/02-typography-and-content.md`)
- [x] **Этап 3 — Интерактивные контролы, базовые формы и оконный хром** (`docs/plans/03-controls-and-window-chrome.md`, `Status: Done`, `DEC-013`):
  - Действия: `Button` (`secondary`/`primary`/`soft`/`ghost`/`danger`/`bracket` + `prefix` для `[Route: All]` и `[⇤ Свернуть]`, `loading`, `active`), `IconButton` (обязательный `aria-label`).
  - Навигация: `NavRailContext` (`useNavRail`), `NavItem` (прямой `::before`-индикатор, `rk-sr-only` в свёрнутом состоянии), `NavGroup`.
  - Выбор и переключатели: `SegmentedControl` (семантические тона опций, стрелочная навигация), `Switch` (строгий скруглённый прямоугольник, нативная отправка форм), `Checkbox` (`box` + терминальный `bracket` `[x]` / `[ ]` / `[-]`, `indeterminate`).
  - Формы и фильтрация: `Field`, `Input`, `Textarea`, `Select` (нативный стилизованный), `Slider` (`--rk-slider-pct` + прямоугольный бегунок), `SlashFilter` (`/` префикс, слот `filters`, `Esc`, opt-in `hotkey`).
  - Оконный хром: `WindowControls` (`minimal` по умолчанию, `windows`, `macos`, `auto`, `data-rk-no-drag`).
  - Стенды: `Controls Lab`, обновлённые `Layout Modes Lab` и `Typography Lab`.
  - Пройдены `bun run check`, `bun run build:stories`, `bun run clean`, аудиты `api-architect` + `visual-auditor` и браузерная проверка в Ladle.

---

## Текущий этап: Этап 4 — Оверлеи, структуры данных и SVG-телеметрия (`docs/plans/04-overlays-and-visualization.md`)

- [x] Провести обсуждение дизайна и зафиксировать план в `docs/plans/04-overlays-and-visualization.md` (+ `DEC-014`)
- [ ] Добавить `portalContainer` (`.rk-portal-root`) в `RootikProvider` и написать zero-dep позиционер `src/lib/floating.ts`
- [ ] Реализовать оверлеи: `Modal`, `CommandPalette` (`⌘K`), `Tooltip`, `Popover`, `Menu`, `ToastProvider` + `useToast()` (`src/overlays/`)
- [ ] Реализовать структуры данных: `Tabs`, `Accordion`, композиционную `Table` (`src/data/`)
- [ ] Реализовать SVG-телеметрию: `Sparkline` и многопоточный `AreaChart` с интерактивным кроссхейром (`src/telemetry/`)
- [ ] Написать стили `overlays.css`, `data.css`, `telemetry.css` в `@layer rootik` и обновить `src/styles/styles.css` + `src/index.ts`
- [ ] Собрать стенды `Overlays & Data Lab`, `Telemetry Lab` и финальную витрину `Full App Showcase` в Ladle
- [ ] Провести Stage 4 Checkup (`bun run check`, `build:stories`, `api-architect`, `visual-auditor`, браузерная проверка, чистка `docs/`)
