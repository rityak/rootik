# TODO

Трекер **Rootik 2.0**, ветка `reload`. Этапы 4–15 завершены. Активна полная итеративная реализация каталога; этап 16 в реализации. Все 33 композиционных рецепта выполнены. Выполнена [ревизия каталога](component-audit.md) относительно релиза 1.0.0.

## Итеративное завершение каталога — активно

Пользователь поручил выполнить весь пул. [Дорожная карта](plans/component-completion-roadmap.md): 54 поведения в 12 группах и 33 проверяемых рецепта; этапы 9–20.

- [x] Этап 9: ContextMenu, MenuSub, MenuRadioGroup/Item, Menubar/Menu, Toolbar; интеграция и checkup
- [x] Этап 10: TreeSelect, SortableList, OverflowList
- [x] Этап 11: ColorPicker/ColorSwatches; 174 browser, 21 TSX, installed SSR/hydration и checkup
- [x] Этап 12: Timer, Spoiler, Indicator; 194 browser, 23 TSX, installed SSR/hydration и checkup
- [x] Этап 13: MasterDetail, ConfirmHost, ShortcutsSheet, TableOfContents; 221 browser, 26 TSX и checkup
- [x] Этап 14: BarChart, BarsList, Tracker, LineChart, Legend; 247 browser, 29 TSX и checkup
- [x] Этап 15: StackedBarChart, DonutChart, BulletChart, Gauge, WaffleChart
- [ ] Этап 16: Histogram, Heatmap, ScatterChart, Treemap
- [ ] Этап 17: Avatar/Group, Thumbnail, ImageGrid, Lightbox, PinInput, QrCode
- [ ] Этап 18: CodeEditor, SchemaForm
- [ ] Этап 19: FloatingWindow, Dock/Separator, PowerButton, HoverCard, Tour
- [ ] Этап 20: SvgArtwork/Backdrop/Surface, MotionLayer, RollingNumber, TextShimmer в текущем стиле
- [x] Все 33 композиционных рецепта: 11 compiled TSX, SSR всех примеров и installed native flows
- [ ] Полная приёмка всех 87 строк после оставшихся 25 поведений

## Этап 16 — Distributions & Matrices

[План](plans/16-distributions-and-matrices.md).

- [ ] Histogram: finite numeric bins/counts/raw samples и singleton/edge semantics
- [ ] ScatterChart: independent XY, clipping/visibility/active ownership и table
- [ ] Heatmap: native matrix, readable intensity, sparse/keyboard/focus/RTL
- [ ] Treemap: bounded hierarchical composition, scaled layout/full paths/inspection
- [ ] Distribution Charts Lab, browser/installed/SSR и compiled guide
- [ ] Checkup: API/CSS/docs, check/stories/browser/consumer/Ladle и clean

## Этап 15 — Composition & Targets

[План](plans/15-composition-and-targets.md).

- [x] Private overflow-safe composition model и signed stacked geometry
- [x] StackedBarChart: absolute/percent, orientations, visibility/active ownership и table
- [x] DonutChart/WaffleChart: nonnegative proportions, bounded allocation и native legend/table
- [x] BulletChart/Gauge: finite bounds, target/ranges, missing/clamped geometry и exact text
- [x] Composition Charts Lab, 31 browser/installed/SSR и 43 compiled TSX с recipes
- [x] Checkup: API/CSS/docs, check/stories/browser/consumer/Ladle и clean

## Этап 14 — Categories, Lines & Legend

[План](plans/14-categories-lines-and-legend.md).

- [x] Private finite/tone/geometry helpers и самостоятельный Legend
- [x] Общий Cartesian renderer, LineChart/curves/visibility/data table; сохранить Area behavior
- [x] BarChart: grouped/signed/orientations/bounds/active category и accessible table
- [x] BarsList и Tracker: ranking/status history, native actions/roving и dynamic data
- [x] Chart Families Lab, source/installed/SSR/regression coverage и compiled guide
- [x] Checkup: API/CSS/docs, check/stories/browser/consumer/Ladle и clean

## Этап 13 — Application Services & Navigation

[План](plans/13-application-services-and-navigation.md).

