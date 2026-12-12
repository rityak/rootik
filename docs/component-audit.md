# Ревизия компонентов Rootik

**Дата:** 2026-12-10  
**Текущая версия:** рабочее дерево `reload`, 2.0.0 в разработке  
**База сравнения:** релиз `v1.0.0`, commit `a6a114a`  
**Этапы 8–20:** реализованы данные/формы, меню/коллекции, цветовые и временные контролы, сервисы навигации, категории/линии и состав/цели графиков. Этапы 16–17: распределения/матрицы и media/code entry; [план 17](plans/17-media-profiles-and-code-entry.md), source/installed/SSR, независимый QR decoder и 56 compiled TSX; весь каталог дополнен static artwork/motion — [план 20](plans/20-static-artwork-and-motion.md). Все [33 рецепта](guides/composition-recipes.md) проверены. Полная последовательность принята: 379 browser/format/catalogue и 56 TSX; [roadmap](plans/component-completion-roadmap.md) завершена.

## Как читать документ

Документ описывает публичные UI-компоненты, уже созданные в новой версии, и сопоставляет с ними **весь каталог публичных UI-компонентов релиза 1.0.0**. Нужность оценивается по сценарию и поведению. Совпадение имени не обещает совместимость props или всех возможностей старого API.

Источник текущего состояния — [src/index.ts](../src/index.ts) и [rootik/icons](../src/icons/index.ts). Релизный источник — [immutable index 1.0.0](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/index.ts) и модульные exports его package.json. Тег v1.0.0 совпадает с локальным main; beta и ещё не реализованные планы не считаются выпущенными компонентами.

| Статус | Значение |
| --- | --- |
| Есть | Компонент реально экспортируется из текущих исходников. Это не заявление о публикации 2.0 или полном совпадении со старым контрактом |
| Нужно | Отсутствует полезный повторяемый пользовательский контракт; включить в пул разработки, без автоматического начала реализации |
| Частично | Текущие примитивы покрывают основу, но конкретное поведение релизного компонента ещё отсутствует |
| Рецепт | Базовая задача собирается из существующих примитивов; отдельный экспорт старого имени не обязателен |
| Кандидат | Возможность релиза отсутствует целиком либо имеет только базовую опору; включена в обязательный roadmap, контракт уточняется перед реализацией |
| Декор | Старый визуальный эффект/движок; включён в roadmap и требует реализации в стиле reload |

## Итог по охвату

| Показатель | Количество |
| --- | ---: |
| Создано компонентов ядра, включая providers и составные части | 173 |
| Дополнительных компонентов в опциональном rootik/icons | 29 |
| Всего уникальных созданных компонентов core + optional icons | 202 |
| Публичных компонентных имён в релизе 1.0.0 | 163 |
| Релизных имён, совпадающих с нынешними экспортами | 130 |
| Остальных релизных имён, разобранных ниже | 33 |
| Из них: нужно | 0 |
| Из них: частично | 0 |
| Из них: рецепт | 33 |
| Из них: кандидат | 0 |
| Из них: декор | 0 |

Типы, hooks, обычные функции и константы не считаются компонентами. **29 optional icon adapters** не включены в 173 core; core `Icon` и `IconProvider` уже входят в эти 173. Private Picker/PortalScope/MenuContext, story-компоненты и внутренние render helpers не образуют отдельный публичный каталог.

В таблицах «В 1.0» отмечается **только точное совпадение имени**. Другие релизные соответствия находятся сразу под созданными компонентами той же категории. Каждый текущий публичный UI-компонент core и каждое релизное имя учтены ровно один раз. Это ревизия наличия и роли компонентов; совместимость каждой пропсы и каждого поведения 1.0 отдельно не заявляется.

## Категории

