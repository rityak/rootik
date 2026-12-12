# Decisions (ADR)

Постоянные архитектурные и проектные решения по **Rootik 2.0**.
Меняются только после явного обсуждения и согласования. Временный контекст этапа сюда не пишется (он живёт в `docs/memory.md`).

---

## DEC-001 — Чистый перезапуск V2 на ветке `reload`

- **Статус:** принято
- **Суть:** Старая реализация v1 и черновая v2-бета полностью отброшены. Новая версия разрабатывается с чистого листа на ветке `reload` с целевой версией `2.0.0`.
- **Стек базы:** React 19 (peer), Vite library mode, строгий TypeScript, Biome, Ladle для разработки и визуальной проверки.

## DEC-002 — Разработка снизу вверх (Bottom-Up)

- **Статус:** принято
- **Суть:** Сначала проектируются и доводятся до идеала фундаментальные визуальные слои, и только затем строятся компоненты поверх них:
  1. **Этап 1 — Цвета, фон, поверхности и лейаут:** OKLCH-темизация, `Backdrop`, лестница поверхностей (`Surface`), каркас приложений (`AppShell`, `TopBar`, `NavRail`, `BottomBar`, `SplitPane`, `StatusBar`, сетки).
  2. **Этап 2 — Типографика и базовые примитивы контента:** полная типографическая шкала, шрифты, иконки, микро-бейджи, списки/строки.
  3. **Этап 3 — Интерактивные контролы и оконный хром:** кнопки, переключатели, `WindowControls`, инпуты, слэш-фильтры, скролл/выделения.
  4. **Этап 4 — Сложные паттерны и визуализация:** оверлеи (`⌘K` Command Palette, модалки, тосты), таблицы/аккордеоны, SVG-графики и телеметрия.

## DEC-003 — Гибридный подход к стилям (Modern CSS + TS-управление токенами)

- **Статус:** принято
- **Суть:** Runtime CSS-in-JS не используется. Все стили пишутся на современном нативном CSS внутри `@layer rootik` и собираются в единый `dist/styles.css`. Динамика (темы, палитры, прозрачность, плотность, режимы поверхностей, размер шрифта) управляется из TypeScript через CSS custom properties (`--rk-*`) и `data-*` атрибуты.
- **Почему:** Ноль runtime-зависимостей, полная совместимость с React 19 / SSR / RSC, отсутствие оверхеда на пересчёт стилей при работе с прозрачностью и `backdrop-filter`.

## DEC-004 — Цветовая система в OKLCH по модели семантических ролей (Noctalia Shell / M3)

- **Статус:** принято
- **Суть:** Цветовая система строится на `oklch()`, `color-mix()` и едином центре семантических ролей (по принципу тайлинговых оболочек вроде Noctalia Shell / Material 3):
  - **Поверхности:** `void`, `shell`, `workspace`, `surface`, `surface-raised`, `recessed`, `statusbar`, `elevated`.
  - **Текст (`on-*`):** `fg-primary`, `fg-secondary`, `fg-muted`, `fg-disabled`.
  - **Разделители:** `hairline`, `hairline-subtle`, `hairline-strong` (с лёгким подкрашиванием в тон базы).
  - **Акценты (3 группы):** `primary`, `secondary`, `tertiary` (у каждой `base`, `on-*`, `container`, `on-container`) — автоматически питают фоновую атмосферу (`--rk-mist-1/2/3`).
  - **Статусы:** `success`, `info`, `warning`, `danger`.
- **Дефолтная база:** адаптация **One Dark Pro Night Flat** (`oneDarkNight`, рабочая база `#16191d` / `oklch(0.213 0.011 255)`). Дополнительные встроенные пресеты: `cobaltMonolith`, `obsidianAmber`.
- **Режимы:** dark-first по умолчанию + генерация `light` и опция `pureBlack` (OLED-чёрный фон).
- **Runtime-темизация из картинки:** встроенный zero-dep экстрактор `extractThemeFromImage()` (через offscreen `<canvas>`), генерирующий контрастную OKLCH-тему из любого фонового изображения прямо в браузере/WebView.

## DEC-005 — Статическая (запечённая) SVG-графика и производительный `Backdrop`

