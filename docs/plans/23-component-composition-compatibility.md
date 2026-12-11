# Stage 23 — Component composition compatibility

**Status:** Done

**Authorized:** 2026-12-11 пользователь поручил оценить совместимость компонентов друг с другом, проверить внешний вид реальных вложений (включая кнопки в хедерах), сначала записать план в TODO, затем выполнить работу. Поручение включает локальные исправления подтверждённых проблем совместимости и оформления. Согласование отдельной реализации уже предусмотрено этим поручением; дополнительная остановка после записи плана не требуется.

## Goal

Сделать понятными и проверяемыми допустимые композиции Rootik: какой контейнер и слот принимает какие компоненты, как выглядят действия/поля/контент при изменении места использования, размера и режима. Дать воспроизводимый интерактивный Composition Compatibility Lab, таблицу рекомендаций и исправить найденные проблемы shared layout/CSS/ownership в затронутых композициях.

## Non-Goals

- Не перебирать декартово произведение 202 компонентов. Матрица строится по семантическим семействам hosts/children и рискованным переходам; каждый фактически проверенный сценарий назван отдельно.
- Не помещать произвольные interactive children в button/anchor/tab/menuitem/treeitem wrappers, не ломать compound grammar table/tabs/menu/forms ради видимого совпадения.
- Не менять ADR, public exports, зависимости, плотную геометрию, палитры или архитектуру стилизации. Не чинить автоматически все 12 findings этапа 22; пересекающиеся composition findings можно исправить в этом scope с явной ссылкой на прежнее evidence.
- Не объявлять весь каталог WCAG-conformant; AT, другие browser engines и фактически неисполненные оси остаются явно ограниченными.

## Design / Technical Approach

### C0 — Карта совместимости

Прочитать public slots/DOM/CSS hosts, существующие guides/stories/fixtures. Составить таблицу «host/slot → допустимые семейства children → условия/ограничения → проверенный сценарий». Покрыть структурные оболочки, панели/строки, формы/группы, collections, overlays, content/charts/media/decor/providers. Compound parts и leaf/data-driven компоненты не выдавать за универсальные контейнеры. Все 173 core exports классифицируются по роли; 29 icon adapters разделяют один декоративный/именованный inline контракт, а не 29 разных layout engines.

### C1 — 24 конкретных сценария Lab

| ID | Композиция / проверяемый контракт |
| --- | --- |
| C01 | TopBar start/center/end: заголовок, search input, Button/IconButton и Menu; standalone и AppShell framed/flush |
| C02 | TopBar: все Button variants и xs/sm/md, loading/disabled/active, ButtonGroup/SplitButton, dragRegion/no-drag |
| C03 | SectionHeader: длинный Heading, Badge, переключатель/Select и действия; узкий контейнер |
| C04 | StatusBar: StatusDot/Text/Timer, Button xs/sm и Switch; высота/фокус/доступность действий |
| C05 | BottomBar: NavItem/Indicator/IconButton, адаптация AppShell без потери действия |
| C06 | Toolbar: ButtonGroup/SplitButton/SegmentedControl/Input/Select, roving и native editing keys |
| C07 | Dock: Tooltip/Indicator/IconButton/separator, имена/roving/overflow |
| C08 | NavRail: header search, NavGroup/NavItem, footer PowerButton/Menu; expanded/collapsed |
| C09 | Surface/Box/Stack/Grid/HairlineGrid/Pane/ScrollArea: форма, редактор, график, вложенная поверхность и один blur |
| C10 | List/ListRow: Avatar/Badge/meta, Switch/Button в статической строке; интерактивная строка только с неинтерактивным содержимым |
| C11 | Table/DataTable cells: Checkbox/Select/ButtonGroup/Menu/Badge/Sparkline/Progress; локальный table scroll |
| C12 | Tabs/TabPanel: иконки/счётчики в Tab, форма/график/Popover в панели; keepMounted, hidden, portal ownership |
| C13 | Accordion: controls/form/editor в body; heading slot без вложенных controls |
| C14 | Modal: title/description/footer, форма, Menu/Combobox/Tooltip внутри native top layer; scroll и восстановление фокуса |
| C15 | Drawer: навигация/настройки и кнопки; narrow body/footer, nested popup |
| C16 | Popover/HoverCard: формы, фильтры и действия; preview/pin, clipping, Escape |
| C17 | FloatingWindow: панели/форма/график и popup; title с inline декором, без nested action в move button |
| C18 | Menu/ContextMenu/Menubar: Icon/Badge/Kbd/StatusDot в item slots; меню действий из header/table, без nested buttons |
| C19 | Field/Fieldset/InputGroup: prefix/addon/Button, error/help, named groups и composite pickers; отсутствие nested forms |
| C20 | CodeBlock/Callout/Prose: CopyButton/actions/body controls и inline content; ограниченный scroll и кириллица |
| C21 | Spoiler/BusyOverlay/MotionLayer: retained form/draft и local popup, отсутствие доступа к скрытому содержимому |
| C22 | SectionHeader/Surface/MasterDetail: chart+Legend/target widgets и filtering actions; container resize |
| C23 | Avatar/Thumbnail/ImageGrid/Lightbox: inline presence, media в panel/list и отдельные actions; native focus/selection |
| C24 | Вложенные Provider/AppShell: dark/light, rich/minimal, density/font/RTL, локальные tokens/portals и независимый фон |

