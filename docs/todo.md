# TODO

Трекер задач проекта **Rootik 2.0** (ветка `reload`).

---

## Завершённые этапы

- [x] **Этап 0 — Подготовка фундамента и среды** (`b43f623`): ветка `reload`, версия `2.0.0`, `AGENTS.md`, `docs/`, универсальные скиллы и агенты `.agents/`, окружение `bun` + Linux `node_modules`.
- [x] **Этап 1 — Цвета, фон, поверхности и лейаут** (`docs/plans/01-foundation-color-and-layout.md`, `Status: Done`):
  - OKLCH-движок тем (Noctalia/M3 роли, `oneDarkNight` / `cobaltMonolith` / `obsidianAmber`, `dark` / `light` / `pureBlack`, `extractThemeFromImage()`, WCAG AA ≥ 4.6:1).
  - `Backdrop` (`baked` / `animated` low-res 320×200 canvas / `static` / `image` / `off` + запечённый SVG `FilmGrain`), `DotGrid`.
  - `Surface` (8 материалов + single-blur guard `DEC-009`), `Box`, `Stack`, `Grid`, `HairlineGrid`, `Divider`, `ScrollArea`.
  - `AppShell` (`framed` / `flush` / `windowFrame` + container queries), `TopBar` (`dragRegion`), `NavRail`, `BottomBar`, `SplitPane`/`Pane` (pointer + keyboard resize), `StatusBar`, `SectionHeader`.
  - Режим `clarity="minimal"` (A11y) и пропорциональный масштаб `--rk-font-size: 13px` / `--rk-scale`.
  - Пройдены `bun run check`, `bun run build:stories`, аудит `api-architect` + `visual-auditor` и визуальная проверка всех 4 стендов в Ladle через `browser`.

---

## Следующий этап: Этап 2 — Типографика и базовые контент-примитивы

- [ ] Провести обсуждение и зафиксировать план в `docs/plans/02-typography-and-content.md`
- [ ] Спроектировать детальную типографическую шкалу, шрифтовые пары (кириллица + латиница), веса и компоненты (`Text`, `Heading`, `Code`, `Kbd`)
- [ ] Спроектировать систему геометрических SVG-иконок (`16×16`, `stroke 1.3–1.4`) и базовые контент-примитивы (`Badge` / `[RULE:TAG]`, `StatusDot`, `ListRow`, `KeyValue`)
- [ ] Собрать интерактивный стенд `Typography & Content Lab` в Ladle и провести Stage Checkup

---

## Backlog (будущие этапы)

- [ ] **Этап 3 — Интерактивные контролы и оконный хром:** кнопки, сегментные переключатели, тумблеры, инпуты/слэш-фильтр, `WindowControls` (свернуть / развернуть / закрыть под macOS / Windows / minimal для WebView-окон)
- [ ] **Этап 4 — Сложные паттерны и визуализация:** Command Palette (`⌘K`), модалки, тосты, таблицы/аккордеоны, SVG-спарклайны и графики телеметрии