- [x] MasterDetail: desktop/compact, controlled navigation, hidden/inert/local portals и safe focus
- [x] ConfirmHost/useConfirm: scoped FIFO confirm/prompt, async validation, AbortSignal и lifecycle
- [x] ShortcutsSheet: grouped searchable Modal/Kbd, stable IDs и empty/invalid
- [x] TableOfContents: native anchors, scroll container/spy, active ownership и focus/history
- [x] Lab, browser/consumer/SSR и compiled guide; сохранить regression baseline
- [x] Checkup: API/CSS/docs, check/stories/browser/consumer/Ladle и clean

## Этап 12 — Measured Content & Time

[План](plans/12-measured-content-and-time.md).

- [x] Timer: finite time, elapsed/countdown, shared clock, pause/resume/reset/onEnd
- [x] Spoiler: measurement/CSS lengths/controlled/default, safe focus pin и local portals
- [x] Indicator: anchored Badge/StatusDot, count/max/zero/labels/RTL/overlap
- [x] Lab и browser/consumer/SSR/regression coverage, compiled guide
- [x] Checkup: API/CSS/docs, check/stories/browser/consumer/Ladle и clean

## Этап 11 — Color Controls

- [x] Finite ColorValue/strict parser, ColorPicker native chooser/text/channels/alpha
- [x] ColorSwatches: named RadioGroup, invalid/duplicate/dynamic/empty palette и required
- [x] Native forms/reset/controlled/disabled/legend, SSR/hydration/consumer, 20 новых browser сценариев
- [x] Guide, Ladle, API/CSS/docs review, DEC-020, ревизия, baseline и clean

## Ревизия компонентов

- [x] [Единый документ](component-audit.md): 14 категорий, описаны все 143 core + 29 optional icon components и все 163 релизных UI-имени; полнота/статусы/ссылки проверены

## Этап 8 — Data Workspace & Extended Forms

[План](plans/08-data-workspace-and-extended-forms.md), [обновлённый разбор пробелов](reference/component-gap-analysis-stage-08.md). Пользователь выбрал данные/инспекторы и расширенные формы: файлы, даты, диапазоны. Все **16 компонентов** реализованы; 108/108 browser, installed consumer и 16 TSX-примеров проходят.

- [x] Уточнить API baseline: generic columns, native ref/атрибуты, controlled/default ownership, ISO day/reference time и совместимость clipboard API
- [x] DataTable: native Table, stable client/manual sort, pagination/totalRows, checkbox selection и корректный фокус вложенных контролов
- [x] ColumnsMenu/SelectionBar: видимость и обязательные колонки, выбор текущей страницы, bulk actions и возврат фокуса
- [x] Tree: видимые узлы/стабильные ID, roving/typeahead, selection отдельно от focus, collapse/remove/disabled/ARIA
- [x] TokenField: свободные валидируемые строки, IME/removal, FormData/required/reset/Fieldset
- [x] SelectPanel: draft и applied filters, search/counts, Apply/Cancel и композиция с Popover/Drawer
- [x] Date-only helpers и Calendar: строгие ISO days, referenceDate/locale, constraints, доступная grid navigation и SSR
- [x] DatePicker/DateRange: ручной draft, committed dates, Field/native validity, два имени диапазона, presets/clear/reset и modal popup lifecycle
- [x] RangeSlider: два native thumb на общей step-шкале, bounds/overlap/keyboard и формы
- [x] FileDrop: chooser/drop, atomic rejection, настоящий FileList/FormData, required/reset/disabled/form owner
- [x] Editable: commit/cancel/blur, validation и async acceptance, сохранение draft и stale/unmount cleanup
- [x] JsonView: lazy bounded tree, safe values/paths, cycles/unsupported cases и копирование без скрытого усечения
- [x] RelativeTime/StickToBottom/LogView: deterministic time, общий opt-in clock, bounded logs, append/pause/resume/anchor/trim и cleanup
- [x] Data Workspace Lab, Extended Forms Lab и интеграция Showcase; все 16 API в реальных сценариях с явно включаемыми edge cases
- [x] Сохранить исходные 78 browser-сценариев и 12 примеров; добавить component/form/popup/SSR/installed-package регрессии
- [x] Руководства, catalogue/changelog, новые typechecked TSX-примеры и финальный API/CSS/docs review
- [x] Stage Checkup после реализации: check/stories/browser/consumer, live Ladle, продвижение долговечных контрактов, clean и Status: Done

## Доработка AreaChart — завершена

