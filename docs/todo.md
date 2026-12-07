# TODO

Трекер задач проекта **Rootik 2.0** (ветка `reload`).

---

## Этап 0 — Подготовка фундамента и среды (почти закрыт)

- [x] Переименовать ветку `v2` → `reload` и вычистить проект до пустой заготовки `2.0.0`
- [x] Настроить `AGENTS.md`, структуру `docs/` и универсальные скиллы/агенты в `.agents/`
- [x] Изучить референсы (`docs/reference/`) и утвердить архитектуру Этапа 1 (`DEC-001`..`DEC-010`)
- [x] Написать план Этапа 1 (`docs/plans/01-foundation-color-and-layout.md`)
- [ ] Сделать базовый коммит чистой структуры и документации в ветку `reload`
- [ ] Подготовить локальное окружение (`bun` + `bun install` под текущей ОС для прогона `bun run check` и Ladle)

---

## Текущий этап: Этап 1 — Цвета, фон, поверхности и лейаут (`docs/plans/01-foundation-color-and-layout.md`)

### 1.1. Базовые CSS-токены и масштаб
- [ ] Создать `src/lib/cx.ts`
- [ ] Реализовать `src/styles/tokens.css` (семантические роли `--rk-*`, дефолт One Dark Pro Night Flat, `--rk-font-size: 13px`, `--rk-scale`, шрифтовые стеки `Inter` / `JetBrains Mono` + фолбэки Windows/macOS/Linux)
- [ ] Реализовать `src/styles/base.css` (`@layer rootik`, reset внутри `.rk-root`, скроллбары, `data-rk-clarity="minimal"`, `@media (prefers-reduced-motion)` и `(prefers-reduced-transparency)`)

### 1.2. OKLCH-темизация, пресеты и Image Theme Extractor
- [ ] Реализовать `src/theme/types.ts` и `src/theme/color.ts` (OKLCH ↔ sRGB математика, расчёт контраста WCAG и подбор светлоты)
- [ ] Реализовать `src/theme/presets.ts` (`createTheme`, `oneDarkNight`, `cobaltMonolith`, `obsidianAmber`, поддержка `dark` / `light` / `pureBlack` / смена акцента Space)
- [ ] Реализовать `src/theme/extract.ts` (`extractThemeFromImage` — zero-dep извлечение темы из картинки через offscreen `<canvas>` 64×64)
- [ ] Реализовать `src/theme/rootik-provider.tsx` (`RootikProvider` + `useRootikTheme`)

### 1.3. Производительный `Backdrop` и `DotGrid`
- [ ] Реализовать `src/backdrop/backdrop.tsx` + `backdrop.css` (режимы `animated` low-res 12-stop canvas / `baked` 1-frame snapshot / `static` CSS / `image` wallpaper / `off`, авто-пауза, запечённый SVG `FilmGrain`, отключение в `minimal`)
- [ ] Реализовать `src/backdrop/dot-grid.tsx` + `dot-grid.css`

### 1.4. Поверхности и строительные блоки
- [ ] Реализовать `src/primitives/surface.tsx` + `surface.css` (`material`, защита от двойного блюра и грязного затемнения)
- [ ] Реализовать `src/primitives/box.tsx`, `stack.tsx`, `grid.tsx`, `divider.tsx`, `scroll-area.tsx` + `layout-blocks.css`
- [ ] Реализовать `src/primitives/hairline-grid.tsx` + `hairline-grid.css` (`1px`-сетка с `0px` ячейками и `active`-подсветкой)

### 1.5. Каркас приложений (`src/layout/`)
- [ ] Реализовать `src/layout/app-shell.tsx` + `app-shell.css` (`chrome="framed" | "flush"`, `windowFrame`, container queries под десктоп и мобилку)
- [ ] Реализовать `src/layout/top-bar.tsx` (слоты `start`/`center`/`end`, `dragRegion` для WebView/Tauri/Electron)
- [ ] Реализовать `src/layout/nav-rail.tsx` (сворачиваемый `expanded ↔ collapsed`) и `src/layout/bottom-bar.tsx` (мобильная/компактная нижняя навигация)
- [ ] Реализовать `src/layout/split-pane.tsx` + `split-pane.css` (`SplitPane` + `Pane`, `1px` hairline, опциональный pointer-drag resize)
- [ ] Реализовать `src/layout/status-bar.tsx` (`24px` с `tabular-nums`) и `src/layout/section-header.tsx`

### 1.6. Экспорты и стенды Ladle
- [ ] Собрать публичный API в `src/index.ts` и подключить `Inter` + `JetBrains Mono` в `.ladle/`
- [ ] Сделать `src/stories/theme-lab.stories.tsx` (живая загрузка картинки → авто-тема, пресеты, `dark/light/OLED`, `minimal`, слайдер `fontSize`)
- [ ] Сделать `src/stories/surfaces-lab.stories.tsx` (лестница поверхностей, проверка запрета двойного блюра, `DotGrid`, `HairlineGrid`)
- [ ] Сделать `src/stories/layout-lab.stories.tsx` (переключение `framed` VPN-клиент / `flush` веб-панель / мобильный `BottomBar` / ресайз `SplitPane`)

### 1.7. Завершение Этапа 1 (Stage Checkup)
- [ ] Прогнать `bun run check` и `bun run build:stories`, затем `bun run clean`
- [ ] Провести ревью через `visual-auditor` и `api-architect`
- [ ] Провести Stage Checkup (`docs-steward`): закрыть задачи, проредить `docs/memory.md`, пометить план `Status: Done`

---

## Backlog (будущие этапы)

- [ ] **Этап 2 — Типографика и базовые контент-примитивы:** детальная типографическая система, шрифты, иконки (`16×16` stroke 1.3–1.4), бейджи/теги (`[RULE:TAG]`), строки списков
- [ ] **Этап 3 — Интерактивные контролы и оконный хром:** кнопки, сегментные переключатели, тумблеры, инпуты/слэш-фильтр, `WindowControls` (свернуть / развернуть / закрыть под macOS / Windows / minimal для WebView-окон)
- [ ] **Этап 4 — Сложные паттерны и визуализация:** Command Palette (`⌘K`), модалки, тосты, таблицы/аккордеоны, SVG-спарклайны и графики телеметрии
