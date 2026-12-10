# Поведенческие и браузерные проверки

Текущий набор — **278 сценариев**: 51 прежний, 23 Workbench, 4 проверки телеметрии, 30 Data Workspace / Extended Forms, 17 Desktop Actions 29 Collections 20 Color Controls 20 Content Signals 27 Application Services ,26 Chart Families и31 Composition/Targets. Новые проверки покрывают native progress/meter ranges и ARIA, DataState retry/lazy ready, BusyOverlay с сохранением полей и inert portals/hotkeys, native modal exception, реальные ссылки Pagination и modified clicks, ordered Stepper, PasswordInput selection/controlled reset/disabled, SplitButton, Clipboard success/failure/pending/stale/unmount, безопасный Highlight, измеряемый Truncate, Timeline, четыре стороны Drawer, initial open/focus/backdrop, 360px/20px dark/light rich/minimal и independent reduced preferences.

В одном сценарии native modal внутри ancestor inert проверяется реальным hit testing через mouse: браузер поддерживает modal exception, тогда как Playwright locator actionability считает ancestor inert блокирующим. Остальные сценарии используют обычные role/name locators. Live Ladle проверяется отдельно на Workbench и настройках Full App Showcase.

```sh
bunx playwright install --with-deps chromium
bun run check:browser
bun run build
bun run check:consumer
```

`check:browser` запускает отдельный локальный Vite fixture на `127.0.0.1:61001` и Chromium через Playwright. Fixture использует исходники библиотеки в React StrictMode. Проверяются initial open/remount, вложенные menu/popover/tooltip, Escape/focus, opt-in hotkey/unmount, provider scope, Unicode Tabs и ARIA, Accordion, sticky table, граничные/разные длины графиков, toast keyboard action и матрица 360px/20px dark/light rich/minimal/reduced preferences. Runtime и React console errors приводят к падению сценария.

После повторной приёмки этапа 5 набор содержит **31 сценарий**. Дополнительно закреплены outside-click по одному слою, remount при сохранённом `open=true`, два native dialogs и возврат фокуса, controlled/uncontrolled popup, пустые результаты и ARIA палитры, выбор Provider по фокусу, смена длины живых данных, отмена отложенной Tooltip при unmount, шрифт 16px на desktop, прокрутка модалки и короткое/переполненное меню у края viewport. Reduced-motion и reduced-transparency проверяются независимо при явном `clarity="rich"`: первая останавливает движение canvas, вторая убирает атмосферу, blur и заливки графика.

`check:consumer` отдельно упаковывает Rootik, разворачивает tarball в OS temp, проверяет отсутствие Tabler при core-импорте, TypeScript, SSR, production bundle, опциональные icons/fonts и браузерную hydration. Скрипт выводит размеры JS/CSS/gzip и сравнивает маленький consumer с полным набором экспортов; это baseline, не установленный бюджет размера.

Сценарии в этой папке и consumer fixture остаются в git как воспроизводимые проверки. Они не входят в npm-пакет. Скриншоты и traces создаются только в игнорируемом `test-results/`; `bun run clean` удаляет их вместе со сборками. Временный consumer и tarball удаляет сам скрипт.

CI устанавливает Chromium с системными зависимостями. В минимальном окружении без root допустимы временно извлечённые системные библиотеки с `LD_LIBRARY_PATH`; это настройка конкретного окружения, не зависимость Rootik.

Для ручной проверки композиции: `bun run dev` и истории Full App Showcase, Overlays & Data Lab, Telemetry Lab, Overlay Regression, Data Regression, Data Workspace Lab и Extended Forms Lab. Границы поддержки браузеров описаны в [руководстве](../../guides/overlays-and-ssr.md).


`telemetry.spec.ts` проверяет согласованность цветов line/legend/gradient в dark/light, реальные sparse samples при коротком ряде/NaN, включение и восстановление пропуска в том же Data Regression и длинную легенду на 360px/20px. Исходные данные с NaN сохраняют разрыв; обычный вид истории показывает полный контрольный ряд.


`stage8.spec.ts` проверяет typed client/manual таблицы, порядок null/numeric и ID selection между страницами, ColumnsMenu/SelectionBar и focus repair, Tree navigation/removal, draft Apply/Cancel, TokenField IME/duplicates и native FormData, strict ISO/calendar leap/controlled month/disabled/navigation, popup sizing/Escape, DateRange partial/reversed/preset/reset, fractional/extreme RangeSlider, FileDrop chooser/drop/atomic rejection, disabled fieldset/cancelled reset/external form, Editable async rejection/stale/focus, безопасный JSON/JSON Pointer/limit, log follow/pause/trim и общий clock cleanup. Сценарии 360px/20px покрывают dark/light rich/minimal; runtime и React console errors проваливают тест.

