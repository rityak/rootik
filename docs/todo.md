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

## Следующий этап: Этап 4 — Сложные паттерны, оверлеи и визуализация

- [ ] Провести обсуждение дизайна и зафиксировать план в `docs/plans/04-overlays-and-visualization.md`
- [ ] Спроектировать и реализовать слой оверлеев (`Modal` / `Dialog`, `Popover`, `Tooltip`, `Toast`, `CommandPalette` `⌘K`)
- [ ] Спроектировать и реализовать сложные структуры данных (`DataTable` / `Accordion` / `Tabs`)
- [ ] Реализовать SVG-визуализацию и телеметрию (плавные спарклайны, двухпоточные графики `Proxy` / `Direct`, кроссхейр)
- [ ] Собрать интерактивные стенды в Ladle и провести Stage 4 Checkup