- **Статус:** принято
- **Суть:**
  - Фоновый шум (`FilmGrain`), сетки и паттерны запекаются в статический `data:image/svg+xml` (без анимации живых SVG-фильтров).
  - Динамический фоновый туман (`Backdrop`) поддерживает 4 режима:
    - `animated` — 12-стоповый анти-бандинговый `<canvas>` в пониженном внутреннем разрешении (макс. `~320×200` с аппаратным bilinear-масштабированием на 100% окна, ~24–30fps, авто-пауза при скрытии вкладки и `prefers-reduced-motion`);
    - `baked` — 1 кадр тумана на том же лёгком буфере с заморозкой до смены темы (0% CPU в простое);
    - `static` — чистые CSS-градиенты на `--rk-mist-*` (0% JS/CPU);
    - `image` — пользовательское фоновое изображение (обои) под полупрозрачной оболочкой.

## DEC-006 — Политика нулевых runtime-зависимостей

- **Статус:** принято
- **Суть:** Библиотека не имеет runtime-зависимостей кроме `peerDependencies` (`react`, `react-dom`). Любое исключение (например, для сложных оверлеев в будущем) требует отдельного решения в этом файле.

## DEC-007 — Тайл-монолит и два режима оболочки (`framed` и `flush`)

- **Статус:** принято
- **Суть:** Интерфейс строится как тайловый композитор поверх единого глобального фона — без «карточного супа», с нарезкой смежных панелей волосяными линиями `1px`.
- **Два равноправных режима `AppShell`:**
  - `framed` (ориентир — `miray_tun`): полупрозрачная внешняя оболочка с топ-баром и меню напрямую на фоне + единый скруглённый (`10px`) плотный монолит рабочей зоны внутри (для десктопных приложений / VPN-клиентов).
  - `flush` (ориентир — `aether_tun`): стыковка всех панелей `1px`-линиями от края до края без внешнего отступа и без скругления монолита (для веб-панелей / админок / ops-дашбордов).
- **Целевые платформы:** веб-панели, десктопные WebView-приложения (Tauri / Electron) и мобильные клиенты (адаптация `NavRail` + `BottomBar`).
- **Оконный хром:** внешняя рамка, `dragRegion` и кнопки окна (`WindowControls`) делаются опциональными подключаемыми частями, а не жёстко вшитым хромом.

## DEC-008 — Фундаментальный режим Minimalism / High-Clarity (Accessibility-first)

- **Статус:** принято
- **Суть:** На уровне ядра (`RootikProvider`, `clarity="rich" | "minimal"`) заложен первоклассный режим минимализма (с авто-реакцией на `prefers-reduced-motion` и `prefers-reduced-transparency`).
- **Поведение в `minimal`:** полностью отключаются фоновые анимации, туман, градиенты, `film-grain`, полупрозрачность и `backdrop-filter`; вместо них используются чистые сплошные высококонтрастные поверхности и чёткие `1px`-границы.

## DEC-009 — Правило одного блюра (Non-Compounding Surfaces)

- **Статус:** принято
- **Суть:** `backdrop-filter` применяется только на слое `shell` (и опционально на подложке модальных оверлеев). Внутри `workspace` (`~97%` непрозрачности) и при вложении `Surface` внутрь `Surface` используется строго ступенчатая непрозрачная/почти непрозрачная шкала тонов — вложенный блюр и двойное затемнение программно запрещены на уровне CSS.

## DEC-010 — Масштабируемая типографическая база (`0.8125rem` / `13px` + `--rk-scale`)

- **Статус:** принято
- **Суть:** Базовый размер шрифта по умолчанию — `0.8125rem` (`13px` при стандартном `16px` в браузере, чтобы уважать системный масштаб шрифта пользователя). Высоты панелей, отступы, радиусы и ритм интерфейса масштабируются пропорционально `--rk-font-size` через `--rk-scale` внутри `.rk-root` (с полами читаемости `--rk-text-xs >= 11px`, `--rk-text-sm >= 12px` и мобильным iOS `16px` input guard).
- **Шрифтовая пара по умолчанию:** **`Golos Text`** (вариативный `400..900`, прямой) + **`IBM Plex Mono`** (`400`, `500`, `600` + нативный курсив `400-italic`), обе с эталонной кириллицей и латиницей + универсальными системными фолбэками под macOS, Windows и Linux.
- **Политика курсива (Strategy A — ноль синтеза):** `Golos Text` не имеет нативного курсива, поэтому в `rootik/fonts.css` задаётся `font-synthesis-style: none`, а `<em>` в прозе выделяется без механического наклона кириллицы (вес `500` + `fg-primary` + тонкое точечное подчёркивание), при этом в коде (`IBM Plex Mono`) работает настоящий курсив `400-italic`.