Для ручной приёмки этапа 8 используются Data Workspace Lab, Extended Forms Lab и новые date/file настройки Full App Showcase. Границы проверки движков остаются прежними: Chromium; Firefox/WebKit этим стендом не проверены.


`desktop-actions.spec.ts` проверяет Menu ArrowUp/Down/typeahead/roving, deep submenu/own-level navigation/Escape/root selection, pointer gap/sibling switching, radio ownership/callback count, ContextMenu pointer clamp/keyboard/disabled/outside-click/unique IDREF, Menubar switching/hover/Tab, Toolbar mutation/disabled/native text keys/RTL/vertical, nested Modal/Provider и 4 narrow modes. Все прежние 108 сценариев сохранены.


`collections.spec.ts` проверяет accepted TreeSelect IDs/query/ancestor search/branch selection/repeated activation, required/reset/cancelled reset/external form/Fieldset/legend/readOnly/controlled rejection/IDREF/Modal; SortableList keyboard and real pointer capture, disabled fixed slots, draft/commit/cancel/stale/unmount, immutable generic/uncontrolled/RTL data и accepted-order announcements; OverflowList priorities/reserve/zero-fit/single mount/state/focus/removal, active native Modal during resize, и 4 narrow modes. Все прежние 125 сценариев сохранены.

`color-controls.spec.ts` проверяет strict hex/rgb/oklch/transparent без theme fallback, native sRGB chooser с сохранением alpha, каналные drafts/validity/Escape, controlled acceptance/rejection, FormData/clear/reset/cancelled reset/external form/Fieldset/legend/readOnly, native swatch keyboard, пустые/invalid/disabled/duplicate/dynamic options и nested Modal. Четыре narrow mode сценария сохраняют 360px/20px; системное окно color chooser браузерной автоматизацией не проверяется. Все прежние 154 сценария сохранены.

`content-signals.spec.ts` проверяет Timer pause/resume/reset/reconfigure/invalid/custom formatting/onEnd once в StrictMode, общий interval/hidden visibility/unmount; Spoiler actual overflow/CSS length/width/content, один DOM/draft, controlled rejection/external collapse и focus-safe reveal/local Menu/native Modal; Indicator max/labels/zero/dot/visible/native hidden и четыре logical corner с RTL/circle overlap. Четыре narrow reduced-mode сценария покрывают 360px/20px dark/light rich/minimal. Все прежние 174 сценария сохранены.

`application-services.spec.ts` проверяет MasterDetail desktop/compact/Back, retained drafts/focus/removed owner/controlled rejection, active и одновременно монтирующийся Modal; scoped ConfirmHost FIFO/confirm/prompt, required/async errors/stale editing/cancel/AbortSignal/cancelAll/unmount/nested Provider; Shortcuts search/reset/invalid IDs; TOC Unicode href/focus/offset, container/document spy/removal/controlled rejection, initial hash/history с сохранением app state, modified clicks и tabindex/listener cleanup. Четыре narrow reduced-mode сценария покрывают 360px/20px dark/light rich/minimal. Все прежние 194 сценария сохранены.

`chart-families.spec.ts` проверяет Line vs Area paths/gradients и три curves, shared-index null/short gaps/singletons, visibility/controlled rejection/disabled/default form semantics и реальные refs, extreme/adjacent/reversed bounds без duplicate axis keys; grouped signed bars/zero/missing, pointer/keyboard IDs/static mode, immutable ranking/native actions и Tracker roving/RTL/hover/removal/disabled. Проверены реальные ResizeObserver cleanup, 360px/20px dark/light rich/minimal, extreme labels/data-table clipping и square markers в minimal и независимый CDP reduced-transparency режим с непрозрачным status background. Все прежние 221 сценарий сохранены; старый live-region тест адресует именно aria-live вместо общего sr-only класса, поскольку native Legend добавляет собственный legend.


`composition-charts.spec.ts` проверяет signed absolute/percent stacking, extreme/subnormal totals и независимые sign scales, pointer/keyboard/controlled rejection, complete donut rings, missing/zero/invalid data, Waffle allocation/caps, native scalar meters/targets/ranges и raw values, refs/IDREF/native form defaults, measured observer cleanup и nested Provider.31 новых сценариев сохраняют 247 прежних. Narrow matrix 360px/20px включает actual SVG text bboxes для horizontal absolute/percent: axis labels не пересекаются; independent reduced-transparency сохраняет статичную геометрию.

В средах с ограничением времени одного процесса весь набор можно выполнить последовательными `bun run check:browser --shard=1/3`, `--shard=2/3`, `--shard=3/3`; каждый shard использует тот же fixture/один worker. Не запускать одновременно на одном 61001 порту. Прерванный процесс может оставить свой Vite: проверить owner перед остановкой, не менять проектный config ради ограничения среды.
