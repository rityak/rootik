# Stage 7 — Application Workbench

**Status:** Done  
**Started:** 2026-12-09  
**Completed:** 2026-12-09  
**Branch:** `reload`  
**Target version:** `2.0.0`  
**Prerequisite:** этап 6 закрыт, 51/51 browser и tarball consumer проходят

## Goal

По запросу пользователя сделать следующий этап существенно шире: добавить **20 компонентов** для цельного приложения — состояния загрузки и данных, навигацию, боковые панели, составные действия/поля и технический контент. Сохранить стиль и подход reload, выбранные в DEC-001–DEC-015.

Состав выбран по [анализу пробелов](../reference/component-gap-analysis.md) и зависимостям готового фундамента. Запрос «Давай делать следующий этап, впихни туда по больше компонентов» разрешает выполнение этапа; реализация идёт по блокам ниже с общей приёмкой.

## Scope

| Блок | Новые компоненты |
| --- | --- |
| Состояния, 7 | Spinner, Progress, ProgressRing, Skeleton, Meter, BusyOverlay, DataState |
| Навигация и панели, 4 | Breadcrumbs, Pagination, Stepper, Drawer |
| Действия и поля, 6 | ButtonGroup, SplitButton, CopyButton, InputGroup, InputAddon, PasswordInput |
| Технический контент, 3 | Highlight, Truncate, Timeline |

InputAddon — составная часть InputGroup, а не отдельное семейство поведения. Приватные helpers не включаются в число 20.

## Non-Goals

DataTable/виртуализация, Tree/TreeSelect, DatePicker/Calendar, графические редакторы, дополнительные семейства графиков и сложные вложенные Menu/ContextMenu остаются самостоятельными последующими задачами. Этап не меняет theme/token/font architecture, router, data fetching или runtime dependency policy; публикация/merge не входят в объём.

## Design / Technical Approach

### 7.1. Состояния загрузки и измерения

- **Spinner:** самостоятельный компактный индикатор; label включает доступный статус, без label графика декоративная. Движение отключено в minimal/reduced motion.
- **Progress:** native progress с determinate/indeterminate; конечные значения, positive max и clamp. Доступное имя задаёт приложение через label/ARIA/HTML label.
- **ProgressRing:** та же семантика прогресса через простой SVG без фильтров/градиентов. Открытый диапазон без aria-valuenow для indeterminate, статический различимый знак в minimal.
- **Skeleton:** строки/прямоугольник заданных размеров, aria-hidden; pulse допускается в rich и выключается по clarity/reduced preferences. Смысл загрузки объявляет контейнер.
- **Meter:** native meter для измерений, min/max/low/high/optimum; не использовать progress semantics для квоты/температуры/уровня.
- **BusyOverlay:** управляемое busy-состояние области с сохранением дочернего DOM, aria-busy и native inert. Никакого backdrop-filter. Локальный PortalScope удерживает floating children внутри блокируемой области. Dismissal/hotkeys игнорируют inert-слои, учитывая native modal exception. Фокус страницы не перехватывается новым focus trap.
- **DataState:** явные loading/error/empty/ready, композиция Skeleton/Callout/EmptyState; retry вызывает callback приложения. Children-функция вычисляется только в ready. Компонент не владеет запросом/кэшем.

### 7.2. Навигация и Drawer

- **Breadcrumbs:** nav + ol, реальные ссылки, последний пункт aria-current=page, разделитель декоративный, перенос длинных подписей.
- **Pagination:** страницы 1…pageCount, prev/next, соседние страницы и ellipsis; ограниченное число кнопок. pageCount=0 скрывает навигацию. Управляемый page/onPageChange; getPageHref поддерживает обычные ссылки и modified/middle clicks, без зависимости от router.
- **Stepper:** упорядоченные шаги, активный/завершённый/ошибочный статус и aria-current=step. Без onStepChange — статический список; с callback — нативные кнопки, disabled не активируется. Горизонтальная/вертикальная композиции масштабируются и переносят текст.
- **Drawer:** композиция существующего Modal и side-геометрии left/right/top/bottom. Native dialog, focus restoration, initial open/SSR и local PortalScope сохраняются. Body прокручивается, header/footer доступны на 360px и при 20px; двойной blur не добавляется.

### 7.3. Составные действия и поля

- **ButtonGroup:** смежные границы, ориентация, обычный Tab-порядок; role=group и доступное имя. Не вводит скрытого toolbar/roving поведения.
- **SplitButton:** основное действие + отдельная кнопка Menu внутри ButtonGroup; main ref и native type сохраняются. Disabled/loading и native disabled Fieldset блокируют оба действия и закрывают меню. Menu использует текущие focus/Escape/Portal contracts.
- **CopyButton:** Clipboard API в обработчике пользователя, pending/success/error и объявление результата. Подписи/callbacks настраиваемы; stale promise/timer при смене value/unmount не меняет новый экземпляр. Ошибка копирования отображается, не выдаётся за успех.
- **InputGroup/InputAddon:** единый визуальный ряд нативных полей, selects, actions и подписей; общие границы, наружные углы, видимый фокус. Значения и labels сохраняют свои form-контракты; группа не объединяет их данные автоматически.
- **PasswordInput:** существующий Input type=password/text, reveal-кнопка с доступным именем/aria-pressed. Сохранение фокуса и выделения, native value/name/autocomplete, disabled Fieldset и reset. Reveal может быть controlled/uncontrolled, отдельного хранения пароля вне input не добавляется.