| Категория | Уже создано в core | Релизных имён для отдельного разбора |
| --- | ---: | ---: |
| [Тема, фон и поверхности](#foundation) | 10 | 4 |
| [Раскладка и прокрутка](#layout) | 10 | 6 |
| [Каркас приложения и навигация](#shell) | 18 | 6 |
| [Текст, типографика и документация](#typography) | 12 | 1 |
| [Контент, списки и сигналы](#content) | 18 | 4 |
| [Кнопки и действия](#actions) | 6 | 1 |
| [Формы, ввод и выбор](#forms) | 27 | 8 |
| [Загрузка, измерения и состояния данных](#feedback) | 7 | 0 |
| [Оверлеи, меню и уведомления](#overlays) | 20 | 3 |
| [Таблицы, вкладки и структуры данных](#data) | 19 | 0 |
| [Графики и телеметрия](#charts) | 16 | 0 |
| [Иконки](#icons) | 2 | 0 |
| [Изображения, профили и обмен данными](#media) | 6 | 0 |
| [Редакторы и генераторы интерфейса](#editors) | 2 | 0 |

<a id="foundation"></a>

## Тема, фон и поверхности

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [RootikProvider](../src/theme/rootik-provider.tsx) | Локальная тема, rich/minimal, масштаб, плотность и контейнер порталов. | То же имя |
| [Backdrop](../src/backdrop/backdrop.tsx) | Фон animated/baked/static/image/off с reduced-preferences fallback. | Другое/новое имя |
| [DotGrid](../src/backdrop/dot-grid.tsx) | Декоративная точечная сетка на текущих токенах и масштабе. | Другое/новое имя |
| [Surface](../src/primitives/surface.tsx) | Поверхность заданного материала, padding, границы и радиуса; без накопления вложенных blur. | Другое/новое имя |
| [ColorPicker](../src/controls/color-picker.tsx) | Native chooser, strict OKLCH/hex/rgb draft и alpha/channels; accepted CSS value в native форме, controlled/reset/required. | То же имя |
| [ColorSwatches](../src/controls/color-swatches.tsx) | Именованная палитра на native RadioGroup; stable IDs, alpha preview, labels/keyboard/required и invalid options. | То же имя |
| [SvgArtwork](../src/decor/artwork.tsx) | Static semantic circuit/grid/orbit paths, named/decorative SVG, no filter/geometry engine. | То же имя |
| [SvgBackdrop](../src/decor/artwork.tsx) | Baked static SVG masks, pointer-inert semantic backdrop; minimal/reduced-transparency fallback. | То же имя |
| [SvgSurface](../src/decor/artwork.tsx) | Existing Surface composition with baked decorative background and foreground content; no extra blur. | То же имя |
| [MotionLayer](../src/decor/motion.tsx) | Native hidden/inert preserves child state, optional CSS entrance; no deferred lifecycle. | То же имя |

Сопоставление с остальными компонентами релиза:

| Компонент релиза | Статус | Задача, текущая опора и что остаётся |
| --- | --- | --- |
| [AppearanceSettings](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/theme/settings.tsx) | Рецепт | Экран настройки внешнего вида. RootikProvider и текущие формы; schema-driven движка настроек пока нет. [Проверяемый рецепт](guides/composition-recipes.md#appearance-settings). |
| [Scope](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/theme/provider.tsx) | Рецепт | Локальное оформление вложенной области. Базовый сценарий покрывает вложенный RootikProvider. [Проверяемый рецепт](guides/composition-recipes.md#scope). |
| [Card](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/content/card.tsx) | Рецепт | Контейнер содержимого. Surface, Stack, Heading; отдельное карточное семейство не требуется. [Проверяемый рецепт](guides/composition-recipes.md#card). |
| [ChartPanel](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/charts/chart-panel.tsx) | Рецепт | Панель графика с заголовком/действиями. Surface, SectionHeader и AreaChart; новый контейнер не обязателен. [Проверяемый рецепт](guides/composition-recipes.md#chart-panel). |

<a id="layout"></a>

## Раскладка и прокрутка

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Box](../src/primitives/box.tsx) | Универсальная оболочка с native props, отступами и границами. | Другое/новое имя |
| [Stack](../src/primitives/stack.tsx) | Flex-раскладка: направление, gap, выравнивание и перенос. | Другое/новое имя |
| [Grid](../src/primitives/grid.tsx) | CSS Grid для колонок и адаптивной раскладки. | Другое/новое имя |
| [HairlineGrid](../src/primitives/hairline-grid.tsx) | Смежные области с тонкими разделительными линиями. | Другое/новое имя |
| [HairlineGridItem](../src/primitives/hairline-grid.tsx) | Ячейка HairlineGrid с собственным содержимым и границами. | Другое/новое имя |
| [Divider](../src/primitives/divider.tsx) | Горизонтальный или вертикальный разделитель. | То же имя |
| [ScrollArea](../src/primitives/scroll-area.tsx) | Область прокрутки по выбранной оси с оформлением Rootik. | Другое/новое имя |
| [StickToBottom](../src/primitives/stick-to-bottom.tsx) | Follow-scroll, пауза, возврат к концу и сохранение видимого anchor при append/trim. | То же имя |
| [Toolbar](../src/navigation/toolbar.tsx) | Панель с одним tab stop, roving arrows/Home/End, RTL/vertical, native input keys и repair при удалении/disabled. | То же имя |
| [OverflowList](../src/data/overflow-list.tsx) | Измеряемый priority overflow с реальными скрытыми действиями, одним DOM экземпляром, inert и focus repair. | То же имя |

Сопоставление с остальными компонентами релиза:

| Компонент релиза | Статус | Задача, текущая опора и что остаётся |
| --- | --- | --- |
| [ActionBar](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/layout/chrome.tsx) | Рецепт | Ряд действий. Stack, ButtonGroup, кнопки и меню. [Проверяемый рецепт](guides/composition-recipes.md#action-bar). |
| [PageHeader](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/layout/page.tsx) | Рецепт | Шапка страницы. SectionHeader, Heading, Text и слоты действий. [Проверяемый рецепт](guides/composition-recipes.md#page-header). |
| [PageBody](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/layout/page.tsx) | Рецепт | Область содержимого. Box/Stack/ScrollArea и текущие панели. [Проверяемый рецепт](guides/composition-recipes.md#page-body). |
| [Spacer](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/layout/chrome.tsx) | Рецепт | Свободное пространство. Flex/grid свойства текущей раскладки. [Проверяемый рецепт](guides/composition-recipes.md#spacer). |
| [SectionLabel](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/content/card.tsx) | Рецепт | Подпись секции. Label/Heading и SectionHeader. [Проверяемый рецепт](guides/composition-recipes.md#section-label). |
| [Scroller](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/data/scroller.tsx) | Рецепт | Оформленная прокрутка. Основа покрыта ScrollArea; дополнительные кнопки прокрутки — отдельная опция. [Проверяемый рецепт](guides/composition-recipes.md#scroller). |

<a id="shell"></a>

## Каркас приложения и навигация

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [AppShell](../src/layout/app-shell.tsx) | Каркас unified/framed/flush с фоном и слотами панелей приложения. | То же имя |
| [TopBar](../src/layout/top-bar.tsx) | Верхняя панель со слотами, опциональной границей и desktop drag region. | Другое/новое имя |
| [BottomBar](../src/layout/bottom-bar.tsx) | Нижняя панель приложения (inline/stacked/dock) с клавиатурной навигацией. | Другое/новое имя |
| [HeroBand](../src/layout/hero-band.tsx) | Бесшовная верхняя полоса состояния и управления под TopBar. | Другое/новое имя |
| [PageHeader](../src/layout/page-header.tsx) | Чистый полноширинный заголовок экрана для приложений и веб-панелей. | Другое/новое имя |
| [SettingsGroup](../src/layout/settings-group.tsx) | Секция одноколоночных настроек без вложенных карточек. | Другое/новое имя |
| [SettingsRow](../src/layout/settings-group.tsx) | Строка настройки с подписью, описанием и контролом справа. | Другое/новое имя |
| [NavRail](../src/layout/nav-rail.tsx) | Боковая навигационная область с expanded/collapsed состоянием. | Другое/новое имя |
| [NavItem](../src/controls/nav-item.tsx) | Навигационная кнопка или ссылка с active-состоянием, иконкой и подписью. | То же имя |
| [NavGroup](../src/controls/nav-item.tsx) | Группировка навигационных пунктов с заголовком. | То же имя |
| [SectionHeader](../src/layout/section-header.tsx) | Компактная шапка секции с содержимым и действиями. | Другое/новое имя |
| [StatusBar](../src/layout/status-bar.tsx) | Строка состояния с начальной и конечной группой элементов. | То же имя |
| [SplitPane](../src/layout/split-pane.tsx) | Две панели, pointer/keyboard resize, controlled/default размер и compact stacking. | Другое/новое имя |
| [MasterDetail](../src/layout/master-detail.tsx) | Desktop SplitPane и compact master/detail с Back, retained DOM/draft, safe focus, hidden/inert/local portals и native Modal pin. | То же имя |
| [Pane](../src/layout/split-pane.tsx) | Отдельная панель внутри раскладки. | Другое/новое имя |
| [WindowControls](../src/controls/window-controls.tsx) | Оконные кнопки minimal/windows/macos/auto с адаптацией к drag region. | Другое/новое имя |
| [Breadcrumbs](../src/navigation/breadcrumbs.tsx) | Цепочка разделов: nav/ol, настоящие ссылки и текущий пункт. | То же имя |
| [Pagination](../src/navigation/pagination.tsx) | Страницы с ограниченным числом кнопок, bounds и реальными href. | То же имя |
| [Stepper](../src/navigation/stepper.tsx) | Статические или интерактивные шаги со статусами и адаптацией в узком контейнере. | То же имя |
| [FloatingWindow](../src/desktop/floating-window.tsx) | Nonmodal Portal window, finite bounds, pointer draft/commit/cancel, keyboard handles, accepted rect and app-owned activation/zIndex. | То же имя |
| [Dock](../src/navigation/dock.tsx) | Toolbar composition with native roving/RTL/disabled actions and local overflow. | То же имя |
| [DockSeparator](../src/navigation/dock.tsx) | Native hr separator in Dock with logical orientation. | То же имя |

Сопоставление с остальными компонентами релиза:

| Компонент релиза | Статус | Задача, текущая опора и что остаётся |
| --- | --- | --- |
| [Sidebar](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/navigation/sidebar.tsx) | Рецепт | Боковая навигация. Базовый сценарий покрывают NavRail/NavItem/NavGroup. [Проверяемый рецепт](guides/composition-recipes.md#sidebar). |
| [TopNav](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/navigation/tabs.tsx) | Рецепт | Горизонтальная навигация. Ссылки/контролы и Stack. [Проверяемый рецепт](guides/composition-recipes.md#top-nav). |
| [ShellMenuButton](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/layout/app-shell.tsx) | Рецепт | Открытие мобильной навигации. IconButton и управляемый Drawer. [Проверяемый рецепт](guides/composition-recipes.md#shell-menu-button). |
| [TitleBar](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/layout/chrome.tsx) | Рецепт | Оконная шапка. TopBar с WindowControls и drag region. [Проверяемый рецепт](guides/composition-recipes.md#title-bar). |
| [Splitter](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/layout/splitter.tsx) | Рецепт | Две изменяемые панели. SplitPane поддерживает pointer/keyboard resize; проценты/storage старого API не обещаются. [Проверяемый рецепт](guides/composition-recipes.md#splitter). |
| [ResizablePanel](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/layout/resizable-panel.tsx) | Рецепт | Изменяемая область. Двухпанельный сценарий есть в SplitPane; самостоятельная кромка/многопанельность отдельно. [Проверяемый рецепт](guides/composition-recipes.md#resizable-panel). |

<a id="typography"></a>

## Текст, типографика и документация

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Text](../src/typography/text.tsx) | Текст с семантическим tone, размером, весом и mono-вариантом. | То же имя |
| [Heading](../src/typography/text.tsx) | Заголовок с HTML-уровнем и визуальной шкалой. | Другое/новое имя |
| [Label](../src/typography/text.tsx) | Подпись интерфейса или связанная подпись поля. | Другое/новое имя |
| [Link](../src/typography/text.tsx) | Текстовая ссылка в стиле Rootik. | Другое/новое имя |
| [Code](../src/typography/code.tsx) | Небольшой inline-фрагмент кода. | То же имя |
| [CodeBlock](../src/typography/code.tsx) | Многострочный блок кода с оформлением и дополнительной шапкой. | То же имя |
| [Kbd](../src/typography/code.tsx) | Визуальное представление клавиши или сочетания клавиш. | То же имя |
| [Blockquote](../src/typography/callout.tsx) | Цитата с монолитным боковым акцентом. | Другое/новое имя |
| [Prose](../src/typography/prose.tsx) | Типографическая оболочка стандартного HTML/Markdown-контента. | То же имя |
| [Spoiler](../src/content/spoiler.tsx) | Measured CSS-height clamp с Show more/less, controlled/default раскрытием, safe-focus pin и сохранением единственного children DOM/portal scope. | То же имя |
| [ShortcutsSheet](../src/overlays/shortcuts-sheet.tsx) | Сгруппированная справка в Modal: literal search/Kbd, empty/invalid IDs, query reset и responsive rows; hotkeys регистрирует приложение. | То же имя |
| [TableOfContents](../src/navigation/table-of-contents.tsx) | Native fragment links, Unicode/offset/focus/history и document/container scroll-spy с controlled active location и cleanup. | То же имя |

Сопоставление с остальными компонентами релиза:

| Компонент релиза | Статус | Задача, текущая опора и что остаётся |
| --- | --- | --- |
| [Disclosure](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/content/disclosure.tsx) | Рецепт | Раскрытие содержимого. Accordion или native details закрывают базовую задачу. [Проверяемый рецепт](guides/composition-recipes.md#disclosure). |

<a id="content"></a>

## Контент, списки и сигналы

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Callout](../src/typography/callout.tsx) | Сообщение с tone, заголовком, иконкой и содержимым. | То же имя |
| [Badge](../src/content/badge.tsx) | Компактная текстовая метка с вариантами оформления. | То же имя |
| [StatusDot](../src/content/status-dot.tsx) | Небольшой семантический индикатор статуса. | То же имя |
| [StatStrip](../src/content/stat-strip.tsx) | Компактная горизонтальная полоса метрик без карточной сетки. | Другое/новое имя |
| [KeyValue](../src/content/key-value.tsx) | Пара ключ—значение. | То же имя |
| [ProportionBar](../src/content/proportion-bar.tsx) | Составная полоса долей; показывает структуру, а не прогресс задачи. | Другое/новое имя |
| [EmptyState](../src/content/empty-state.tsx) | Пустое состояние с заголовком, описанием и действием. | То же имя |
| [List](../src/content/list.tsx) | Контейнер списка строк. | Другое/новое имя |
| [ListRow](../src/content/list.tsx) | Строка списка со слотами, active-состоянием и действиями. | Другое/новое имя |
| [Highlight](../src/content/highlight.tsx) | Безопасное выделение literal-совпадений в строке через mark. | То же имя |
| [Truncate](../src/content/truncate.tsx) | Однострочное сокращение текста; Tooltip включается при реальном overflow. | То же имя |
| [Timeline](../src/content/timeline.tsx) | Упорядоченная история событий с временем, описанием и текущим событием. | То же имя |
| [JsonView](../src/content/json-view.tsx) | Ограниченный JSON inspector: lazy tree, literal search, JSON Pointer и копирование без вызова getters. | То же имя |
| [LogView](../src/content/log-view.tsx) | Ограниченный журнал с уровнями/поиском, follow/pause и явным reference time. | То же имя |
| [RelativeTime](../src/content/relative-time.tsx) | Относительное время с явным now, UTC title и общим opt-in clock. | То же имя |
| [Timer](../src/content/timer.tsx) | Elapsed/countdown с explicit referenceTime, pause/resume/reset/onEnd once; общий visibility-aware clock и SSR. | То же имя |
| [Indicator](../src/feedback/indicator.tsx) | Anchored count/dot на Badge/StatusDot: max/zero/labels, logical corners/RTL и circle overlap; native child action сохраняется. | То же имя |
| [RollingNumber](../src/decor/motion.tsx) | Exact finite/missing accessible text and decorative CSS digit tracks; deterministic SSR, no timers. | То же имя |
| [TextShimmer](../src/decor/motion.tsx) | Semantic CSS sheen on string contents; plain text for minimal/reduced/forced colors. | То же имя |

Сопоставление с остальными компонентами релиза:

| Компонент релиза | Статус | Задача, текущая опора и что остаётся |
| --- | --- | --- |
| [Stat](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/content/card.tsx) | Рецепт | Показатель/KPI. Text/Heading, KeyValue, Badge и Sparkline. [Проверяемый рецепт](guides/composition-recipes.md#stat). |
| [Item](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/data/item.tsx) | Рецепт | Универсальная строка. Базовую композицию предоставляет ListRow. [Проверяемый рецепт](guides/composition-recipes.md#item). |
| [ItemGroup](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/data/item.tsx) | Рецепт | Группа строк. List, заголовки и разделители. [Проверяемый рецепт](guides/composition-recipes.md#item-group). |
| [Nest](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/content/card.tsx) | Рецепт | Вложенный контент/отступ. Stack/Box и секции; не заменяет будущую tree semantics. [Проверяемый рецепт](guides/composition-recipes.md#nest). |

<a id="actions"></a>

## Кнопки и действия

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Button](../src/controls/button.tsx) | Нативная кнопка с вариантами, tone, loading, active и bracket-оформлением. | То же имя |
| [IconButton](../src/controls/button.tsx) | Нативная кнопка для действия, представленного иконкой. | То же имя |
| [ButtonGroup](../src/controls/button-group.tsx) | Смежная группа кнопок с общей геометрией и обычным Tab-порядком. | То же имя |
| [SplitButton](../src/controls/split-button.tsx) | Основное действие и отдельный trigger существующего Menu. | То же имя |
| [CopyButton](../src/controls/copy-button.tsx) | Clipboard-действие с pending/success/error и защитой от устаревших async результатов. | То же имя |
| [PowerButton](../src/controls/power-button.tsx) | Native Button off/on/pending/error presentation; application owns connection and transitions. | То же имя |

Сопоставление с остальными компонентами релиза:

| Компонент релиза | Статус | Задача, текущая опора и что остаётся |
| --- | --- | --- |
| [ConfirmButton](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/controls/button.tsx) | Рецепт | Подтверждение действия. Button и Modal; готового специализированного wrapper нет. [Проверяемый рецепт](guides/composition-recipes.md#confirm-button). |

<a id="forms"></a>

## Формы, ввод и выбор

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Field](../src/controls/form.tsx) | Label, description/error и явный render-prop binding ID/ARIA к одному control. | То же имя |
| [Fieldset](../src/controls/fieldset.tsx) | Нативная группа fieldset/legend с общим disabled-состоянием. | То же имя |
| [Input](../src/controls/form.tsx) | Нативный input, слоты start/end и очистка; HTML type/form атрибуты. | То же имя |
| [Textarea](../src/controls/form.tsx) | Нативное многострочное поле ввода. | То же имя |
| [Select](../src/controls/form.tsx) | Нативный select с оформлением Rootik. | То же имя |
| [InputGroup](../src/controls/input-group.tsx) | Единый визуальный ряд полей, подписей и действий; не объединяет значения автоматически. | То же имя |
| [InputAddon](../src/controls/input-group.tsx) | Визуальная приставка или единица измерения внутри InputGroup. | То же имя |
| [PasswordInput](../src/controls/password-input.tsx) | Input password/text с reveal-кнопкой, сохранением выделения и native reset. | То же имя |
| [NumberInput](../src/controls/number-input.tsx) | Finite number/null, native min/max/step/validity, шаговые действия и единица. | То же имя |
| [Checkbox](../src/controls/checkbox.tsx) | Нативный checkbox, включая indeterminate и bracket-вариант. | То же имя |
| [CheckboxGroup](../src/controls/checkbox-group.tsx) | Группа значений; required означает хотя бы один доступный выбранный вариант. | То же имя |
| [Chip](../src/controls/chip.tsx) | Интерактивный безрамочный чип-пилюля для фильтров и быстрого выбора. | Другое/новое имя |
| [ChipGroup](../src/controls/chip.tsx) | Горизонтальная группа чипов с клавиатурной навигацией стрелками. | Другое/новое имя |
| [Radio](../src/controls/radio.tsx) | Нативный radio с подписью и визуальным состоянием. | Другое/новое имя |
| [RadioGroup](../src/controls/radio.tsx) | Один выбранный вариант, нативная клавиатура и form-контракт. | То же имя |
| [Switch](../src/controls/switch.tsx) | Переключатель логического значения в геометрии Rootik. | То же имя |
| [Slider](../src/controls/slider.tsx) | Один native range input; значение, min/max/step и клавиатура. | То же имя |
| [SegmentedControl](../src/controls/segmented-control.tsx) | Компактный выбор одного варианта из сегментов. | То же имя |
| [SlashFilter](../src/controls/slash-filter.tsx) | Поле быстрого фильтра; глобальный slash hotkey включается явно. | Другое/новое имя |
| [Combobox](../src/controls/combobox.tsx) | Поиск и выбор одного известного option ID; query и value независимы. | То же имя |
| [MultiSelect](../src/controls/multi-select.tsx) | Несколько известных ID, поиск и удаляемые метки; выбор применяется сразу. | Другое/новое имя |
| [TokenField](../src/controls/token-field.tsx) | Свободные уникальные токены, IME/validation, native required/reset и повторяющиеся значения формы. | То же имя |
| [Editable](../src/controls/editable.tsx) | Редактирование draft с Enter/Escape, проверкой и защитой async commit. | То же имя |
| [FileDrop](../src/controls/file-drop.tsx) | Native file input и drop: единый FileList/FormData, atomic validation и reset. | То же имя |
| [Calendar](../src/controls/calendar.tsx) | Клавиатурный date-only календарь: ISO day, явная referenceDate, ограничения и выбор месяца. | Другое/новое имя |
| [DatePicker](../src/controls/date-picker.tsx) | ISO date input с отдельным draft, native validity и компактным календарным Popover. | Другое/новое имя |
| [DateRange](../src/controls/date-range.tsx) | Пара date-only границ с preset, проверкой порядка/полноты и двумя именами формы. | То же имя |
| [RangeSlider](../src/controls/range-slider.tsx) | Два native range thumb с общим step base, ordered bounds и FormData. | То же имя |
| [PinInput](../src/controls/pin-input.tsx) | Один native OTP input: paste/autofill/IME, canonical value, full-length validity, controlled/reset/fieldset и accepted completion. | То же имя |

Сопоставление с остальными компонентами релиза:

| Компонент релиза | Статус | Задача, текущая опора и что остаётся |
| --- | --- | --- |
| [NativeSelect](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/controls/native-select.tsx) | Рецепт | Нативный выбор уже предоставляется текущим Select. [Проверяемый рецепт](guides/composition-recipes.md#native-select). |
| [SearchInput](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/controls/input.tsx) | Рецепт | Input type=search, clearable и SlashFilter покрывают базовый поиск. [Проверяемый рецепт](guides/composition-recipes.md#search-input). |
| [Form](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/forms/form.tsx) | Рецепт | Native form плюс Field/Fieldset и контролы; отдельного form-state/validation engine нет. [Проверяемый рецепт](guides/composition-recipes.md#form). |
| [SettingsGroup](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/forms/settings-list.tsx) | Рецепт | Группа настроек. Fieldset, Stack и заголовки. [Проверяемый рецепт](guides/composition-recipes.md#settings-group). |
| [SettingsRow](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/forms/settings-list.tsx) | Рецепт | Строка настройки. Field/ListRow и control; не требуется новое имя для той же композиции. [Проверяемый рецепт](guides/composition-recipes.md#settings-row). |
| [ChoiceCards](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/controls/choice.tsx) | Рецепт | Одиночный выбор. RadioGroup/SegmentedControl и текущие поверхности вместо старого карточного оформления. [Проверяемый рецепт](guides/composition-recipes.md#choice-cards). |
| [CheckboxCards](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/controls/choice.tsx) | Рецепт | Множественный выбор. CheckboxGroup и собственное содержимое строки. [Проверяемый рецепт](guides/composition-recipes.md#checkbox-cards). |
| [ChipGroup](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/controls/choice.tsx) | Рецепт | Компактные варианты выбора. Текущие selection controls; отдельная стилистика не переносится. [Проверяемый рецепт](guides/composition-recipes.md#chip-group). |

<a id="feedback"></a>

## Загрузка, измерения и состояния данных

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Spinner](../src/feedback/spinner.tsx) | Индикатор ожидания: декоративный без имени либо доступный status с label. | То же имя |
| [Progress](../src/feedback/progress.tsx) | Линейный native progress: determinate/indeterminate и корректный диапазон. | То же имя |
| [ProgressRing](../src/feedback/progress.tsx) | Круговой SVG-прогресс с progressbar semantics. | То же имя |
| [Skeleton](../src/feedback/skeleton.tsx) | Декоративные placeholders заданного размера и количества строк. | То же имя |
| [Meter](../src/feedback/meter.tsx) | Native meter для квоты, уровня или другого измерения с границами. | То же имя |
| [BusyOverlay](../src/feedback/busy-overlay.tsx) | Блокирует область через inert, сохраняя DOM/поля и локальные floating portals. | То же имя |
| [DataState](../src/feedback/data-state.tsx) | Loading/error/empty/ready с retry; запросом владеет приложение. | То же имя |

<a id="overlays"></a>

## Оверлеи, меню и уведомления

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Modal](../src/overlays/modal.tsx) | Native modal dialog с заголовком, описанием, footer и возвратом фокуса. | Другое/новое имя |
| [Drawer](../src/overlays/drawer.tsx) | Modal с боковой/верхней/нижней геометрией и прокручиваемым body. | То же имя |
| [CommandPalette](../src/overlays/command-palette.tsx) | Диалог поиска команд с клавиатурой; mod+k подключается явно. | То же имя |
| [Popover](../src/overlays/popover.tsx) | Popup у trigger с flip/clamp, controlled/default open и dismissal. | То же имя |
| [Tooltip](../src/overlays/tooltip.tsx) | Подсказка по hover/focus с описанием реального focusable trigger. | То же имя |
| [Portal](../src/overlays/portal.tsx) | Hydration-safe portal в локальный scope/provider либо явный container. | Другое/новое имя |
| [Menu](../src/overlays/menu.tsx) | Меню действий на Popover с клавиатурой и закрытием одного верхнего слоя. | То же имя |
| [MenuItem](../src/overlays/menu.tsx) | Пункт действия; selected добавляет checkbox semantics, closeOnSelect управляет закрытием. | То же имя |
| [MenuLabel](../src/overlays/menu.tsx) | Неинтерактивный заголовок группы внутри Menu. | То же имя |
| [MenuSeparator](../src/overlays/menu.tsx) | Разделитель пунктов Menu. | То же имя |
| [ToastProvider](../src/overlays/toast.tsx) | Область и контекст уведомлений для useToast, включая действия и timeout lifecycle. | Другое/новое имя |
| [ConfirmHost](../src/overlays/confirm.tsx) | Scoped FIFO confirm/prompt через useConfirm, native Modal/form, async validation guards, AbortSignal/cancelAll/unmount и StrictMode. Без global singleton/OS fallback. | То же имя |
| [ContextMenu](../src/overlays/context-menu.tsx) | Контекстные действия у координат pointer или Shift+F10, viewport clamp, native dialog scope и focus origin. | То же имя |
| [MenuSub](../src/overlays/menu-sub.tsx) | Вложенные уровни Menu с keyboard/hover, sibling switching и закрытием всей ветки при выборе. | То же имя |
| [MenuRadioGroup](../src/overlays/menu-radio.tsx) | Контекст одиночного выбора команд меню с controlled/default value. | То же имя |
| [MenuRadioItem](../src/overlays/menu-radio.tsx) | Menuitemradio с checked/disabled, единственным value change и closeOnSelect. | То же имя |
| [Menubar](../src/overlays/menubar.tsx) | Desktop bar с roving focus и одной открытой value, переключением roots и Tab exit. | То же имя |
| [MenubarMenu](../src/overlays/menubar.tsx) | Именованный пункт Menubar с popup Menu, keyboard first/last entry и hover switching. | То же имя |
| [HoverCard](../src/overlays/hover-card.tsx) | Popover preview with gap/focus timers, explicit pin/interactive focus and safe dismissal/cleanup. | То же имя |
| [Tour](../src/overlays/tour.tsx) | Bounded keyed steps, live/missing targets, static outline/position, nonmodal focus/navigation and cleanup. | То же имя |

Сопоставление с остальными компонентами релиза:

| Компонент релиза | Статус | Задача, текущая опора и что остаётся |
| --- | --- | --- |
| [Dialog](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/overlays/dialog.tsx) | Рецепт | Базовая модалка представлена Modal; совместимость старых props не обещается. [Проверяемый рецепт](guides/composition-recipes.md#dialog). |
| [Toaster](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/overlays/toast.tsx) | Рецепт | Уведомления представлены ToastProvider/useToast. [Проверяемый рецепт](guides/composition-recipes.md#toaster). |
| [MenuCheckboxItem](https://github.com/rityak/rootik/blob/a6a114ae90a8e7a62ce7c484d5eb580f2637c737/src/navigation/menu.tsx) | Рецепт | MenuItem selected уже предоставляет checkbox semantics. [Проверяемый рецепт](guides/composition-recipes.md#menu-checkbox-item). |

<a id="data"></a>

## Таблицы, вкладки и структуры данных

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Tabs](../src/data/tabs.tsx) | Контейнер вкладок с controlled/default value и доступными связями панелей. | То же имя |
| [TabList](../src/data/tabs.tsx) | Список кнопок вкладок и клавиатурная навигация. | Другое/новое имя |
| [Tab](../src/data/tabs.tsx) | Кнопка выбора одной вкладки. | Другое/новое имя |
| [TabPanel](../src/data/tabs.tsx) | Панель конкретной вкладки, включая keepMounted. | То же имя |
| [Accordion](../src/data/accordion.tsx) | Контейнер раскрываемых секций с single/multiple поведением. | Другое/новое имя |
| [AccordionItem](../src/data/accordion.tsx) | Отдельная раскрываемая секция Accordion. | Другое/новое имя |
| [Table](../src/data/table.tsx) | Композиционная native table со scroll wrapper/sticky header; модель данных задаёт приложение. | То же имя |
| [TableHead](../src/data/table.tsx) | Нативный thead. | Другое/новое имя |
| [TableBody](../src/data/table.tsx) | Нативный tbody. | Другое/новое имя |
| [TableRow](../src/data/table.tsx) | Нативная строка с визуальным active/interactive состоянием. | Другое/новое имя |
| [TableHeaderCell](../src/data/table.tsx) | Нативный th; sort button/aria-sort сообщает намерение, но сам не сортирует rows. | Другое/новое имя |
| [TableCell](../src/data/table.tsx) | Нативный td с align/numeric/mono/truncate вариантами. | Другое/новое имя |
| [DataTable](../src/data/data-table.tsx) | Generic native table: стабильная сортировка, client/manual страницы и выбор по ID. | То же имя |
| [ColumnsMenu](../src/data/columns-menu.tsx) | Видимость колонок через Menu с защитой обязательной и последней видимой. | То же имя |
| [SelectionBar](../src/data/selection-bar.tsx) | Групповые действия с количеством выбранных и явной опорой возврата фокуса. | То же имя |
| [Tree](../src/data/tree.tsx) | Одновыборное дерево: roving focus, typeahead, collapse/remove repair и controlled expansion. | То же имя |
| [SelectPanel](../src/data/select-panel.tsx) | Поиск/checkbox draft фильтра с Apply/Cancel, отдельно от applied values. | То же имя |
| [TreeSelect](../src/data/tree-select.tsx) | Иерархический выбор через Tree/dialog: query отдельно от принятого ID, native forms/reset/disabled и поиск с ancestors. | То же имя |
| [SortableList](../src/data/sortable-list.tsx) | Generic keyed порядок с keyboard/pointer draft/commit/cancel, pinned disabled slots и сохранением focus/state. | То же имя |

Все релизные компонентные имена этой категории теперь представлены; props и полный старый контракт отдельно не обещаются.

<a id="charts"></a>

## Графики и телеметрия

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Sparkline](../src/telemetry/sparkline.tsx) | Компактный ряд на кубических кривых Безье с fill и конечной точкой. | То же имя |
| [AreaChart](../src/telemetry/area-chart.tsx) | Несколько рядов на общей оси, legend/HUD, crosshair и пропуски; sparse samples отмечены точками. | Другое/новое имя |
| [LineChart](../src/telemetry/line-chart.tsx) | Unfilled linear/smooth/step renderer, signed bounds, shared-index gaps, keyboard/HUD, visibility и полная accessible data table. | То же имя |
| [Legend](../src/telemetry/legend.tsx) | Native fieldset/list/button rows, named values и line/square/dot, controlled/default hidden IDs, disabled/aria-pressed и стабильная палитра при фильтрации. | То же имя |
| [BarChart](../src/telemetry/bar-chart.tsx) | Grouped categorical series, vertical/horizontal signed geometry от zero baseline, missing/zero, bounds и active ID/pointer/keyboard/table. | То же имя |
| [BarsList](../src/telemetry/bars-list.tsx) | Native ranking list с signed tracks, stable immutable sorting, missing values и optional native row actions. | То же имя |
| [Tracker](../src/telemetry/tracker.tsx) | Named interval/status/glyph HUD и native Toolbar roving: disabled/RTL/dynamic focus, app-owned history. | То же имя |
| [StackedBarChart](../src/telemetry/stacked-bar-chart.tsx) | Signed absolute/percent stacks с независимой нормализацией сторон, vertical/horizontal, overflow-safe geometry, visibility/active ID, keyboard/pointer и таблицей исходных измерений. | То же имя |
| [DonutChart](../src/telemetry/donut-chart.tsx) | Статический состав неотрицательных долей, включая полное кольцо; scaled sums, zero/missing, stable tones, native Legend и data table. | То же имя |
| [BulletChart](../src/telemetry/bullet-chart.tsx) | Измерение, цель и именованные интервалы на общей шкале; clamped geometry сохраняет исходные значения в тексте/таблице, finite native meter и missing state. | То же имя |
| [Gauge](../src/telemetry/gauge.tsx) | Статическая полукруглая шкала с needle/target, finite/reversed/equal bounds, native measurement semantics и исходными значениями независимо от clipping. | То же имя |
| [WaffleChart](../src/telemetry/waffle-chart.tsx) | Дискретный состав с ограниченным числом клеток, deterministic largest-remainder allocation, native Legend и таблицей исходных величин через formatValue. | То же имя |
| [Histogram](../src/telemetry/histogram.tsx) | Numeric bins/counts, nonuniform explicit edges, singleton impulse, bounded auto edges, raw sample evidence и accepted inspection. | То же имя |
| [Heatmap](../src/telemetry/heatmap.tsx) | Native sparse matrix, readable values/intensity, coordinates/budget validation, optional roving/RTL/focus repair и accepted active cell. | То же имя |
| [ScatterChart](../src/telemetry/scatter-chart.tsx) | Independent finite XY pairs, clipping без edge invention, nearest pointer/input-order inspection, Legend и raw table. | То же имя |
| [Treemap](../src/telemetry/treemap.tsx) | Bounded hierarchy, scaled slice/dice, leaf weights/full paths, top-level visibility, zero/missing и optional inspection. | То же имя |

Все релизные имена этой категории представлены; новый контракт описан в [руководстве](guides/distributions-and-matrices.md).

<a id="icons"></a>

## Иконки

Уже созданы:

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Icon](../src/icons/icon.tsx) | Оболочка произвольной SVG-графики с размером, tone и доступным именем. | Другое/новое имя |
| [IconProvider](../src/icons/icon.tsx) | Общие параметры иконок, включая stroke и масштаб. | Другое/новое имя |

Опциональный импорт `rootik/icons`: **28 готовых иконок + TablerIcon**. Icon/IconProvider реэкспортируются из core и повторно не считаются. Нужен optional peer `@tabler/icons-react`; обычное ядро его не требует.

Таблица перечисляет все созданные адаптеры Rootik, а не весь сторонний каталог Tabler. Другие Tabler-иконки доступны через TablerIcon/withRootikIcon. Исторический namespace icons не включён в 163 UI-компонента и не задаёт требование копировать каждое прежнее имя иконки.

| Экспорт | Что представляет |
| --- | --- |
| [ActivityIcon](../src/icons/tabler.tsx) | активность/телеметрия |
| [AlertTriangleIcon](../src/icons/tabler.tsx) | предупреждение |
| [CheckIcon](../src/icons/tabler.tsx) | подтверждение/успех |
| [ChevronDownIcon](../src/icons/tabler.tsx) | раскрытие вниз |
| [ChevronRightIcon](../src/icons/tabler.tsx) | раскрытие вправо/переход |
| [CommandIcon](../src/icons/tabler.tsx) | команды/сочетания клавиш |
| [CopyIcon](../src/icons/tabler.tsx) | копирование |
| [GlobeIcon](../src/icons/tabler.tsx) | сеть/мир |
| [InfoCircleIcon](../src/icons/tabler.tsx) | информация |
| [LayersIcon](../src/icons/tabler.tsx) | слои |
| [LockIcon](../src/icons/tabler.tsx) | блокировка/защита |
| [MinusIcon](../src/icons/tabler.tsx) | удаление/уменьшение |
| [MoonIcon](../src/icons/tabler.tsx) | тёмный режим |
| [NetworkIcon](../src/icons/tabler.tsx) | сетевые связи |
| [RefreshIcon](../src/icons/tabler.tsx) | обновление |
| [RouteIcon](../src/icons/tabler.tsx) | маршрут |
| [SearchIcon](../src/icons/tabler.tsx) | поиск |
| [ServerIcon](../src/icons/tabler.tsx) | сервер/узел |
| [SettingsIcon](../src/icons/tabler.tsx) | настройки |
| [ShieldCheckIcon](../src/icons/tabler.tsx) | проверенная защита |
| [ShieldIcon](../src/icons/tabler.tsx) | защита |
| [ShieldOffIcon](../src/icons/tabler.tsx) | отключённая защита |
| [SidebarToggleIcon](../src/icons/tabler.tsx) | боковая панель |
| [SparklesIcon](../src/icons/tabler.tsx) | выделенное/специальное действие |
| [SquareIcon](../src/icons/tabler.tsx) | квадратный маркер |
| [SunIcon](../src/icons/tabler.tsx) | светлый режим |
| [TablerIcon](../src/icons/tabler.tsx) | адаптер произвольной Tabler-иконки к параметрам Rootik |
| [TerminalIcon](../src/icons/tabler.tsx) | терминал/логи |
| [XIcon](../src/icons/tabler.tsx) | закрытие/очистка |

<a id="media"></a>

## Изображения, профили и обмен данными

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [Avatar](../src/media/avatar.tsx) | Named image/Unicode initials и source-keyed error fallback; presence компонуется с Indicator. | То же имя |
| [AvatarGroup](../src/media/avatar.tsx) | Keyed native list, bounded visible people и truthful overflow count. | То же имя |
| [Thumbnail](../src/media/thumbnail.tsx) | Native figure/img/caption, alt, cover/contain и source-keyed fallback. | То же имя |
| [ImageGrid](../src/media/image-grid.tsx) | Responsive keyed media list, optional native selection/actions и disabled items. | То же имя |
| [Lightbox](../src/media/lightbox.tsx) | Modal image viewer, stable IDs, keyboard/RTL, disabled/removal/rejection и native focus return. | То же имя |
| [QrCode](../src/media/qr-code.tsx) | Local UTF-8/ECI, ECC L versions 1–10, quiet zone, bounded payload и independent decoder verification. | То же имя |

Все релизные имена этой категории представлены; новый контракт — [media guide](guides/media-and-code-entry.md).

<a id="editors"></a>

## Редакторы и генераторы интерфейса

| Компонент | Назначение и текущая граница | В 1.0 |
| --- | --- | --- |
| [CodeEditor](../src/editors/code-editor.tsx) | Native textarea, bounded line-number text/gutter, controlled/default text/reset, opt-in indentation and Tab escape; без IDE/parser engine. | То же имя |
| [SchemaForm](../src/editors/schema-form.tsx) | Typed bounded flat field schema, scalar values, native controls/errors/validity/FormData/reset/disabled and optional canonical submit. | То же имя |

Все релизные имена этой категории представлены; новый контракт — [guide](guides/editors-and-schema-forms.md).

## Дополнения этапа 8, которых не было в релизе

Calendar и DatePicker созданы в этапе 8 как date-only фундамент для DateRange. В релизе 1.0.0 они не были самостоятельными публичными компонентами, поэтому не учитываются как потерянные релизные имена. Остальные 14 новых API переосмысляют исторические сценарии в текущих токенах и контрактах React 19.

## Поддерживающий API и ресурсы — не компоненты

| Группа | Уже доступно |
| --- | --- |
| Тема | createTheme, getPresetTheme, themePresets, themeToCssVars, useRootikTheme, extractThemeFromImage |
| Цвет | parseColorToOklch, formatOklch, oklchToSrgb, srgbToOklch, contrastRatio |
| Контексты | useNavRail, useRootikIcons, useToast, useConfirm |
| Настройка иконок | ROOTIK_ICON_DEFAULTS; withRootikIcon из optional rootik/icons |
| Ресурсы | rootik/styles.css, опциональный rootik/fonts.css, Golos Text/IBM Plex Mono и OFL-лицензии |

Старые low-level Floating и MenuContext исключены из компонентного счёта: в reload позиционирование и menu context приватные, Portal публичный. Старые hooks/format/virtual/selection helpers не объявляются восстановленными по одному факту наличия похожего компонента. Их публичность оценивается отдельно при необходимости.

## Итог полной roadmap

Все 87 строк исходного остатка реализованы: 54 самостоятельных поведения и 33 проверяемых рецепта. Все 163 исторических UI-имени учтены ровно один раз: 130 совпадают с текущими экспортами, 33 покрыты скомпилированными/SSR/installed рецептами. Неразобранных кандидатов, декора, частичных и нужных сценариев нет.

Каталог содержит 173 core + 29 optional компонентов; автоматическая [проверка учёта](scripts/verification/catalogue.spec.ts) сверяет exports, уникальные строки, точные соответствия и recipe anchors. Проверки поведения и ограничения нового API описаны в guide/плане каждой группы. Совпадение имени по-прежнему не обещает старых props или старого geometry/editor engine.

За пределами принятого каталога остаются отдельные расширения: измеримая виртуализация, resize/reorder колонок и сложные time/timezone календари. Они требуют нового обсуждения/плана и не являются незакрытой частью этих 87 строк.

Справочно: [состав и цели](guides/composition-and-targets.md), [подключение и API](guides/getting-started.md), [первое сравнение main/beta](reference/component-gap-analysis.md), [разбор перед этапом 8](reference/component-gap-analysis-stage-08.md).
