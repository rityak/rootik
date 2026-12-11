# Rootik — сравнение возможностей и пул расширения

**Дата:** 2026-12-09  
**Назначение:** обоснование этапа 6 и backlog. Исторический каталог показывает сценарии, которые стоит оценить; наличие старого экспорта само по себе не требует нового компонента.

Сравнение ниже фиксирует состояние после этапа 5. В этапе 6 добавлены Fieldset, Radio/RadioGroup, CheckboxGroup, NumberInput, Combobox, MultiSelect и binding у Field; актуальные контракты описаны в [руководстве](../guides/forms-and-selection.md). Числа исходного сравнения сохранены как срез до реализации.

Следующий исторический срез после этапов 6–7 и состав этапа 8: [обновление перед этапом 8](component-gap-analysis-stage-08.md). Ниже сохранён исходный срез для трассировки решений.

Актуальные каталог и задачи: [ревизия по категориям](../component-audit.md) и [TODO](../todo.md). Этап 8 и последующие группы roadmap завершены; этот файл сохраняет исторические результаты сравнения.

## Снимки и способ сравнения

| Снимок | Версия в package.json | Источник |
| --- | --- | --- |
| Текущий `reload` | `2.0.0` | Рабочее дерево после этапа 5, HEAD `0dce3501b3826bdd89bef844cea30b45a6a3f1e5`; учтены незакоммиченные изменения |
| `main` | `1.0.0` | [`a6a114a`](https://github.com/rityak/rootik/tree/a6a114ae90a8e7a62ce7c484d5eb580f2637c737); совпадение локального и GitHub HEAD проверено |
| `v1.0.0-beta.2` | `1.0.0-beta.2` | [`9f36ccc`](https://github.com/rityak/rootik/tree/9f36cccb8b933f0e4d96d60faff591278994bb5f) |
| `v1.0.0-beta.3` | `1.0.0-beta.3` | [`1d19b00`](https://github.com/rityak/rootik/tree/1d19b00a8aa73d06fc4470271173d753163ccbf9) |
| `Prepare 2.0 styling and repair toolkit contracts` | `0.6.1` | [`40c9894`](https://github.com/rityak/rootik/tree/40c9894417cf0bee74670718ab8875dd0fbac050) |

Отдельного тега/ветки `v2 beta` среди доступных refs нет. Чтобы охватить возможные значения этого названия, проверены и ранний коммит с «2.0» в названии, и beta.2/beta.3 перед `main`.

Сравнение выполнено по `package.json → exports`, корневым и модульным barrel-файлам, затем по определениям и контрактам кандидатов. Учитываются реэкспорты; повторные объявления перегрузок и совместимые обёртки не считаются отдельными компонентами. Исторический `llms.txt` использован как навигация, а не как доказательство публичного API: в нём встречаются внутренние элементы.

Контрольные источники: [main public index](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/index.ts), [beta.2 public index](https://github.com/rityak/rootik/blob/9f36cccb8b933f0e4d96d60faff591278994bb5f/src/index.ts), [старый Combobox](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/controls/combobox.tsx), [SelectPanel](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/data/select-panel.tsx), [TokenField](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/controls/token-field.tsx); текущие [exports](../../src/index.ts), [Field/Input/Select](../../src/controls/form.tsx), [SplitPane](../../src/layout/split-pane.tsx) и [Menu](../../src/overlays/menu.tsx).

После удаления повторов beta.2, beta.3 и `main` имеют одинаковый набор публичных компонентных имён. Это не означает одинаковое поведение: между снимками менялись реализации и исправления. В раннем `40c9894` отсутствуют пять поздних имён: `ChartPanel`, `MotionLayer`, `SvgArtwork`, `SvgBackdrop`, `SvgSurface`.

Для масштаба: в `main` найдено 163 публичных вызываемых экспорта с компонентными именами (без `MenuContext` и низкоуровневого `Floating`), в текущем core — 76, отдельно 29 иконок/адаптеров в `rootik/icons`. У 126 исторических имён нет точного совпадения в новом core. Эти числа включают провайдеры и составные части компонентов; они не измеряют полноту сценариев. Таблицы ниже объясняют соответствия и приоритет каждого такого семейства.

## Как выбирать расширения

1. Компонент закрывает повторяющийся пользовательский сценарий целевых панелей, настроек и desktop-клиентов.
2. В нём есть общее поведение, семантика или доступность, которые неудобно безопасно воспроизводить в каждом приложении.
3. Проверено, что существующие примитивы не решают задачу напрямую; для простой раскладки достаточно рецепта.
4. Реализация сохраняет `DEC-001`–`DEC-014`: React 19, native CSS, OKLCH, монолит, масштаб, minimal, локальные Provider/порталы, ноль runtime-зависимостей.
5. Клавиатура, формы, SSR/hydration и узкие состояния входят в стоимость компонента. Один лишь внешний вид старого примера не обосновывает новый API.

Этап 6 «Формы и выбор» реализован по подтверждённому пользователем фокусу; очередность дальнейших направлений ниже пока не утверждена.

## Возможности, которые уже представлены

Общие публичные имена: `AppShell`, `Badge`, `Button`, `Callout`, `Checkbox`, `Code`, `CodeBlock`, `CommandPalette`, `Divider`, `EmptyState`, `Field`, `IconButton`, `Input`, `Kbd`, `KeyValue`, `Menu`, `MenuItem`, `MenuLabel`, `MenuSeparator`, `NavGroup`, `NavItem`, `Popover`, `Prose`, `RootikProvider`, `SegmentedControl`, `Select`, `Slider`, `Sparkline`, `StatusBar`, `StatusDot`, `Switch`, `Table`, `TabPanel`, `Tabs`, `Text`, `Textarea`, `Tooltip`.

Совпадение имени не обещает совместимость со старой сигнатурой. Особенно важны отличия `Field`, `Select`, `Table` и `AppShell`.

| Исторические имена | Текущая опора | Вывод |
| --- | --- | --- |
| `Dialog`, `Toaster` | `Modal`, `ToastProvider` / `useToast` | Основные сценарии представлены; алиасы старых имён не нужны |
| `NativeSelect`, `SearchInput` | Нативный `Select`; `Input type="search"`, clearable и `SlashFilter` | Уже есть нативный выбор и поиск; старый кастомный `Select` имеет другой контракт |
| `TitleBar` | `TopBar` + `WindowControls` + drag region | Оконный хром представлен |
| `Sidebar`, `TopNav` | `NavRail` с expanded/collapsed, `NavItem href`, `NavGroup`; `Stack` для ряда ссылок | Базовая навигация представлена; адаптивный Drawer — отдельный пробел |
| `Splitter`, `ResizablePanel` | `SplitPane resizable`, pointer и keyboard resize | Две изменяемые панели уже есть. Отдельная изменяемая кромка или многопанельная схема требуют своего сценария |
| `MasterDetail` | `SplitPane`, `ListRow`, состояние выбранного элемента приложения | Базовый каркас есть; мобильные переходы list/detail и Back остаются отдельным рецептом/расширением |
| `Card`, `ChartPanel` | `Surface`, `Stack`, `Heading`, график | Контейнеры собираются композицией; старый карточный визуальный слой не переносится |
| `Item`, `ItemGroup`, `Nest`, `SectionLabel` | `List`, `ListRow`, `Heading` / `Label`, вложенные группы | Слоты строки и группировка представлены; семантику `ul/li` при необходимости задаёт рецепт, это не обещание идентичного DOM |
| `PageHeader`, `PageBody`, `ActionBar`, `Spacer` | `SectionHeader`, `Heading`, `Box`, `Stack`, `ScrollArea`, `BottomBar` | Рецепты раскладки вместо новых обёрток с теми же слотами |
| `Toolbar` | `Stack` + контролы | Раскладка есть; отдельный ARIA toolbar с roving focus оценивать вместе с навигацией |
| `Scroller`, `OverflowList` | `ScrollArea axis="x"` | Скролл есть; кнопки прокрутки и priority-overflow в «+N» — отдельные возможные улучшения |
| `Scope`, `AppearanceSettings` | Вложенные `RootikProvider`, Theme Lab и обычная форма настроек | Локальная тема уже есть. Готовые настройки можно показать рецептом; schema-driven appearance engine пока не нужен |
| `Disclosure`, `Spoiler` | `Accordion` и нативный `details` в рецепте | Раскрытие есть; ограничение высоты с fade оценивается по реальному длинному контенту |
| `MenuCheckboxItem` | `MenuItem selected={boolean}` | Уже объявляет `role="menuitemcheckbox"`; новый компонент-дубль не нужен |
| `LineChart`, `Legend` | `AreaChart` с общими индексами, HUD, crosshair и встроенной легендой | Базовая временная телеметрия есть. Чистая линия без fill, brush и временные домены потребуют расширения; это не полная замена старого графика |
| `Stat`, `Indicator` | `Heading` / `Text` + `KeyValue`, `Badge`, `StatusDot` | Простые KPI и статусы собираются сейчас. Закреплённый badge и специальный формат KPI можно добавить при повторяемом сценарии |

## Этап 6 — формы и выбор

| Кандидат / исходная идея | Что действительно отсутствует | Решение для reload |
| --- | --- | --- |
| Развитие `Field` | Description/error рисуются, но связи с control остаются ручными | Явное связывание ID/ARIA через дополнительный render prop; текущие children/htmlFor сохраняются |
| `Fieldset` | Семантическое имя группы и общее disabled-состояние | Нативные `fieldset/legend`, визуально секция с hairline |
| `RadioGroup` | Нативный выбор одного значения с групповым контрактом | `Radio` + `RadioGroup`, обычные строки с описанием |
| `CheckboxGroup` | Значения группы, FormData и контролируемое состояние | Группа поверх существующего `Checkbox`; select-all показывается композицией с indeterminate |
| `NumberInput` | Числовой контракт, пустое значение и единицы поверх базового Input | Нативный числовой ввод, типизированные значения и согласованное поведение редактирования |
| `Combobox` | Поиск и выбор варианта при сохранении фокуса в input | Локальные options и управляемый query; данные загружает приложение |
| `SelectPanel`, часть сценариев `TokenField` | Поиск и выбор нескольких известных значений | Новый `MultiSelect`, согласованный с Combobox. Apply/Cancel filter panel и произвольные токены имеют отдельные контракты |
| `Form`, `SettingsGroup`, `SettingsRow` | Рецепт полноценной формы/настроек на новых контролах | Нативный `form`, `Fieldset`, `Field`, `Stack` и `ListRow`; отдельный validation/schema engine в этап не входит |
| `ChoiceCards`, `CheckboxCards`, `ChipGroup` | Варианты представления выбора | Строки с label/description и существующие поверхности/кнопки; отдельные карточные семейства не обязательны |

`MultiSelect` — новое предлагаемое имя API. В проверенных старых снимках отдельного публичного компонента с таким именем нет: родственные задачи распределены между `SelectPanel`, `TokenField` и `CheckboxGroup`.

Подробный план: [06 — Forms & Selection](../plans/06-forms-and-selection.md).

## Обновление по этапу 7

[Этап 7](../plans/07-application-workbench.md) реализует 20 имён из следующего пула: Spinner, Progress, ProgressRing, Skeleton, Meter, BusyOverlay, DataState, Breadcrumbs, Pagination, Stepper, Drawer, ButtonGroup, SplitButton, CopyButton, InputGroup, InputAddon, PasswordInput, Highlight, Truncate, Timeline. Это новые композиции reload по текущим контрактам, не восстановление старого API. В таблицах ниже сохранена исходная оценка кандидатов; перечисленные 20 больше не являются пробелами.

## Остальной пул — исходные приоритеты после этапа 6

### Базовые состояния и навигация — высокий приоритет

| Кандидаты | Польза и границы |
| --- | --- |
| `Spinner`, `Progress`, `Skeleton` | Самостоятельные состояния загрузки и выполнения; у Button уже есть локальный spinner, но он не является публичным примитивом |
| `Meter`, `ProgressRing` | Измерение в диапазоне и круговой прогресс — разные семантики. `ProportionBar` показывает состав, не заменяет их; линейный progress/meter полезнее кольца на первом шаге |
| `BusyOverlay`, `DataState` | Повторная загрузка области и loading/error/empty/ready. Сначала простые feedback-примитивы, затем композиции; состояние запроса принадлежит приложению |
| `Breadcrumbs`, `Pagination` | Иерархия разделов и переходы по страницам; настоящие ссылки для навигации, без обязательного router |
| `Drawer`, `ShellMenuButton` | Узкий navigation/settings panel с фокусом и modal lifecycle; повторное использование фундамента Modal |
| `ContextMenu`, `MenuSub`, `MenuRadioGroup`, `MenuRadioItem` | Контекстный вызов, вложенные меню, одиночный выбор; текущий Menu покрывает лишь часть контракта |
| `Menubar`, `MenubarMenu` | Desktop File/Edit/View с общей keyboard-навигацией и переключением открытых меню; оценивать после расширения Menu |
| `ButtonGroup`, `SplitButton`, `InputGroup`, `InputAddon` | Монолитные группы с общей границей; keyboard pattern и фокус оцениваются вместе с контролами |
| `CopyButton`, `PasswordInput` | Частые небольшие действия: ошибки Clipboard и объявление результата; reveal-toggle с сохранением фокуса. Базовый password-ввод уже работает через Input |
| `Stepper` | Установка/импорт/пошаговая настройка. Нужен контракт состояния шагов, а не только цепочка кружков |

### Работа с данными и техническим содержимым — следующий крупный блок

| Кандидаты | Польза и границы |
| --- | --- |
| `Tree`, `TreeSelect` | Иерархия правил/ресурсов, keyboard tree и выбор узлов; TreeSelect после стабильного Tree и выбора |
| `DataTable`, `ColumnsMenu`, `SelectionBar` | Сортировка/фильтры/выбор строк/колонки/пагинация поверх Table. Виртуализация — отдельный измеримый сценарий, не обязательная отправная точка |
| `SelectPanel` с отложенным применением | Фильтры с Apply/Cancel, counts и draft state; не смешивать незаметно с immediate selection у MultiSelect |
| `TokenField`, `Editable` | Произвольные key:value фильтры и переименование; уникальные keyboard/validation contracts |
| `JsonView`, `LogView`, `Highlight`, `Truncate` | Основные сценарии технических панелей: раскрытие структур, поиск, копирование и длинный текст |
| `StickToBottom`, `RelativeTime`, `Timer`, `Timeline` | Журналы и история выполнения; без постоянных глобальных таймеров, с удержанием пользовательской позиции |
| `FileDrop`, `DateRange` | Импорт файлов и временной диапазон логов. Нативный file/date-time input — основа; загрузку и timezone-семантику определяет приложение. Старый DateRange — presets + native date-time, не полноценный календарь |
| `SortableList`, `OverflowList` | Порядок приоритетов и управление переполнением; нужен keyboard-путь и ясная модель состояния |

### Визуализация — расширять по типу данных

| Кандидаты | Когда нужны |
| --- | --- |
| `BarChart`, `BarsList`, `Tracker` | Сравнение категорий, top-N и история статусов; наиболее близки текущим ops/VPN-сценариям |
| `StackedBarChart`, `DonutChart`, `BulletChart`, `Gauge` | Состав, цель/факт, отдельное измерение; оценивать вместе с линейным Meter и ProportionBar, избегая дублирующих представлений без задачи |
| `Histogram`, `Heatmap`, `ScatterChart` | Распределения, матрицы и корреляции; отдельные задачи, не варианты AreaChart |
| `WaffleChart`, `Treemap` | Специальные представления состава; позднее, если таблица/столбцы хуже объясняют данные |

### Специальные сценарии и визуальные расширения — по запросу

| Кандидаты | Оценка |
| --- | --- |
| `RangeSlider`, `ColorPicker`, `ColorSwatches` | Полезны для диапазонов и редакторов темы; сложнее базового ввода, не блокируют выбранный этап |
| `Avatar`, `AvatarGroup`, `Thumbnail`, `ImageGrid`, `Lightbox` | Пользовательские профили и медиакаталоги; для базовой технической панели необязательны |
| `PinInput`, `QrCode` | Авторизация/обмен конфигурацией. Для OTP сначала проверить нативный input с autocomplete; QR — самостоятельная функция с размером алгоритма |
| `ConfirmButton`, `ConfirmHost` | Подтверждение уже собирается из Modal + Button. Асинхронный сервис подтверждений обосновывать повторным использованием |
| `HoverCard`, `Tour`, `ShortcutsSheet`, `TableOfContents` | Подсказки/обучение/навигация по длинному контенту; не вводить ради parity, хоткеи остаются opt-in |
| `FloatingWindow`, `Dock`, `DockSeparator` | Специальная desktop-композиция. BottomBar/NavRail закрывают базовую навигацию; плавающая оконная среда — отдельный продуктовый выбор |
| `PowerButton` | Крупное действие VPN/сервиса; базовое действие уже задают Button active/loading. Специальную графику определяет выбранный экран |
| `CodeEditor`, `SchemaForm` | Самостоятельные подсистемы редактора и генерации форм; объём/контракты обсуждаются отдельно после стабилизации базы |
| `RollingNumber`, `TextShimmer`, `MotionLayer` | Декоративные эффекты с ценой поддержки minimal/reduced motion; сейчас не нужны для полноты функций |
| `SvgArtwork`, `SvgBackdrop`, `SvgSurface` | Старые декоративные оболочки. Новая система использует Backdrop/Surface и статические текстуры; старый визуальный движок не переносится |

## Рекомендуемая очередность

1. **Этап 6, выбран:** формы и выбор, включая встроенные form/ARIA-контракты и реальный экран настроек.
2. **После него обсудить:** состояния загрузки/измерения и небольшие navigation/overlay-пробелы. Это кандидаты на один или несколько этапов, а не обещание единого большого релиза.
3. **Затем:** рабочие пространства данных, дерево, таблица и техническое содержимое — по конкретным приложениям.
4. **Визуализацию и специальные инструменты** добавлять при появлении соответствующих данных и сценариев.

Обратная совместимость со старым каталогом и перенос прежней архитектуры не являются целью. Текущие токены, поверхности, шрифты, экспортная модель и стилистика остаются основой каждого расширения.