### 7.4. Технический контент

- **Highlight:** строка + literal query/queries, безопасные mark-фрагменты, Unicode и экранирование regex metacharacters. Никакого HTML-injection или пользовательского regex engine.
- **Truncate:** однострочный ellipsis, полное содержимое остаётся доступным; Tooltip включается только при измеренном overflow и работает с фокуса. Resize/font/text changes переизмеряются, observers/listeners очищаются.
- **Timeline:** семантический ol/li событий, title/description/meta/time, явный current/status и декоративная соединительная линия. Цвет сопровождается текстом, временные значения задаёт приложение без SSR-dependent часов.

### 7.5. Общие контракты и интеграция

React 19 ref/native attrs/className/style, стабильные именованные exports, CSS в @layer rootik, текущие OKLCH tokens, 1px monolith, font scale/density и provider isolation. Blur разрешён только существующим shell/modal правилам. Все служебные подписи доступны через props. Новых runtime dependencies нет.

Workbench Lab показывает native application flow: initial loading → error/retry → ready, refetch через BusyOverlay, страницы и breadcrumbs, Drawer с формой/PasswordInput/InputGroup, SplitButton/CopyButton и Timeline с Highlight/Truncate. Full App Showcase получает выбранные сценарии без второй параллельной дизайн-системы.

## File Structure

```text
src/feedback/                         # семь feedback components + CSS/private range helper
src/navigation/                       # Breadcrumbs/Pagination/Stepper + CSS
src/overlays/drawer.tsx                # Modal composition
src/controls/{button-group,split-button,copy-button,input-group,password-input}.tsx
src/content/{highlight,truncate,timeline}.tsx
src/lib/inert.ts                      # DOM inert/modal semantics shared privately
src/stories/application-workbench*.tsx # Lab + reusable demo
src/index.ts, src/styles/styles.css

docs/guides/application-workbench.md
docs/scripts/verification/            # workbench fixture/specs
docs/scripts/consumer-smoke/          # installed exports/SSR/interaction
docs/{todo,memory,decisions,rules}.md
README.md, CHANGELOG.md
```

## Verification Criteria

1. Все 20 exports существуют, типы/refs соответствуют DOM; старые 51 сценарий остаются зелёными.
2. Progress/meter ограничены корректными конечными диапазонами; determinate/indeterminate ARIA и semantic names проверены.
3. DataState retry/ready и BusyOverlay inert сохраняют данные и блокируют взаимодействия, включая local portals; inert layers не перехватывают чужой Escape/hotkey.
4. Drawer: initial open, focus/escape/backdrop, вложенный picker/Menu, local themes, narrow 20px и доступный footer.
5. Pagination link/controlled state/bounds, breadcrumbs current и Stepper disabled/keyboard/status проверены.
6. Copy success/failure/pending и отмена stale work; PasswordInput selection/focus/disabled/reset; input/button groups сохраняют FormData и доступный фокус.
7. Highlight безопасен для metacharacters/Unicode; Truncate tooltip зависит от реального overflow, Timeline сохраняет HTML-семантику.
8. Browser matrix: dark/light, rich/minimal, 360px/20px, desktop/13–16px и independent reduced preferences; runtime/console errors отсутствуют.
9. Installed tarball: новые API, SSR/hydration, meaningful interactions, все TSX-примеры, ядро без optional peers и tree-shaking.
10. check, build:stories, browser, consumer, live Ladle и API/CSS/docs review завершены; затем clean и Status: Done по факту.

## Tasks / Order

Feedback primitives → state compositions/inert → navigation/Drawer → action/input groups → technical content → Workbench/Showcase → regression/consumer/docs → Stage Checkup.


## Stage Checkup — 2026-12-09

- Реализованы все 20 компонентов и их типы/экспорты; runtime dependencies не добавлены. Workbench Lab и настройки Full App Showcase объединяют их с существующими формами/выбором/темами.
- `bun run check`, `build:stories`, **74/74** browser (51 прежний + 23 новых), installed tarball consumer и **12 TSX-примеров** прошли на окончательной сборке. SSR/hydration, isolated core без Tabler, optional icons/fonts и tree-shaking сохранены.
- Live Ladle проверен на dark/rich, light/minimal, 360px/20px, Drawer/picker и Showcase; шесть кадров просмотрены, browser/console errors отсутствуют. Исправлены нижняя сторона Drawer и адаптация Stepper в узком контейнере.
- API/CSS/docs review выполнен по проектным чеклистам: native refs/атрибуты, публичные exports, scoped clarity, только существующие tokens, ноль новых blur/живых SVG filters. Статические текстовые и async Clipboard контракты задокументированы.
- DEC-016 закрепляет native feedback и композиции Workbench; правила async lifecycle добавлены в rules. Пул следующих этапов очищен от уже реализованных имён.
- Ladle остановлен; clean удалил dist, Ladle build и отчёты. Временные кадры удалены, consumer/tarball очищены в finally. Существующие рабочие изменения сохранены.