## DEC-011 — Архитектура опциональных расширений через subpath exports

- **Статус:** принято
- **Суть:** Кит даёт готовое визуальное видение из коробки, не раздувая ядро для тех, кому расширения не нужны. Расширения поставляются через модульные точки входа (`package.json` → `exports`):
  - `rootik` + `rootik/styles.css` — ядро (0 обязательных runtime-зависимостей, 0 байт шрифтов).
  - `rootik/fonts.css` — опциональный самодостаточный офлайн-пакет из 10 `.woff2` файлов (`Golos Text` + `IBM Plex Mono`, кириллица + латиница, ~184 KB, SIL OFL 1.1) с metric-adjusted фолбэками. Работает 100% офлайн в Electron/Tauri WebView и VPN-клиентах.
  - `rootik/icons` — опциональный tree-shakeable (`/*#__PURE__*/`) адаптер для `@tabler/icons-react` (объявлен в `peerDependencies` с `peerDependenciesMeta.optional: true`), преднастроенный под геометрию Rootik (`16px` / `em`, `stroke: 1.45`).

## DEC-012 — Markdown / Prose-first типографика

- **Статус:** принято
- **Суть:** Типографический слой включает как атомарные компоненты (`Text`, `Heading`, `Label`, `Link`, `Code`, `CodeBlock`, `Kbd`, `Blockquote`, `Callout`), так и обёртку `<Prose>`, стилизующую стандартный HTML от любого Markdown-парсера (`react-markdown`, `marked`, `MDX`) в монолитной `1px`-эстетике Rootik без сторонних зависимостей.

## DEC-013 — Интерактивные контролы, терминальные `bracket`-варианты и оконный хром

- **Статус:** принято
- **Суть:**
  - **Терминальные контролы в скобках как варианты базовых примитивов:** вместо дублирующего набора компонентов стиль квадратных скобок встраивается в ядро (`Button variant="bracket"` с опциональным `prefix` для `[Route: All]` и `[⇤ Свернуть]`, `Checkbox variant="bracket"` для `[x]` / `[ ]` / `[-]`).
  - **Строгая инженерная геометрия контролов:** `Switch` и `Slider` используют скруглённый прямоугольник (`--rk-radius-sm` / `--rk-radius-xs`) вместо округлых «пилюль», в единой геометрии с `Kbd`, `SegmentedControl` и `Button`.
  - **Нативные базовые формы без тяжёлых зависимостей:** `Input`, `Textarea`, `Select` и `Slider` строятся поверх нативных HTML-элементов (полная доступность, мобильный UX и iOS `16px` guard); кастомные портальные поповеры/комбобоксы относятся к Этапу 4.
  - **Оконный хром (`WindowControls`):** дефолтный вариант — `"minimal"` (нейтральный, без SSR hydration mismatch и визуальных скачков до ответа бэкенда/оболочки); поддерживаются явные `"windows"` и `"macos"`, а также опциональный `"auto"` (клиентское определение после монтирования). Всегда выставляет `data-rk-no-drag` для работы внутри `TopBar dragRegion`.
  - **Никаких скрытых глобальных слушателей:** в `SlashFilter` глобальный хоткей (`hotkey="/"`) выключен по умолчанию (`hotkey={false}`) и подключается только явно по желанию разработчика.

## DEC-014 — Оверлеи через портал `RootikProvider`, композиционная `Table` и SVG-телеметрия Безье

