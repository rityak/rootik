# Rootik — оставшиеся пробелы перед этапом 8

**Дата:** 2026-12-09  
**Срез:** рабочее дерево `reload` после этапа 7 и доработки AreaChart  
**Связанный план:** [08 — Data Workspace & Extended Forms](../plans/08-data-workspace-and-extended-forms.md)

**Статус:** исторический срез для выбора этапа 8, до реализации. Все 16 выбранных компонентов теперь созданы; актуальные количества и остаточный пул находятся в [общей ревизии](../component-audit.md). Числа и формулировки «сейчас» ниже относятся к исходному срезу, а не текущему каталогу.

## Что проверено

Сверены текущие [публичные экспорты](../../src/index.ts), контракты Table/Menu/форм/выбора/порталов и зафиксированные исторические каталоги из [первого сравнения](component-gap-analysis.md). Исторический `main` — commit `a6a114a`; beta.2/beta.3 из исходного сравнения имеют тот же набор компонентных имён. Пути реэкспортов проверены через локальные Git-снимки, исходники не переносились.

| Показатель | После этапа 5 | Сейчас |
| --- | ---: | ---: |
| Компонентные имена текущего core | 76 | 103 |
| Исторические публичные компонентные имена | 163 | 163 |
| Точные совпадения имён | 37 | 62 |
| Исторические имена без точного совпадения | 126 | 101 |

Подсчёт проходит корневые/модульные barrels и именованные реэкспорты; исключает type-only exports, hooks, иконки, константы, `MenuContext` и низкоуровневый `Floating`. Провайдеры и публичные составные части включены. **101 несовпавшее имя не означает 101 недостающий компонент:** часть сценариев уже покрыта другим API, часть старой архитектуры не нужна.

Все 27 компонентов этапов 6–7 уже присутствуют; в новый план повторно не включаются. Пример: Drawer, Progress, PasswordInput, Highlight, Truncate и Timeline больше не являются пробелами. Baseline проверки — 78 browser-сценариев и 12 TSX-примеров; эти числа относятся к завершённому коду, а не к будущему этапу.

## Выбор пользователя

Подтверждён объединённый фокус: **данные и инспекторы + расширенные формы: файлы, даты, диапазоны**. Desktop-навигация остаётся последующим направлением. Ниже выбран объём из 16 компонентов: 14 исторических сценариев и 2 новых для reload — Calendar/DatePicker.

## Включить в этап 8

| Компоненты | Реальный пробел | Опора и подход reload |
| --- | --- | --- |
| `DataTable` | Модель строк/колонок, сортировка, выбор и режим серверных данных | Native Table + Checkbox + Pagination; таблица сохраняет HTML-семантику, данные и запросы принадлежат приложению |
| `ColumnsMenu`, `SelectionBar` | Видимость колонок, доступные групповые действия и lifecycle фокуса | Текущий Menu с checkbox items и обычные Button/Stack; без скрытого глобального selection store |
| `Tree` | Иерархия ресурсов с клавиатурой, раскрытием и устойчивым выбором | Собственная небольшая модель видимых узлов; существующий NavGroup не предоставляет tree semantics |
| `TokenField` | Свободные теги/адреса/фильтры, валидация и native FormData | Input и контракты MultiSelect; MultiSelect сохраняет выбор известных ID, TokenField создаёт строки |
| `SelectPanel` | Draft выбора с Apply/Cancel и counts | Inline filter panel с поиском/checkbox; не менять immediate selection MultiSelect |
| `Editable` | Переименование с commit/cancel, ошибкой и возвратом фокуса | Input/Field и async lifecycle; renderer ячейки или отдельное поле, без spreadsheet engine |
| `JsonView` | Структурированное раскрытие, типы значений и копирование пути/поддерева | Общие приватные collection helpers, текущие Highlight/CopyButton; без исполнения HTML/getters и редактора JSON |
| `LogView`, `StickToBottom` | Поток записей, безопасное чтение истории и возврат к новым записям | ScrollArea/Highlight/CopyButton; ограниченный буфер, следование хвосту выключается при ручной прокрутке |
| `RelativeTime` | Относительные даты с точным time-значением и управлением обновлениями | Intl, явный reference time для SSR, общий приватный ticker только при opt-in |
| `FileDrop` | Drag/drop, выбор клавиатурой, отклонение файлов и согласование с формой | Настоящий file input, FileList/FormData/reset; загрузкой и разбором содержимого владеет приложение |
| `Calendar`, `DatePicker` | Календарная сетка и выбор даты с constraints/клавиатурой | Новая возможность относительно main; один date-only фундамент, затем Popover и реальный focusable input |
| `DateRange` | Согласованные границы периода, presets и валидация | Два DatePicker и явные start/end names; исторический DateRange был presets + native date-time, его сигнатура не переносится |
| `RangeSlider` | Два связанных ползунка на общей шкале | Два native range input, ordered pair, keyboard и FormData; существующий Slider управляет одним значением |