- [x] Различить серии, обозначить sparse samples/границы рядов; вынести NaN-пропуск в явный переключатель с объяснением. Проверены 78/78 browser, SSR/hydration, check/stories/consumer; clean выполнен.

## Этап 7 — Application Workbench

[План](plans/07-application-workbench.md) завершён: 20 компонентов, 74/74 browser, consumer и 12 примеров.

- [x] Spinner, Progress, ProgressRing, Skeleton и Meter: native/ARIA ranges, minimal/reduced preferences
- [x] BusyOverlay и DataState: inert/local portals, loading/error/empty/ready и retry
- [x] Breadcrumbs, Pagination, Stepper: ссылки, bounds/current/disabled/keyboard
- [x] Drawer на Modal: стороны, initial open/focus, popup composition, narrow scrolling
- [x] ButtonGroup, SplitButton, CopyButton: общие границы, Menu, Clipboard lifecycle/ошибки
- [x] InputGroup, InputAddon, PasswordInput: native forms, focus/selection/disabled/reset
- [x] Highlight, Truncate, Timeline: безопасный текст, overflow tooltip, семантика событий
- [x] Workbench Lab и интеграция Full App Showcase; browser/consumer coverage, сохранить старые 51 сценарий
- [x] Руководство, catalogue/changelog, новые TSX-примеры из tarball
- [x] Stage Checkup: check/stories/browser/consumer, live Ladle, API/CSS/docs review, clean

## Этап 6 — Формы и выбор

[План](plans/06-forms-and-selection.md), [сравнение исторических каталогов и пул расширения](reference/component-gap-analysis.md).

- [x] Дополнить Field явным render-prop binding для label/description/error; сохранить htmlFor и обычные children, проверить SSR и дополнительные IDREF
- [x] Добавить native Fieldset/legend с групповым disabled и корректным поведением составных контролов
- [x] Добавить Radio/RadioGroup и CheckboxGroup: controlled/uncontrolled, keyboard, required, disabled options, значения формы и select-all recipe
- [x] Добавить NumberInput: number/null, промежуточный ввод, native validity/min/max/step, единицы, шаг и очистка
- [x] Реализовать Combobox и необходимый приватный listbox lifecycle поверх существующих positioner/Portal/dismissal; query, selected value, loading/empty/error и app-owned options
- [x] Реализовать MultiSelect: уникальные известные values, выбранные метки, keyboard удаления, multiple listbox и перенос на узком экране
- [x] Закрепить FormData, required/invalid focus, reset, disabled Fieldset, controlled state и очистку listeners для всего семейства
- [x] Собрать Forms & Selection Lab и интеграцию в Full App Showcase; проверить Modal/picker, несколько Provider, русские подписи и визуальную матрицу
- [x] Добавить browser/consumer регрессии, сохранить исходные 31 сценарий; проверить SSR/hydration и новые exports без Tabler
- [x] Подготовить руководство forms-and-selection, обновить catalogue/примеры/changelog и проверить 9 TSX-примеров против tarball
- [x] Выполнить Stage Checkup: check, stories, 51/51 browser, consumer, API/CSS/docs review, clean и актуализация docs

## Завершённые этапы

- [x] **Этап 0 — Подготовка фундамента и среды** (`b43f623`)
- [x] **Этап 1 — Цвета, фон, поверхности и лейаут** (`f96e806`, [план](plans/01-foundation-color-and-layout.md))
- [x] **Этап 2 — Типографика, Markdown/Prose, иконки, контент и офлайн-шрифты** (`03e8bb8`, `d44ba72`, `69bd26d`, [план](plans/02-typography-and-content.md))
- [x] **Этап 3 — Интерактивные контролы, базовые формы и оконный хром** (`d39feff`, [план](plans/03-controls-and-window-chrome.md), `DEC-013`)
- [x] **Этап 4 — Оверлеи, структуры данных и SVG-телеметрия** ([план](plans/04-overlays-and-visualization.md), `Status: Done`, `DEC-014`)
- [x] **Этап 5 — Стабилизация, интеграция и готовность потребителя** ([план](plans/05-stabilization-and-consumer-readiness.md), `Status: Done`)
- [x] **Этап 6 — Формы и выбор** ([план](plans/06-forms-and-selection.md), `Status: Done`, `DEC-015`)
- [x] **Этап 15 — Composition & Targets** ([план](plans/15-composition-and-targets.md), `Status: Done`, `DEC-024`)
- [x] **Этап 14 — Categories, Lines & Legend** ([план](plans/14-categories-lines-and-legend.md), `Status: Done`, `DEC-023`)
- [x] **Этап 13 — Application Services & Navigation** ([план](plans/13-application-services-and-navigation.md), `Status: Done`, `DEC-022`)
- [x] **Этап 12 — Measured Content & Time** ([план](plans/12-measured-content-and-time.md), `Status: Done`, `DEC-021`)
- [x] **Этап 11 — Color Controls** ([план](plans/11-color-controls.md), `Status: Done`, `DEC-020`)
- [x] **Этап 10 — Collections & Overflow** ([план](plans/10-collections-and-overflow.md), `Status: Done`, `DEC-019`)
- [x] **Этап 9 — Desktop Menus & Toolbar** ([план](plans/09-desktop-menus-and-toolbar.md), `Status: Done`, `DEC-018`)
- [x] **Этап 8 — Data Workspace & Extended Forms** ([план](plans/08-data-workspace-and-extended-forms.md), `Status: Done`, `DEC-017`)
- [x] **Этап 7 — Application Workbench** ([план](plans/07-application-workbench.md), `Status: Done`, `DEC-016`)