- **Статус:** принято
- **Суть:**
  - **Порталы внутри `RootikProvider`:** `RootikProvider` предоставляет `portalContainer` (`.rk-portal-root` с `display: contents`), куда рендерятся `Modal`, `CommandPalette`, `Tooltip`, `Popover`, `Menu` и `Toast`, чтобы оверлеи гарантированно наследовали локальные `--rk-*` токены, шрифт и режим `clarity="minimal"` даже при нескольких провайдерах на странице.
  - **Нативный top-layer и ноль зависимостей:** `Modal` и `CommandPalette` строятся поверх нативного `<dialog>` (`showModal()`), а `Tooltip`/`Popover`/`Menu` используют собственный zero-dep позиционер с авто-переворотом и ограничением по границам viewport (`DEC-006`). Глобальный хоткей `⌘K` в `CommandPalette` — opt-in (`hotkey={false}` по умолчанию).
  - **Композиционная `Table`:** декларативный JSX (`Table`, `TableHead`, `TableBody`, `TableRow`, `TableHeaderCell`, `TableCell`) для свободной вложенности контролов и телеметрии внутри ячеек.
  - **Инженерная SVG-телеметрия:** `Sparkline` и `AreaChart` строятся исключительно на плавных кубических кривых Безье с общей касательной в соседних сегментах и нулевым наклоном в экстремумах без ломаных полилиний, с градиентной заливкой в `rich` и штриховым различением серий без градиентов в `clarity="minimal"`.

## DEC-015 — Нативные формы и редактируемый выбор с отдельными value/query

- **Статус:** принято в реализации согласованного Этапа 6
- **Суть:**
  - `Field` сохраняет обычные children/htmlFor и дополнительно предлагает явный render-prop binding ID/ARIA. `Fieldset` использует native fieldset/legend; Radio/CheckboxGroup и NumberInput сохраняют нативные form/validity-контракты.
  - `Combobox` и `MultiSelect` используют общий приватный picker поверх native input, listbox, positioner и Provider/Modal portal scope. Фокус редактирования остаётся в input; query и выбранные строковые ID имеют отдельные состояния.
  - Options, loading/error и сетевой lifecycle задаёт приложение. MultiSelect выбирает известные значения немедленно; произвольные токены и Apply/Cancel filter panel относятся к отдельным сценариям.
  - FormData содержит выбранные ID, required проверяется на фокусируемом input. Native reset сохраняет controlled ownership и восстанавливает defaults у uncontrolled; отключение Fieldset учитывает нативное исключение первого legend.
  - Публичные API входят в текущий core; новых runtime-зависимостей и обязательных расширений нет. Визуальный слой строится на существующих токенах, поверхностях и масштабе.

## DEC-016 — Состояния приложения и композиции Workbench

- **Статус:** принято в реализации Этапа 7
- **Суть:**
  - Native progress/meter задают разные семантики выполнения и измерения; декоративные Spinner/Skeleton не подменяют доступный статус. DataState принимает явное состояние, запросами и кэшем владеет приложение.
  - BusyOverlay сохраняет дочерний DOM через native inert и локальный PortalScope. Общие dismissal/hotkey обработчики исключают inert-слои, учитывая исключение native modal dialog; явный Portal container остаётся решением приложения.
  - Drawer — геометрическая композиция Modal, SplitButton — ButtonGroup + Menu, PasswordInput — реальный Input с отдельным reveal state. Дублирующие focus traps и хранение значения пароля не вводятся.
  - Навигация использует настоящие ссылки/управляемые индексы без router dependency. Highlight рендерит literal text/mark, Truncate измеряет overflow после hydration, Timeline получает даты от приложения без собственных часов. Все 20 API входят в core с текущими токенами и без новых runtime-зависимостей.

## DEC-017 — Рабочие данные, date-only формы и ограниченные инспекторы