Calendar полезен отдельно как inline-выбор дня; DatePicker добавляет редактирование и popup. DateRange добавляет связь двух границ. Это три разных пользовательских контракта, а не три имени одной обёртки.

## Оставить следующим этапам — 42 исторических имени

| Имена | Приоритет / причина |
| --- | --- |
| `ContextMenu`, `MenuSub`, `MenuRadioGroup`, `MenuRadioItem`, `Menubar`, `MenubarMenu`, `Toolbar` | Высокий для desktop-навигации; нужны virtual anchor, вложенные слои и roving focus. В этапе 8 достаточно явных кнопок существующего Menu |
| `TreeSelect`, `SortableList`, `OverflowList` | После базового Tree и реальных сценариев перемещения/priority overflow; это отдельные selection/keyboard contracts |
| `ColorPicker`, `ColorSwatches` | Редактор темы; текущие токены/Theme Lab остаются основой, не блокируют файлы/даты |
| `BarChart`, `BarsList`, `Tracker` | Первая очередь следующего расширения визуализации: категории, top-N, история статусов |
| `StackedBarChart`, `DonutChart`, `BulletChart`, `Gauge`, `Histogram`, `Heatmap`, `ScatterChart`, `WaffleChart`, `Treemap` | По конкретному набору данных и лучшей форме сравнения; число графиков само по себе не цель |
| `Timer` | Форматирование длительности и активный отсчёт — отдельно от RelativeTime; общую clock-логику повторно использовать |
| `CodeEditor`, `SchemaForm` | Самостоятельные подсистемы; большая стоимость контрактов и проверки, не добавлять облегчённые заглушки ради имени |
| `Avatar`, `AvatarGroup`, `Thumbnail`, `ImageGrid`, `Lightbox` | Профили/медиакаталоги, при появлении соответствующих экранов |
| `PinInput`, `QrCode`, `PowerButton` | OTP/обмен конфигурацией/специальная графика; базовые input/button уже есть |
| `HoverCard`, `Tour`, `ShortcutsSheet`, `TableOfContents` | Обучение и длинный контент; хоткеи остаются opt-in |
| `FloatingWindow`, `Dock`, `DockSeparator` | Специальная оконная среда, которую не следует неявно встраивать в основной kit |

## Покрыто композицией или требует расширения текущего API — 39 имён

| Исторические имена | Текущая опора / решение |
| --- | --- |
| `ActionBar`, `PageHeader`, `PageBody`, `Spacer`, `SectionLabel` | Stack, SectionHeader, Box, ScrollArea, Heading/Label |
| `Card`, `ChartPanel`, `Stat`, `Indicator` | Surface/Stack, графики, KeyValue/Badge/StatusDot; отдельные оболочки не нужны |
| `AppearanceSettings`, `Scope`, `Form`, `SettingsGroup`, `SettingsRow` | RootikProvider и обычная форма с Field/Fieldset; генерация форм остаётся отдельной задачей |
| `CheckboxCards`, `ChoiceCards`, `ChipGroup` | CheckboxGroup/RadioGroup/SegmentedControl и варианты представления; новый карточный стиль не переносится |
| `Item`, `ItemGroup`, `Nest` | List/ListRow, заголовки и вложенные секции |
| `Dialog`, `Toaster`, `ConfirmButton`, `ConfirmHost` | Modal, ToastProvider/useToast и рецепт подтверждения; новый async confirmation service пока не обоснован |
| `MenuCheckboxItem`, `NativeSelect`, `SearchInput` | MenuItem selected, Select, Input type=search / SlashFilter |
| `ResizablePanel`, `Splitter`, `MasterDetail`, `Sidebar`, `TopNav`, `ShellMenuButton` | SplitPane, NavRail, Stack и Drawer + IconButton; адаптивные сценарии оформить рецептом |
| `Scroller`, `Disclosure`, `Spoiler`, `TitleBar` | ScrollArea, Accordion/details, TopBar + WindowControls |
| `LineChart`, `Legend` | Частично AreaChart. Чистая линия без fill и внешняя легенда требуют обоснованного расширения существующего API, не переноса двух старых компонентов |

`FilterBar`, `SortMenu`, `TableToolbar`, отдельные TimeInput/DateTimeInput не добавляются ради числа экспортов: первые собираются из Stack/Menu/полей, последние доступны через native Input type=time/datetime-local. Для преобразования local time в instant приложение должно явно выбрать timezone.

## Не переносить старый визуальный движок — 6 имён

`SvgArtwork`, `SvgBackdrop`, `SvgSurface`, `MotionLayer`, `RollingNumber`, `TextShimmer`. Существующие Backdrop/Surface и текущая анимационная политика покрывают выбранное направление. Декоративные эффекты можно рассмотреть отдельно при реальной задаче.

## Порядок

Этап 8: данные/фильтры → файлы и календарные/числовые диапазоны → инспекторы/поток → общий экран и полная приёмка. После него — desktop-меню/TreeSelect либо визуализация категорий, по следующему выбору пользователя.