Lab использует реальные public components и styles. Управление width/font/mode/clarity/density/direction доступно пользователю; disabled/loading не исчезают по таймеру. Предусмотрены отдельные сценарии для маленьких контейнеров, а не только уменьшение viewport. Изменения высоты/переноса делаются в соответствующем shared primitive, а не маскируются root overflow или уменьшением шрифта в Lab.

### C2 — Проверки и исправления

Сначала получить воспроизведение. Проверять bounding boxes, hit testing, computed styles и реальные keyboard/pointer действия; открыть и просмотреть screenshots. Нативные form semantics, accepted state, фокус/IDREF, Provider/native Modal ownership и private helpers сохраняются. Повторно использовать existing fixtures; добавить meaningful регрессии для найденных проблем и отдельный composition spec. Подтверждённые семантически недопустимые вложения описываются как ограничение API, а не поддерживаются CSS-хаком.

Матрица: desktop 1280px; fresh viewport 360px и контейнер 280/360px при широком viewport; font 13/20/26px (26px — 2× component text, не browser zoom); dark/light × rich/minimal; representative compact/comfortable и RTL; independent reduced-motion/reduced-transparency/forced-colors для затронутых композиций. Не раздувать каждый сценарий во все комбинации, если реализация не ветвится по ним. Формат evidence фиксирует реально исполненный набор.

### C3 — Приёмка

После реализации применить `component-auditor` к изменённым hosts/children и реальным Lab-композициям; API/CSS специалистов подключать только при нерешённом вопросе. `ui-surface-craft`, architecture/a11y/stress skills применяются по содержанию. Завершить stage-checkup с check, stories, релевантным/full browser regression, installed consumer для изменённых shared contracts, документацией и cleanup.

## File Structure

- `docs/guides/component-compatibility.md` — карта hosts/slots/ограничений и примеры.
- `src/stories/composition-compatibility-demo.tsx` + `.stories.tsx` + story-only CSS — интерактивная лаборатория.
- `docs/scripts/verification/composition-compatibility.spec.ts` и existing fixture route — runtime регрессии и layout evidence.
- `src/…` — минимальные исправления подтверждённых shared composition проблем.
- `docs/plans/23-component-composition-compatibility.md`, `docs/todo.md`, `docs/memory.md` — план и результаты.
- `docs/reference/component-compatibility-results.md` и `component-compatibility-review.md` — executed matrix, findings/fixes, acceptance и ограничения; пять inspection PNG в `docs/reference/component-compatibility/`.

## Verification Criteria

1. Все 24 сценария имеют реальный Lab anchor и конкретный результат/границу; host map отличает supported/conditional/invalid/leaf, а не обещает любую вложенность.
2. Кнопки/группы/поля проверены вне формы: header, section/status/bottom bars, toolbar, table/list, overlay/footer/content actions. Нет обрезанных controls или потерянного фокуса в проверенных комбинациях.
3. Narrow/container/text/density/RTL/preferences проверки сопровождаются фактическими размерами и выводом; meaningful regression воспроизводит каждую исправленную причину.
4. Pure source, browser layout/interaction, visual inspection, SSR/installed consumer и AT остаются разными evidence видами; старый baseline не выдаётся за новый запуск.
5. Проверки проходят, existing dirty tree сохранено, docs синхронизированы; created servers/artifacts очищены при checkup.

## Результат и Stage Checkup — 2026-12-11

Все C0–C3 задачи выполнены: [карта](../guides/component-compatibility.md), 24 Lab anchors, meaningful source regressions и real installed compatibility fixture. [Results report](../reference/component-compatibility-results.md) фиксирует исправления, размеры/preferences, visual snapshots и границы; [component-auditor](../reference/component-compatibility-review.md) принял изменения после найденного и исправленного CR-01. Дополнительный CSS pass проверил whole-segment wrapping, BottomBar-only orientation, TableCell-only field widths и существующий solid window token.

Итоговые `check`, `build:stories`, **406/406 browser**, installed consumer с **58 TSX** прошли на конечном shipped code. Source/library exports остаются 173 core +29 optional; публичные props, deps и ADR не менялись. Пересекающийся A5-02 закрыт; оставшиеся 11 findings этапа22 не считаются исправленными. AT/другие engines/actual zoom/full rendered contrast явно ограничены.

TODO/memory/indexes и verification/consumer README обновлены. Финальная SHA256 сверка и cleanup собственных servers/outputs/probes записаны в results report; пять inspection PNG сохранены в docs/reference намеренно. Новый stage не начинается автоматически.