- **Статус:** принято в реализации согласованного Этапа 8
- **Суть:**
  - DataTable сохраняет native table семантику и generic columns. Controlled ownership независим от client/manual сортировки/пагинации; rows/filtering/transport/persistence принадлежат приложению. Выбор хранит стабильные ID и не теряет другие страницы.
  - Tree имеет раздельные selection/focus и один roving tab stop. Фильтры SelectPanel применяют draft явно; TokenField принимает свободные строки, MultiSelect — известные options. Editable проверяет draft и инвалидирует устаревшие async commits.
  - Calendar/DatePicker/DateRange используют строгий ISO day без timezone conversion и требуют явную referenceDate. DateRange — полная упорядоченная пара либо пустая пара. RangeSlider сохраняет два native input и общий step base. FileDrop владеет реальным FileList, chooser/drop проходят одну atomic validation; чтение/сеть остаются приложению.
  - JsonView ограничивает глубину/узлы, не вызывает getters/toJSON и не копирует усечённые данные как полный JSON. LogView показывает bounded app-owned tail. StickToBottom сохраняет anchor при паузе. RelativeTime получает явный SSR reference; автообновление opt-in, один visibility-aware clock на Document с cleanup последнего подписчика.
  - Все 16 компонентов входят в core, без новых runtime deps, цветов, blur-слоёв или legacy aliases. CopyButton дополнен ленивой value factory с теми же generation/unmount guards.

## DEC-018 — Общий lifecycle desktop-меню и клавиатурных панелей

- **Статус:** принято в реализации Этапа 9 в рамках полной итеративной цели
- **Суть:**
  - Menu, ContextMenu, MenuSub и Menubar используют один private MenuList: own-level roving/typeahead, root selection close, отдельное закрытие дочернего уровня, pointer sibling switching и очистка таймеров. Позиционирование и dismissal остаются общими с существующими Popover/Modal; дополнительных focus traps нет.
  - MenuRadioGroup/Item задают menuitemradio, существующий MenuItem selected сохраняет checkbox semantics. Menubar владеет одной открытой строковой value независимо от фокуса. Native disabled пункты пропускаются текущей клавиатурой.
  - ContextMenu принимает render-prop region с явно типизированным native ref. Pointer использует viewport coordinates, keyboard — live bounds; outside click не возвращает старый фокус. IDREF menu triggers направлены к реально смонтированному role=menu и очищаются с portal.
  - Toolbar ограничивает Tab одним доступным control, сохраняет native editing keys и чинит DOM changes через observer с восстановлением исходных tabIndex при unmount. Menubar переиспользует этот механизм; стили остаются в текущем rootik layer, новых runtime dependencies/blur нет.

## DEC-019 — Иерархический выбор, draft-порядок и измеряемый overflow

- **Статус:** принято в реализации Этапа 10
- **Суть:**
  - TreeSelect отделяет accepted ID от query, использует настоящие Tree и dialog popup с реальным перемещением фокуса. Native input/custom validity и hidden accepted value сохраняют form/reset/disabled ownership. Tree.onItemActivate сообщает activation отдельно от selection change; Popover.autoFocus позволяет сохранить editing focus до явного входа в popup.
  - SortableList получает immutable generic items и отдельный order. Native handle ведёт snapshot draft, commit/cancel инвалидируется при смене keys/order/disabled. Disabled slots закреплены. Pointer draft меняет CSS order через custom property, сохраняя capture; keyboard draft меняет DOM с восстановлением focus. Drop announcement сообщает принятый порядок, включая controlled rejection.
  - OverflowList измеряет один DOM экземпляр каждого действия, резервирует реальный overflow trigger и приоритизирует только помещающиеся items. Hidden wrappers исключаются через inert/aria-hidden/visibility; PortalScope сохраняет popup ownership. Владелец открытого/монтирующегося Rootik Modal удерживается в layout до закрытия, сохраняя native top-layer и focus; затем вычисление возвращается к приоритетам.
  - Resize/mutation/font observers и frame/capture cleanup принадлежат компонентам; данные, порядок запроса/подтверждения и бизнес-действия — приложению. Новых runtime deps, blur/анимаций и legacy aliases нет.


## DEC-020 — Finite OKLCH editor и именованные палитры