## Этап 4 — итоговые задачи

- [x] Зафиксировать план и `DEC-014`; добавить portalContainer в Provider и zero-dep позиционер
- [x] Реализовать Modal, CommandPalette, Tooltip, Popover, Menu, ToastProvider/useToast
- [x] Реализовать Tabs, Accordion и композиционную Table
- [x] Реализовать Sparkline и многопоточный AreaChart с pointer/keyboard crosshair
- [x] Подключить стили в `@layer rootik`, публичные компоненты и типы
- [x] Собрать Overlays & Data Lab, Telemetry Lab и Full App Showcase
- [x] Закрыть приёмочные дефекты: initial open, popup внутри native dialog, Tooltip trigger, Unicode/SSR Tabs и общая ось AreaChart
- [x] Пройти сборки, API/CSS-аудиты и браузерную проверку; синхронизировать документацию

## Этап 5 — итоговые задачи

- [x] Закрепить поведение оверлеев, focus/keyboard, SSR/hydration, нескольких Provider и граничных данных регрессиями (**31/31** после повторной приёмки)
- [x] Дополнить Ladle сценариями композиции, узкого контейнера/крупного шрифта, light/minimal, reduced preferences, sticky header и телеметрии; визуально проверить **17 скриншотов** без page/console errors
- [x] Проверить tarball consumer: ядро без Tabler, optional icons/fonts, TypeScript, production build, SSR/hydration с первоначально открытой модалкой
- [x] Усилить `check-dist` обходом графов чанков core/icons, измерить baseline JS/CSS/tree-shaking и включить browser/consumer checks в CI
- [x] Подготовить quickstart, каталог API, рецепты и changelog; проверять все **7 TSX-примеров** против установленного пакета
- [x] Пройти `bun run check`, `build:stories`, `check:browser`, `check:consumer`, API/CSS/docs-аудиты; обновить планы, memory и todo

## Закрытие общего checkup

- [x] Дополнить регрессии: outside-click по одному слою, controlled/uncontrolled popup, смена длины данных и независимые reduced preferences; дополнительно remount, вложенные диалоги, хоткеи Provider, отмена Tooltip timer, шрифт 16px
- [x] Исправить ARIA пустого поиска CommandPalette и чтение результатов `npm pack --json` в npm 11/12
- [x] Повторить browser/consumer checks и проверить узкую композицию с прокруткой модалки и popup у края
- [x] Выполнить `bun run clean`, удалить созданные сборки/отчёты и подтвердить отсутствие временного мусора, сохранив рабочие изменения

## Backlog следующих этапов — расширение UI kit

Актуальная оценка: [ревизия каталога](component-audit.md). Все группы 16–20 входят в обязательную roadmap. За её границами остаются:

- Отдельная измеримая виртуализация, resize/reorder колонок — при необходимости, вне текущей базовой коллекции.
- Время/таймзоны и open-ended/сложные календарные диапазоны — отдельные контракты после date-only основы.

Alias-сценарии и простые панели/настройки имеют [33 проверяемых рецепта](guides/composition-recipes.md). Прежняя декоративная SVG-система не переносится.
