# Подключение Rootik и каталог API

Rootik — React 19 UI kit с нативным CSS и нулём обязательных runtime-зависимостей кроме `react` / `react-dom`. Стили подключаются отдельно; шрифты и Tabler — опционально. Версия 2.0.0 выпущена; API 1.x требует миграции.

ИИ-агентам: начните с [кратких принципов разработки приложения на Rootik](ai-agents.md). [llms.txt](../../llms.txt) содержит ссылки для загрузки документации по задаче.

Полное описание созданных компонентов и недостающих возможностей релиза 1.0 — в [ревизии по категориям](../component-audit.md).

## Минимальный интерфейс

Установите `rootik`, `react`, `react-dom`, подключите `rootik/styles.css` в entrypoint и используйте полный пример из [README](../../README.md#consumer). `RootikProvider` задаёт локальные токены, шрифт, режим и контейнер порталов. Можно разместить несколько провайдеров на странице.

Компоненты и типы импортируются из `rootik`. Внутренние пути `dist/*` и `src/*` не являются контрактом импорта. React 19 `ref` передаётся обычным пропом; компоненты принимают нативные атрибуты, `className` и `style` в соответствии с их TypeScript-сигнатурами.

## Опциональные расширения

```tsx
import "rootik/fonts.css";
import { SettingsIcon } from "rootik/icons";
import { IconButton } from "rootik";

export function SettingsButton() {
  return <IconButton aria-label="Настройки"><SettingsIcon /></IconButton>;
}
```

Для `rootik/icons` требуется установленный `@tabler/icons-react` (peer `>=3`). Без этого импорта ядро работает без Tabler. `Icon` в ядре принимает собственную SVG-графику; `TablerIcon icon={...}` и `withRootikIcon(...)` адаптируют другие иконки Tabler. `IconProvider` задаёт общие параметры геометрии.

`rootik/fonts.css` включает Golos Text и IBM Plex Mono с кириллицей и латиницей. Десять локальных woff2 и OFL-лицензии находятся в пакете, сетевой шрифтовой сервис не нужен. Без этого импорта используются системные fallback-шрифты. Основной `styles.css` не содержит `@font-face`.

## Каталог публичных инструментов

Сигнатуры пропов поставляются в декларациях пакета; актуальный список экспортов находится в [src/index.ts](../../src/index.ts), иконки — в [src/icons/index.ts](../../src/icons/index.ts).

| Семейство | Публичный API | Примеры |
| --- | --- | --- |
| Тема | `RootikProvider`, `useRootikTheme`, `createTheme`, `getPresetTheme`, `themePresets`, `themeToCssVars`, `extractThemeFromImage`; функции преобразования и контраста цвета | [Theme Lab](../../src/stories/theme-lab.stories.tsx), [темизация](theming-and-composition.md) |
| Фон и поверхности | `Backdrop`, `DotGrid`, `Surface` | [Surfaces Lab](../../src/stories/surfaces-lab.stories.tsx) |
| Структура | `Box`, `Stack`, `Grid`, `HairlineGrid`, `HairlineGridItem`, `Divider`, `ScrollArea` | [Layout Lab](../../src/stories/layout-lab.stories.tsx) |
| Каркас | `AppShell`, `TopBar`, `NavRail`, `useNavRail`, `BottomBar`, `SplitPane`, `Pane`, `StatusBar`, `SectionHeader` | [Full App Showcase](../../src/stories/full-app-showcase.stories.tsx) |
| Типографика | `Text`, `Heading`, `Label`, `Link`, `Code`, `CodeBlock`, `Kbd`, `Blockquote`, `Callout`, `Prose` | [Typography Lab](../../src/stories/typography-lab.stories.tsx) |
| Иконки | `Icon`, `IconProvider`, `useRootikIcons`, `ROOTIK_ICON_DEFAULTS`; опциональный `rootik/icons` | [Typography Lab](../../src/stories/typography-lab.stories.tsx) |
| Контент | `StatusDot`, `Badge`, `KeyValue`, `ProportionBar`, `List`, `ListRow`, `EmptyState` | [Content Lab](../../src/stories/content-lab.stories.tsx) |
| Контролы | `Button`, `IconButton`, `NavItem`, `NavGroup`, `SegmentedControl`, `Switch`, `Checkbox`, `Field`, `Input`, `Textarea`, `Select`, `Slider`, `SlashFilter`, `WindowControls` | [Controls Lab](../../src/stories/controls-lab.stories.tsx) |
| Формы и выбор | `Fieldset`, `Radio`, `RadioGroup`, `CheckboxGroup`, `NumberInput`, `Combobox`, `MultiSelect`; render-prop binding у `Field` | [Руководство](forms-and-selection.md), [Forms & Selection Lab](../../src/stories/forms-selection-lab.stories.tsx) |
| Оверлеи | `Modal`, `CommandPalette`, `Tooltip`, `Popover`, `Menu`, `MenuItem`, `MenuLabel`, `MenuSeparator`, `ToastProvider`, `useToast`, `Portal` | [Overlays & Data Lab](../../src/stories/overlays-data-lab.stories.tsx), [интеграция](overlays-and-ssr.md) |
| Данные | `Tabs`, `TabList`, `Tab`, `TabPanel`, `Accordion`, `AccordionItem`, `Table`, `TableHead`, `TableBody`, `TableRow`, `TableHeaderCell`, `TableCell` | [Data Regression](../../src/stories/data-regression.stories.tsx) |
| Состояния приложения | `Spinner`, `Progress`, `ProgressRing`, `Skeleton`, `Meter`, `BusyOverlay`, `DataState` | [Workbench](application-workbench.md) |
| Навигация и панели | `Breadcrumbs`, `Pagination`, `Stepper`, `Drawer` | [Workbench](application-workbench.md) |
| Составные действия и поля | `ButtonGroup`, `SplitButton`, `CopyButton`, `InputGroup`, `InputAddon`, `PasswordInput` | [Workbench](application-workbench.md) |
| Технический контент | `Highlight`, `Truncate`, `Timeline` | [Workbench](application-workbench.md) |
| Рабочие данные | `DataTable`, `ColumnsMenu`, `SelectionBar`, `Tree`, `SelectPanel` | [Данные и инспекторы](data-workspace.md) |
| Инспекторы и поток | `Editable`, `JsonView`, `LogView`, `StickToBottom`, `RelativeTime` | [Данные и инспекторы](data-workspace.md) |
| Расширенные формы | `TokenField`, `FileDrop`, `Calendar`, `DatePicker`, `DateRange`, `RangeSlider` | [Файлы, даты и диапазоны](extended-forms.md) |
| Desktop actions | `ContextMenu`, `MenuSub`, `MenuRadioGroup`, `MenuRadioItem`, `Menubar`, `MenubarMenu`, `Toolbar` | [Desktop-меню](desktop-actions.md) |
| Сервисы и навигация | `MasterDetail`, `ConfirmHost`/`useConfirm`, `ShortcutsSheet`, `TableOfContents` | [Workspace, очереди и документация](application-services-and-navigation.md) |
| Время и сигналы | `Timer`, `Spoiler`, `Indicator` | [Часы, длинный контент и уведомления](measured-content-and-time.md) |
| Цвет и палитры | `ColorPicker`, `ColorSwatches` | [OKLCH, alpha и формы](color-controls.md) |
| Коллекции | `TreeSelect`, `SortableList`, `OverflowList` | [Выбор, порядок и overflow](collections.md) |
| Графики и телеметрия | `Sparkline`, `AreaChart`, `LineChart`, `Legend`, `BarChart`, `BarsList`, `Tracker` | [Категории, линии и состояния](categorical-and-line-charts.md) |
| Artwork и motion | `SvgArtwork`, `SvgBackdrop`, `SvgSurface`, `MotionLayer`, `RollingNumber`, `TextShimmer` | [Статическая графика и доступные эффекты](artwork-and-motion.md) |
| Оконная среда | `FloatingWindow`, `Dock`, `DockSeparator`, `PowerButton`, `HoverCard`, `Tour` | [Окна, preview и обучение](desktop-environment-and-guidance.md) |
| Редакторы и schema | `CodeEditor`, `SchemaForm` | [Native code и поля по описанию](editors-and-schema-forms.md) |
| Media и коды | `Avatar`, `AvatarGroup`, `Thumbnail`, `ImageGrid`, `Lightbox`, `PinInput`, `QrCode` | [Изображения, OTP и QR](media-and-code-entry.md) |
| Распределения и матрицы | `Histogram`, `ScatterChart`, `Heatmap`, `Treemap` | [Числовые интервалы, XY и площади](distributions-and-matrices.md) |
| Состав и цели | `StackedBarChart`, `DonutChart`, `WaffleChart`, `BulletChart`, `Gauge` | [Доли, диапазоны и измерения](composition-and-targets.md) |

`Table` — композиционный HTML API. Для базового Table сортировку данных и обработку выбора выполняет приложение; визуальные `sortDirection` и `sortable` сами не меняют массив. Для закреплённой шапки используйте `stickyHeader` и при необходимости `maxHeight`: прокруткой владеет обёртка самой таблицы.

`DataTable` добавляет типизированные columns, сортировку/страницы и выбор по ID поверх Table. Режимы client/manual задаются отдельно от controlled ownership; фильтрация остаётся приложению.

`AreaChart` выравнивает все серии по общему индексу с началом в `0`, домен — максимальная длина серий и `labels`. Отсутствующие и нечисловые значения образуют пробелы, в HUD отображается `—`. Для рядов с разными временными отметками сначала нормализуйте их в приложении на общую шкалу. `Sparkline` предназначен для компактного отдельного ряда.

Нечисловой замер внутри ряда разрывает линию: если перед ним остался один замер, он показан отдельной точкой. Измерения по обе стороны пропуска не соединяются. В Data Regression пропуск теперь включается отдельной кнопкой «Имитировать пропуск»; обычный контрольный ряд содержит все пять замеров. На разреженных графиках (до 12 позиций) точки показывают фактические измерения и конец короткого ряда. Без явного tone серии получают цвета из палитры темы; явный tone сохраняется, dashed помогает различать близкие цвета.

## Состояние roadmap и дальнейшая работа

Полная [дорожная карта](../plans/component-completion-roadmap.md) завершена: этапы 9–20 реализовали 54 поведения, все 33 композиционных рецепта готовы и проверены. [Качественный аудит](../plans/22-catalogue-quality-audit.md) и [проверка совместимости](../plans/23-component-composition-compatibility.md) завершены; [известные ограничения](../reference/component-quality-audit-summary.md) и оставшиеся follow-ups отражены в [трекере](../todo.md).

Все 33 композиционных сценария старого каталога имеют [проверяемые рецепты](composition-recipes.md) на текущих компонентах; имена recipes не становятся новыми library exports.