- **Статус:** принято в реализации Этапа 11
- **Суть:**
  - ColorValue расширяет OKLCH обязательной alpha. Строгий private parser принимает только документированные hex/rgb/oklch/transparent и не подменяет ошибку theme fallback. Theme OklchColor/parser остаются прежними.
  - ColorPicker отделяет accepted canonical CSS value от локальных text/channel drafts. Форма сериализует один принятый цвет, validity остаётся на фокусируемых native controls. Native chooser редактирует sRGB-проекцию с сохранением alpha; отображение проекции не меняет исходный OKLCH.
  - ColorSwatches выбирает stable ID через named RadioGroup. Invalid цвета отключаются, duplicate IDs дают явную ошибку, а required требует существующий доступный выбор. Пустая required палитра сохраняет фокусируемый native validation candidate без возможности выбрать пустой вариант.
  - Reset учитывает controlled/uncontrolled ownership, cancelled default action и invalid внешние значения. Preview прозрачности использует статическую геометрию на semantic tokens, без нового gradient/blur/dependency. Переводы и бизнес-применение цвета принадлежат приложению.


## DEC-021 — Часы отображения, measured clamp и anchored сигналы

- **Статус:** принято в реализации Этапа 12
- **Суть:**
  - Timer получает явный referenceTime/initialElapsed для deterministic SSR и использует существующий общий visibility-aware clock с RelativeTime. running opt-in; pause сохраняет миллисекунды, reset/configuration меняет generation, countdown завершает её один раз после запуска. Бизнес-время и синхронизация с сервером принадлежат приложению; ticks по умолчанию не live announcements.
  - Spoiler измеряет один DOM экземпляр содержимого и CSS height limit; Resize/Mutation/font observers освобождаются при unmount. Visual clamp оставляет полный текст доступным SR. Controlled expanded задаёт предпочтение; actual expansion временно удерживается фокусом до выхода, включая local portals, чтобы external collapse/rejection не обрезал активный control.
  - Indicator оборачивает содержимое без clone и anchor-ит Badge/StatusDot по logical start/end. Label сохраняет полное значение при max display; visible управляет marker, native hidden — всем wrapper. Pointer/focus ребёнка не меняются.
  - Геометрия статична, в текущем rootik layer и semantic tokens, без новых runtime deps, gradients/blur или legacy aliases.


## DEC-022 — Scoped сервисы и container-aware навигация

- **Статус:** принято в реализации Этапа 13
- **Суть:**
  - MasterDetail использует SplitPane, измеряет реальную ширину контейнера и сохраняет один DOM обеих панелей. Compact navigation отделена от выбранного ресурса приложения. Hidden/inert/local PortalScope исключают неактивную панель; owner native Modal удерживается до закрытия, включая восстановление начального focus при одновременном mount и switch.
  - ConfirmHost владеет локальной React-context FIFO очередью, useConfirm возвращает Promise-based confirm/prompt/cancelAll. Global singleton и window fallback не вводятся. AbortSignal/host unmount отменяют ожидания; StrictMode replay не считается окончательным unmount. Prompt валидирует native форму и sync/async результат с generation/abort/unmount guards; продолжение и бизнес-действие остаются приложению.
  - ShortcutsSheet — searchable reference Modal/Kbd без регистрации hotkeys. TableOfContents получает явные IDs, сохраняет native fragment href/modified clicks и application history state, а custom navigation учитывает scroll container/offset/focus. Controlled active location принадлежит приложению; scroll/resize/mutations объединены RAF с cleanup, временный heading tabindex восстанавливается.
  - Все четыре API входят в core с текущим rootik CSS/token подходом, без новых runtime deps, blur/gradient или legacy aliases. SSR не читает geometry/browser globals до mount и не рендерит dialog portals.


## DEC-023 — Общая Cartesian геометрия и native chart controls

- **Статус:** принято в реализации Этапа 14
- **Суть:**
  - AreaChart/LineChart используют private Cartesian renderer. Area сохраняет default smooth/fill/min=0 и number[]; Line получает default linear/auto bounds, nullable samples и полную accessible table без area/gradient nodes. Три curve режима не соединяют missing segments. Shared X domain не сдвигается при visibility filtering.
  - Palette назначается до фильтрации, Legend — native fieldset/list/button controls с pressed/disabled semantics и controlled/default hidden IDs. Unknown IDs сохраняются как app preferences. Line/square/dot marker shape остаётся независимой от minimal line dash rules.
  - BarChart использует stable category IDs, grouped signed geometry от zero baseline и отдельный zero marker; missing не рисуется. Private finite/overflow-safe domains, ratios, axis label formatting и measured DOM geometry переиспользуются следующими chart groups. Axis ticks дедуплицируются при floating-point совпадении.
  - BarsList сортирует отдельный view immutable data; Tracker использует native buttons/Toolbar roving, текст status и glyph, без собственного transport/clock. Значения и labels сохраняются в HTML независимо от визуальной геометрии.
  - Native data table скрывается внешним clipped div, поскольку таблица сама сохраняет intrinsic minimum width. Geometry/ARIA IDs детерминированы при SSR; observers/fonts/resize listeners привязаны к фактическому plot и очищаются при unmount. Новых runtime deps/blur нет; minimal/reduced остаются статичными и сохраняют marker semantics.

