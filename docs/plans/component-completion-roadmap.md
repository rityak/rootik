# Полное расширение каталога Rootik

**Status:** Done

**Authorized:** 2026-12-09 — пользователь поручил итеративно сделать весь недостающий пул, группируя связанные элементы, без остановки на очередном плане.

## Goal

Закрыть все 87 оставшихся строк ревизии после этапа 8. Сохранить стиль, React 19/native CSS, нулевые runtime deps и текущие архитектурные решения. Не копировать старый код/aliases; каждый сценарий должен получить работающее поведение либо проверяемую композицию.

## Полный порядок задач

| Этап | Группа | Компоненты / поведение | Статус |
| --- | --- | --- | --- |
| 09 | Desktop menus и Toolbar | ContextMenu, MenuSub, MenuRadioGroup, MenuRadioItem, Menubar, MenubarMenu, Toolbar | Готов: 125 browser / 17 TSX |
| 10 | Иерархический выбор, порядок и overflow | TreeSelect, SortableList, OverflowList | Готов: [план 10](10-collections-and-overflow.md), 154 browser / 19 TSX |
| 11 | Выбор цвета | ColorPicker, ColorSwatches | Готов: [план 11](11-color-controls.md), 174 browser / 21 TSX |
| 12 | Измеряемый контент и время | Timer, Spoiler, Indicator | Готов: [план 12](12-measured-content-and-time.md), 194 browser / 23 TSX |
| 13 | Сервисы и навигация | MasterDetail, ConfirmHost, ShortcutsSheet, TableOfContents | Готов: [план 13](13-application-services-and-navigation.md), 221 browser / 26 TSX |
| 14 | Категории и линии | BarChart, BarsList, Tracker, LineChart, Legend | Готов: [план 14](14-categories-lines-and-legend.md), 247 browser / 29 TSX |
| 15 | Состав и цели | StackedBarChart, DonutChart, BulletChart, Gauge, WaffleChart | Готов: [план 15](15-composition-and-targets.md), 278 browser / 43 TSX с recipes |
| 16 | Распределения и матрицы | Histogram, Heatmap, ScatterChart, Treemap | Готов: [план 16](16-distributions-and-matrices.md), 319 browser / 46 TSX |
| 17 | Медиа, профили и ввод кода | Avatar, AvatarGroup, Thumbnail, ImageGrid, Lightbox, PinInput, QrCode | Готов: [план 17](17-media-profiles-and-code-entry.md), 336 browser/format / 49 TSX |
| 18 | Редактор и схемы форм | CodeEditor, SchemaForm | Готов: [план 18](18-editors-and-schema-forms.md), 351 browser/format / 51 TSX |
| 19 | Оконная среда и обучение | FloatingWindow, Dock, DockSeparator, PowerButton, HoverCard, Tour | Готов: [план 19](19-desktop-environment-and-guidance.md), 366 browser/format / 54 TSX |
| 20 | Декоративные сценарии | SvgArtwork, SvgBackdrop, SvgSurface, MotionLayer, RollingNumber, TextShimmer | Готов: [план 20](20-static-artwork-and-motion.md), 379 browser/format/catalogue / 56 TSX |

## Рецепты (33) — Done

[Все примеры и 33 anchors](../guides/composition-recipes.md): 11 самостоятельных TSX-блоков, SSR всех 33 функций, installed FormData/reset/Confirm/Menu/Drawer/Modal/toast undo/resize. Итоговая документационная проверка — 43 TSX.

AppearanceSettings, Scope, Card, ChartPanel, ActionBar, PageHeader, PageBody, Spacer, SectionLabel, Scroller, Sidebar, TopNav, ShellMenuButton, TitleBar, Splitter, ResizablePanel, Disclosure, Stat, Item, ItemGroup, Nest, ConfirmButton, NativeSelect, SearchInput, Form, SettingsGroup, SettingsRow, ChoiceCards, CheckboxCards, ChipGroup, Dialog, Toaster, MenuCheckboxItem.

Каждый рецепт получил документированный пример на актуальном API; TSX компилируется против tarball. Если при проверке выявится отсутствующее поведение (например самостоятельная resize-кромка), оно становится задачей реализации, а не скрывается сменой статуса.

## Подход и границы

- Сначала общий контракт группы, затем компоненты, связный Ladle flow, browser/SSR/installed-package проверки, docs и clean. После каждой группы переходить к следующей; готовность одной группы не завершает общую цель.
- Кандидаты по графикам, медиа, редакторам и окнам включены в очередь. Перед кодом уточнять локальный контракт в плане, не откладывать навсегда под прежним статусом «кандидат».
- Декор реализуется в текущем стиле: статические SVG без живых тяжёлых фильтров, minimal/reduced fallback, без старого geometry engine. Допустимо расширение текущих примитивов, но сценарий должен быть доступен и проверен.
- Transport, persistence, бизнес-валидация и сетевые загрузки принадлежат приложению. Изменение стека/обязательные runtime deps, публикация и merge не разрешены этой целью.

## Verification / Completion

Для всех 87 строк фиксировать доказательство: export и meaningful browser/SSR scenario либо работающий рецепт. Не считать точное совпадение имени совместимостью старых props. Общая цель завершается только после всех групп/рецептов, обновлённой ревизии без незакрытых нужных сценариев и общего checkup. Счётчик компонентов и тестов обновлять по факту.

## Final acceptance — 2026-12-10

All **87 rows** accepted: **54 behaviors + 33 recipes**. Catalogue: **173 core + 29 optional components**, all **163 historical names** accounted for as **130 exact names + 33 recipes**. Public exports/unique catalogue rows/recipe anchors are guarded by catalogue.spec.ts; source browser/native flows, installed tarball SSR/hydration/assets/tree-shaking and every documentation TSX example pass. Total: **379 tests / 56 compiled TSX**. API/CSS/docs checkup and clean completed after stage 20. No unresolved candidate, decor, partial or needed behavior remains within this roadmap; old props/engines are not promised by name equality.