## DEC-024 — Состав, signed stacks и независимые измерения/цели

- **Статус:** принято в реализации группы 15 полной согласованной roadmap
- **Суть:**
  - StackedBarChart переиспользует private categorical renderer с BarChart. Signed absolute stacks складываются в масштабированном пространстве без overflow; percent нормализует положительную и отрицательную стороны независимо, включая резко разные порядки величин. Исходные samples сохраняются в native table через formatter; aggregate ticks вне диапазона Number показываются научной записью.
  - DonutChart/WaffleChart принимают finite nonnegative quantities; invalid/negative — missing, не ноль. Shares нормализуются до суммирования; Waffle использует bounded largest-remainder allocation с input-order ties. Все исходные категории остаются в native legend/table даже при нулевой площади/числе клеток; visibility исключает их из текущего состава, сохраняя palette/preferences.
  - BulletChart/Gauge различают measurement, optional target и scale. Clamped geometry и native meter используют finite normalized domain, а summary/table/aria-valuetext получают исходное измерение через formatter. Missing не создаёт meter/measurement geometry. Bullet именует интервалы в static Legend; target не подменяет progress semantics.
  - Все пять API входят в core. SVG статичны и SSR-детерминированы, controls/table находятся отдельно от image plot; новые radial/scalar charts не требуют DOM observers, gradients/blur или runtime dependencies.

## DEC-025 — Числовые распределения, sparse матрица и bounded hierarchy

- **Статус:** принято в реализации этапа 16 согласованной roadmap
- **Суть:**
  - Histogram использует numeric X и count Y. Explicit edges строго возрастают, [from,to), последний закрыт справа; auto edges bounded/deduplicated, равные samples дают singleton impulse. Raw sample table сохраняет missing/outside evidence.
  - ScatterChart строит независимые XY domains только по полным finite pairs. Clipping не перемещает точки на края; исходные coordinates остаются в таблице. Point IDs глобально уникальны, pointer nearest имеет pixel threshold и input-order ties. Accepted active/visibility отделены от данных.
  - Heatmap — native sparse table с headers и числовым текстом поверх discrete semantic intensity. Optional native buttons имеют separate focus/active, roving/RTL и repair при удалении. Duplicate/orphan coordinates и превышение maxCells дают явную ошибку.
  - Treemap валидирует bounded iterative hierarchy (IDs/cycles/depth/nodes), вычисляет scaled weights из nonnegative leaves и статический slice/dice. Наличие children определяет branch даже при пустом массиве; branch value игнорируется. Full paths/zero/missing сохраняются вне SVG, top-level Legend и positive-leaf inspection используют стабильные IDs.
  - Все четыре API входят в core без новых runtime deps, gradients/blur/clock. Numeric plots переиспользуют measured dimensions с cleanup; matrix/hierarchy не требуют дополнительных observers.

## DEC-026 — Native media, единый OTP control и локальный QR

- **Статус:** принято в реализации этапа 17 согласованной roadmap
- **Суть:**
  - Avatar/Thumbnail сохраняют readable names/fallback; ошибка загрузки привязана к source/srcSet. Группы и галереи получают immutable unique IDs, overflow и selection остаются явными. Presence компонуется с Indicator.
  - Lightbox использует текущий Modal, его portal/top-layer/focus lifecycle. View привязан к image ID, disabled элементы пропускаются, исчезнувший ID даёт первый доступный view без выдуманного accepted callback. Данных/сети/zoom engine в компоненте нет.
  - PinInput — одно native text поле для OTP/autofill/paste/IME с canonical ASCII alphabet, full-length validity и current native form/reset ownership. Completion требует принятого user change; default/external/reset/rejection его не вызывают.
  - QrCode кодирует непустой корректный Unicode в UTF-8/ECI 26, ECC L, версии 1–10 (до 270 bytes), Reed–Solomon/interleave и eight-mask selection. Over-limit/ill-formed input отклоняется целиком. Machine-readable paper/ink фиксированы white/black с quiet zone 4 modules; это формат данных, не новый theme color. SSR детерминирован; независимый ZXing подтвердил version/block/Unicode vectors.
  - Семь API входят в core без новых runtime deps, blur/gradient/animation или скрытых глобальных listeners.

## DEC-027 — Native code editing и typed flat schema

- **Статус:** принято в реализации этапа 18 согласованной roadmap
- **Суть:**
  - CodeEditor сохраняет native textarea как единственный editing/form control. Декоративный gutter — один bounded text node (до 5000 строк), local scroll sync; Tab capture opt-in с Ctrl+M exit. Indentation requests восстанавливают selection только для принятого значения, не stale/rejected work. Native typing/IME/reset/readOnly/disabled остаются платформенными, IDE/parser/history engine не вводится.
  - SchemaForm — native form из flat discriminated SchemaField, не произвольный JSON Schema. Typed scalar projection, bounded unique safe field names/options, current Field/controls, external sync errors/customValidity и optional canonical submit согласованы с native FormData/validity/disabled/reset. Checkbox false и number null имеют typed representation, native FormData сохраняет HTML string/omission semantics.
  - useFormReset дополнен HTMLTextAreaElement без изменения общего lifecycle. Два новых API входят в core без runtime deps, глобальных shortcuts, blur/animation или async validation engine.

## DEC-028 — Nonmodal desktop и достижимое обучение

- **Статус:** принято в реализации этапа 19 согласованной roadmap
- **Суть:**
  - FloatingWindow использует local Portal/PortalScope, finite viewport-clamped rect, pointer draft/commit/cancel и keyboard move/resize. Accepted geometry независима от view clamp. Порядок окон задаёт приложение через activation/zIndex; global manager/focus trap не вводится. Opt-in focus/restoration сохраняет внешнее перемещение фокуса.
  - Dock переиспользует Toolbar; separator — native hr. PowerButton показывает app-owned off/on/pending/error через native Button, не запускает connection/clock.
  - HoverCard компонуется с Popover: hover/focus preview не забирает focus, click/Enter pin открывает interactive focus; delays/cancel/gap удерживают содержимое достижимым. Escape restoration подавляет немедленное повторное focus-preview. Timers освобождаются при close/disable/unmount.
  - Tour получает bounded unique keyed steps и target functions. Live target geometry/outline обновляется RAF-batched observers с cleanup; missing/removed targets сохраняют navigation. Dialog nonmodal, existing positioner/dismissal/portals; focus/accepted step/target geometry разделены. Business navigation остаётся приложению.
  - Шесть API входят в core без новых runtime deps, blur/gradient или глобального window manager.

## DEC-029 — Статический artwork и CSS-only motion с точным текстом

- **Статус:** принято в реализации финального этапа 20 согласованной roadmap
- **Суть:**
  - SvgArtwork — статические semantic/currentColor paths с named/decorative semantics. SvgBackdrop использует запечённые static SVG masks; SvgSurface компонуется с текущим Surface и не добавляет blur. Minimal/reduced-transparency/forced colors убирают background decor, сохраняя content.
  - MotionLayer — native div с hidden/inert и optional CSS entrance, без deferred exit/geometry engine. RollingNumber сохраняет точный текущий finite/missing текст для accessibility и использует декоративные CSS digit tracks; SSR initial state статичен, clocks/tweens/timers отсутствуют.
  - TextShimmer принимает string content и рисует semantic sheen только в rich. Provider scopes, независимые reduced preferences и forced colors сохраняют plain readable text/точные цифры без animation/gradient. QR paper/ink исключены из forced color remapping ради machine-readable контраста.
  - Шесть API входят в core без runtime deps, live SVG filters или нового styling/animation engine. Полная roadmap закрывает 54 поведения + 33 recipes; exact names не обещают legacy props.
