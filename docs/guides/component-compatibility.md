# Совместимость компонентов

Композицию определяют DOM контейнера, контракт слота и доступная ширина. `ReactNode` не отменяет правила HTML: поддержка Button в header не означает поддержку Button внутри другого Button. Матрица ниже отделяет проверенные сценарии от рекомендаций по исходному контракту.

[Composition Compatibility Lab](../../src/stories/composition-compatibility.stories.tsx) показывает 24 реальные композиции. В Ladle можно менять ширину контейнера, 13/20/26px, dark/light, rich/minimal, density, LTR/RTL и framed/flush. [Результаты](../reference/component-compatibility-results.md) фиксируют фактически проверенный набор; это не перебор всех сочетаний каталога.

## Карта hosts и слотов

| Host / slot | Какие наши компоненты подходят | Условия и ограничения | Сценарий |
| --- | --- | --- | --- |
| TopBar `start/center/end` | Heading/Text/Badge, Input/Select, Button/IconButton/ButtonGroup/SplitButton, Menu/Popover trigger | Переносится и растёт по содержимому. В draggable header native controls получают no-drag; произвольный custom interactive root должен задать data-rk-no-drag. Очень большой набор действий лучше группировать в Menu/OverflowList | C01–C02 |
| SectionHeader `start/end` | Heading/Badge/StatusDot, Buttons, filters, menus | Заголовок и actions переносятся; не использовать nested Heading внутри слота, который уже является heading (это другой контракт Modal/Accordion) | C03, C22 |
| StatusBar `start/end` | Text/StatusDot/Timer/Indicator, короткие Buttons/Switch и Menu | Высота — минимум, controls не обрезаются. Для длинного значения явно выбрать Text truncate/Truncate или перенос, а не скрывать целиком action | C04 |
| BottomBar children | NavItem, IconButton/Indicator, короткие действия | NavItem делят ширину, показывают иконку над подписью и при необходимости переносят текст; показывать реальные accessible names. `mobileOnly` работает в AppShell container | C05 |
| Toolbar / Dock | Button/IconButton, ButtonGroup/SplitButton, Input/Select, Indicator/Tooltip, DockSeparator | Roving принадлежит своему ближайшему toolbar. Вложенный SegmentedControl — отдельный toolbar со своим tab stop и стрелками; при нехватке ширины переносятся целые segments | C06–C07 |
| NavRail header/footer/content | Header Input/Menu/Button; content NavGroup/NavItem; footer PowerButton/actions | Collapsed rail требует подходящего компактного содержимого: icon actions с name вместо широкого search field. Expanded width ограничена шириной контейнера | C08 |
| Surface/SvgSurface/Box/Stack/Grid/Pane/ScrollArea/DotGrid | Поля, группы, контент, таблицы, редакторы, charts/media, другие панели | Выбирать flow-содержимое и minColWidth для адаптивной сетки. Fixed columns не гарантируют читаемость в любом размере. ScrollArea даёт локальный scroll; shell внутри workspace не добавляет blur | C09 |
| HairlineGrid / HairlineGridItem | Item: content/fields/charts; Grid: его tiles | Если Item получает onClick, он становится button: внутри только phrasing/decorative content, без кнопок/полей. Controls размещать в статическом Item | C09 |
| List / статический ListRow | Text/Avatar/Badge/meta, Switch/Button/Menu в trailing | Статическая строка — div, её content wrappers допускают block media и controls. Actions переносятся отдельной строкой при нехватке места | C10 |
| ListRow с onClick | Inline Text/Badge/Icon/StatusDot, без вложенных controls | Корень — button. Отдельные Switch/Button/Menu требуют статической строки и независимых действий. Avatar с div root не вставлять в button как inline icon | C10 |
| Table/TableHead/TableBody/TableRow | Только соответствующая native table grammar | Не вставлять Button напрямую в TableRow: сначала TableCell. TableHeaderCell sortable создаёт button и принимает inline заголовок без nested controls | C11 |
| TableCell / DataTable column.cell | Checkbox/Select/ButtonGroup/Menu/Badge/Sparkline/Progress, flow content | Table использует local scrolling при широкой структуре; field shells в ячейках резервируют 8× базового шрифта для редактирования. Row click не должен подменять child action. В render callback сохранять row identity и native refs | C11 |
| Tabs / TabList / Tab / TabPanel | Tab: inline icon/badge/text; Panel: формы, charts, controls и popups | Tab — button. Не вкладывать actions в Tab. keepMounted сохраняет draft и локальные portals; обычный popup скрывается с панелью, live Modal удерживает owner до закрытия | C12 |
| Accordion / AccordionItem | Body: Field/Editor/Button/Table/Chart; header slots: текст/декор | Header уже button. Отдельные interactive controls в title/meta/trailing дадут nested interaction; помещать в body | C13 |
| Modal / Drawer | Body: форма/настройки/nav/content; footer: Buttons/groups; nested Menu/Picker/Tooltip | Title рендерится внутри h2: inline Text/Badge/Icon, без другого Heading или block Stack. Форму не вкладывать в форму; footer submit связывать form=id, если он вне native form body | C14–C15 |
| Popover / HoverCard | Trigger: native Button/IconButton с переданными props; body: Field/Picker/Buttons/Avatar | Body flow. HoverCard preview не заменяет click/Enter pin для редактирования. В Portal наследуются ближайшие Provider/native Modal ownership, а не только ближайшая Surface | C16 |
| FloatingWindow | Body: Pane/Stack/Field/chart и popup; title: inline текст/Badge/Icon | Title внутри move button — без отдельных controls и block JSX. Window body имеет сплошную workspace surface, чтобы нижележащий текст не просвечивал. Активацией/zIndex владеет приложение. Drag alternatives из аудита 22 этим этапом не исправлялись | C17 |
| Menu/ContextMenu/Menubar | MenuItem/MenuSub/Radio parts; item: Icon/Badge/StatusDot/Kbd/inline label | MenuItem — native button. Поля и произвольная форма относятся к Popover/Modal, а не к MenuItem. Не вставлять Button внутрь MenuItem. ContextMenu region может содержать самостоятельный content | C18 |
| Field / Fieldset | Field/Input/Select/Picker/Group, RadioGroup/CheckboxGroup, другие native controls | Field binding передавать фактическому input. Fieldset — native legend/disabled owner. Label — phrasing content; InputGroup размещается рядом с label, а не внутри него | C19 |
| InputGroup / InputAddon | Input/Select/Picker + краткий addon и компактный Button/IconButton | Inline group требует бюджета для самого поля. Для длинного action label лучше соседний Stack/Toolbar с wrap, для узкой группы — named IconButton. Не уменьшать шрифт и не оставлять input нулевой ширины | C19 |
| CodeBlock / Callout / Prose | CodeBlock actions: CopyButton/IconButton; Callout body: Stack/Buttons; Prose: корректный HTML | CodeBlock code — текст, header actions отдельно; длинные title/actions переносятся. Prose p принимает inline Code/Kbd/Link, block компоненты размещать между paragraphs | C20 |
| Spoiler / BusyOverlay / MotionLayer | Forms/content с сохранением DOM/drafts | Spoiler может намеренно визуально clamp; focus раскрывает content. BusyOverlay удерживает local portals внутри inert region. MotionLayer скрывает свой DOM; произвольные внешние portals не становятся автоматически его owned content | C21 |
| MasterDetail / SectionHeader / charts | Master/detail: lists, forms/charts; header: filters/actions; Legend рядом с plot | MasterDetail сохраняет обе панели и native Modal ownership; charts принимают measurements/options через props, а не arbitrary JSX children; при внешней Legend отключать встроенную через showLegend=false | C22 |
| Avatar/Thumbnail/ImageGrid/Lightbox | Media в panels/static rows; Indicator как внешняя presence wrapper; actions рядом | Avatar root — div role=img: только декоративные descendants, не отдельные controls. Interactive gallery уже содержит button: кнопки меню держать рядом. Lightbox использует текущий Modal | C23 |
| RootikProvider/IconProvider/ConfirmHost/ToastProvider/Portal | Scope для компонентов, icons/config, confirm/toast services и overlays | RootikProvider задаёт локальные tokens, mode и portal root; Surface не создаёт новый Provider. Explicit Portal.container меняет ownership и требует осознанного выбора | C24 |
| AppShell slots | TopBar/NavRail/BottomBar/StatusBar и workspace content | AppShell создаёт main; не вкладывать AppShell в другой main. Для вложенной темы достаточно RootikProvider + Surface. Framed/flush проверены на одной и той же композиции | C01, C05, C24 |

## Практические примеры

Кнопка в header использует тот же публичный Button. Размер и перенос задаёт композиция, а не отдельный «header button» API:

```tsx
import { Button, Heading, Input, Menu, MenuItem, TopBar } from "rootik";
export function HeaderWithActions() {
  return <TopBar
    start={<Heading level={3}>Подключения</Heading>}
    center={<Input aria-label="Поиск подключений" />}
    end={<><Button variant="primary">Применить</Button>
      <Menu trigger={props => <Button {...props}>Ещё</Button>}>
        <MenuItem>Экспортировать</MenuItem>
      </Menu></>}
  />;
}
```

Строка с собственными controls остаётся статической. У неё нет второго общего click action, конфликтующего с переключателем:

```tsx
import { Avatar, Button, List, ListRow, Switch } from "rootik";
export function ProfileRows() {
  return <List><ListRow wrap title="Профиль Иркутск"
    leading={<Avatar name="Елена Ёлкина" size="sm" />}
    trailing={<><Switch label="Включить профиль" /><Button size="xs">Изменить</Button></>}
  /></List>;
}
```

## Общие ограничения

- Button/IconButton/NavItem-as-button/Tab/MenuItem/interactive ListRow и HairlineGridItem — action roots. Их content должен оставаться phrasing и не содержать другой action/input. Inline Badge/Icon/Kbd допустимы; block Avatar/Stack/Field — отдельные siblings или body статического host.
- Native Select принимает option/optgroup; Input — void control; Textarea/CodeEditor редактируют строку; SchemaForm создаёт собственный form. Класс ReactNode сам по себе не делает их универсальными body hosts.
- Text as=span/Heading/Label/Link/Code/Kbd — inline/phrasing контракты; Text as=div и Prose/Callout body допускают flow по соответствующему native DOM. Anchor не должен содержать другой anchor или button.
- Поле/группа должны иметь label/name/required по задаче. Для icon actions задавать aria-label; декоративный Icon по умолчанию не именует кнопку.
- `hidden` на произвольном компоненте с author display остаётся finding A7-02 этапа 22; этот этап не обещает общего исправления hidden всех 37 consumers. Использовать реально проверенные owner wrappers и не считать CSS clipping доступным способом скрытия controls.
- Установленная совместимость относится к перечисленным примерам/размерам. AT, actual browser zoom 200%, остальные engines и contrast всех произвольных backgrounds не выводятся из pass этих проверок.

## Роли всех публичных компонентов

Следующий индекс классифицирует все 173 core exports. Это source/API карта, **не runtime pass каждого имени во всех hosts**. Точные interaction/visual сценарии — C01–C24 и results report. Parts требуют своего owner; data-driven controls получают options/items/value, а не произвольное children.

| Core export | Роль | Контракт вложенности / места использования |
| --- | --- | --- |
| [Backdrop](../../src/backdrop/backdrop.tsx) | Data-driven / native leaf | Generated decorative background; place in AppShell.backdrop, not as action host. |
| [DotGrid](../../src/backdrop/dot-grid.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [Badge](../../src/content/badge.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [EmptyState](../../src/content/empty-state.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [Highlight](../../src/content/highlight.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [JsonView](../../src/content/json-view.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [KeyValue](../../src/content/key-value.tsx) | Typed content slots | Label/value phrasing slots; rich block/editor belongs in a panel. |
| [List](../../src/content/list.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [ListRow](../../src/content/list.tsx) | Action / conditional host | Static: flow wrappers; onClick: button/phrasing only (C10). |
| [LogView](../../src/content/log-view.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [ProportionBar](../../src/content/proportion-bar.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [RelativeTime](../../src/content/relative-time.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Spoiler](../../src/content/spoiler.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [StatusDot](../../src/content/status-dot.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [Timeline](../../src/content/timeline.tsx) | Typed content slots | Typed item title/time inline; description flow. Not a generic children list. |
| [Timer](../../src/content/timer.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Truncate](../../src/content/truncate.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Button](../../src/controls/button.tsx) | Action / conditional host | Native button/anchor: только допустимое inline содержимое без вложенных actions; C01–C18. |
| [IconButton](../../src/controls/button.tsx) | Action / conditional host | Native button/anchor: только допустимое inline содержимое без вложенных actions; C01–C18. |
| [ButtonGroup](../../src/controls/button-group.tsx) | Structured host / compound part | Joined native buttons with local horizontal scroll if needed (C02/C06/C11). |
| [Calendar](../../src/controls/calendar.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Checkbox](../../src/controls/checkbox.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [CheckboxGroup](../../src/controls/checkbox-group.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [ColorPicker](../../src/controls/color-picker.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [ColorSwatches](../../src/controls/color-swatches.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Combobox](../../src/controls/combobox.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [CopyButton](../../src/controls/copy-button.tsx) | Action / conditional host | Native button/anchor: только допустимое inline содержимое без вложенных actions; C01–C18. |
| [DatePicker](../../src/controls/date-picker.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [DateRange](../../src/controls/date-range.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Editable](../../src/controls/editable.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Fieldset](../../src/controls/fieldset.tsx) | Structured host / compound part | Flow body with native legend/disabled ownership (C19). |
| [FileDrop](../../src/controls/file-drop.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Field](../../src/controls/form.tsx) | Structured host / compound part | Forward binding to actual native focusable field; no wrapping Group in label (C19). |
| [Input](../../src/controls/form.tsx) | Data-driven / native leaf | Native void field; use InputGroup for external addons/actions. |
| [Select](../../src/controls/form.tsx) | Data-driven / native leaf | Only native option/optgroup children; no buttons. |
| [Textarea](../../src/controls/form.tsx) | Data-driven / native leaf | String editing; use value/defaultValue, not component children. |
| [InputAddon](../../src/controls/input-group.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [InputGroup](../../src/controls/input-group.tsx) | Structured host / compound part | Inline budget for field + concise addon/action (C19). |
| [MultiSelect](../../src/controls/multi-select.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [NavGroup](../../src/controls/nav-item.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [NavItem](../../src/controls/nav-item.tsx) | Action / conditional host | Native button/anchor: только допустимое inline содержимое без вложенных actions; C01–C18. |
| [NumberInput](../../src/controls/number-input.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [PasswordInput](../../src/controls/password-input.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [PinInput](../../src/controls/pin-input.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [PowerButton](../../src/controls/power-button.tsx) | Action / conditional host | Native button/anchor: только допустимое inline содержимое без вложенных actions; C01–C18. |
| [Radio](../../src/controls/radio.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [RadioGroup](../../src/controls/radio.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [RangeSlider](../../src/controls/range-slider.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [SegmentedControl](../../src/controls/segmented-control.tsx) | Data-driven / native leaf | Own toolbar/roving group; not one merged roving owner with outer Toolbar (C06). |
| [SlashFilter](../../src/controls/slash-filter.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [Slider](../../src/controls/slider.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [SplitButton](../../src/controls/split-button.tsx) | Action / conditional host | Native button/anchor: только допустимое inline содержимое без вложенных actions; C01–C18. |
| [Switch](../../src/controls/switch.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [TokenField](../../src/controls/token-field.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [WindowControls](../../src/controls/window-controls.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Accordion](../../src/data/accordion.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [AccordionItem](../../src/data/accordion.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [ColumnsMenu](../../src/data/columns-menu.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [DataTable](../../src/data/data-table.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [OverflowList](../../src/data/overflow-list.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [SelectPanel](../../src/data/select-panel.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [SelectionBar](../../src/data/selection-bar.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [SortableList](../../src/data/sortable-list.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [Table](../../src/data/table.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [TableBody](../../src/data/table.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [TableCell](../../src/data/table.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [TableHead](../../src/data/table.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [TableHeaderCell](../../src/data/table.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [TableRow](../../src/data/table.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [Tab](../../src/data/tabs.tsx) | Action / conditional host | Native button/anchor: только допустимое inline содержимое без вложенных actions; C01–C18. |
| [TabList](../../src/data/tabs.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [TabPanel](../../src/data/tabs.tsx) | Structured host / compound part | Local PortalScope; retained ordinary popups hidden, native Modal owner pinned (C12). |
| [Tabs](../../src/data/tabs.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [Tree](../../src/data/tree.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [TreeSelect](../../src/data/tree-select.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [SvgArtwork](../../src/decor/artwork.tsx) | Data-driven / native leaf | Named/decorative SVG paths, not a component body host. |
| [SvgBackdrop](../../src/decor/artwork.tsx) | Data-driven / native leaf | Inert/aria-hidden decorative layer; controls belong to sibling SvgSurface content. |
| [SvgSurface](../../src/decor/artwork.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [MotionLayer](../../src/decor/motion.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [RollingNumber](../../src/decor/motion.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [TextShimmer](../../src/decor/motion.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [FloatingWindow](../../src/desktop/floating-window.tsx) | Typed content slots | Body flow; title phrasing inside move button (C17). |
| [CodeEditor](../../src/editors/code-editor.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [SchemaForm](../../src/editors/schema-form.tsx) | Data-driven / native leaf | Own native form; do not nest in another form. |
| [BusyOverlay](../../src/feedback/busy-overlay.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [DataState](../../src/feedback/data-state.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [Indicator](../../src/feedback/indicator.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [Meter](../../src/feedback/meter.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Progress](../../src/feedback/progress.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [ProgressRing](../../src/feedback/progress.tsx) | Inline / decorative content | Center content is aria-hidden decoration, never interactive controls. |
| [Skeleton](../../src/feedback/skeleton.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Spinner](../../src/feedback/spinner.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Icon](../../src/icons/icon.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [IconProvider](../../src/icons/icon.tsx) | Scope / service | Создаёт context/portal scope; сохранять ownership и семантику реального host (C24). |
| [AppShell](../../src/layout/app-shell.tsx) | Flow host | Own main and explicit chrome slots; avoid nested main (C01). |
| [BottomBar](../../src/layout/bottom-bar.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [MasterDetail](../../src/layout/master-detail.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [NavRail](../../src/layout/nav-rail.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [SectionHeader](../../src/layout/section-header.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [Pane](../../src/layout/split-pane.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [SplitPane](../../src/layout/split-pane.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [StatusBar](../../src/layout/status-bar.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [TopBar](../../src/layout/top-bar.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [Avatar](../../src/media/avatar.tsx) | Data-driven / native leaf | Image wrapper, decorative children only; keep actions outside (C10/C23). |
| [AvatarGroup](../../src/media/avatar.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [ImageGrid](../../src/media/image-grid.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Lightbox](../../src/media/lightbox.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [QrCode](../../src/media/qr-code.tsx) | Data-driven / native leaf | Generated SVG image from value; no HTML hidden or arbitrary children contract. |
| [Thumbnail](../../src/media/thumbnail.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Breadcrumbs](../../src/navigation/breadcrumbs.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Dock](../../src/navigation/dock.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [DockSeparator](../../src/navigation/dock.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [Pagination](../../src/navigation/pagination.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Stepper](../../src/navigation/stepper.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [TableOfContents](../../src/navigation/table-of-contents.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Toolbar](../../src/navigation/toolbar.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [CommandPalette](../../src/overlays/command-palette.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [ConfirmHost](../../src/overlays/confirm.tsx) | Scope / service | Создаёт context/portal scope; сохранять ownership и семантику реального host (C24). |
| [ContextMenu](../../src/overlays/context-menu.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [Drawer](../../src/overlays/drawer.tsx) | Typed content slots | Modal composition: same semantics and portal scope (C15). |
| [HoverCard](../../src/overlays/hover-card.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [Menu](../../src/overlays/menu.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [MenuItem](../../src/overlays/menu.tsx) | Action / conditional host | Native button/anchor: только допустимое inline содержимое без вложенных actions; C01–C18. |
| [MenuLabel](../../src/overlays/menu.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [MenuSeparator](../../src/overlays/menu.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [MenuRadioGroup](../../src/overlays/menu-radio.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [MenuRadioItem](../../src/overlays/menu-radio.tsx) | Action / conditional host | Native button/anchor: только допустимое inline содержимое без вложенных actions; C01–C18. |
| [MenuSub](../../src/overlays/menu-sub.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [Menubar](../../src/overlays/menubar.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [MenubarMenu](../../src/overlays/menubar.tsx) | Structured host / compound part | Сохранять owner, native grammar и контракт именованного слота; это не произвольный контейнер. |
| [Modal](../../src/overlays/modal.tsx) | Typed content slots | Body flow, title inside h2, footer action/form owner (C14). |
| [Popover](../../src/overlays/popover.tsx) | Typed content slots | Вложение через указанные props/render callbacks; для trigger/body/decor разные контракты. |
| [Portal](../../src/overlays/portal.tsx) | Scope / service | Создаёт context/portal scope; сохранять ownership и семантику реального host (C24). |
| [ShortcutsSheet](../../src/overlays/shortcuts-sheet.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [ToastProvider](../../src/overlays/toast.tsx) | Scope / service | Создаёт context/portal scope; сохранять ownership и семантику реального host (C24). |
| [Tooltip](../../src/overlays/tooltip.tsx) | Typed content slots | Phrasing trigger; content is descriptive, not an interactive form (C07). |
| [Tour](../../src/overlays/tour.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Box](../../src/primitives/box.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [Divider](../../src/primitives/divider.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Grid](../../src/primitives/grid.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [HairlineGrid](../../src/primitives/hairline-grid.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [HairlineGridItem](../../src/primitives/hairline-grid.tsx) | Action / conditional host | Static tile: flow; onClick: no nested controls (C09). |
| [ScrollArea](../../src/primitives/scroll-area.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [Stack](../../src/primitives/stack.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [StickToBottom](../../src/primitives/stick-to-bottom.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [Surface](../../src/primitives/surface.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [AreaChart](../../src/telemetry/area-chart.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [BarChart](../../src/telemetry/bar-chart.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [BarsList](../../src/telemetry/bars-list.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [BulletChart](../../src/telemetry/bullet-chart.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [DonutChart](../../src/telemetry/donut-chart.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Gauge](../../src/telemetry/gauge.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Heatmap](../../src/telemetry/heatmap.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Histogram](../../src/telemetry/histogram.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Legend](../../src/telemetry/legend.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [LineChart](../../src/telemetry/line-chart.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [ScatterChart](../../src/telemetry/scatter-chart.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Sparkline](../../src/telemetry/sparkline.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [StackedBarChart](../../src/telemetry/stacked-bar-chart.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Tracker](../../src/telemetry/tracker.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [Treemap](../../src/telemetry/treemap.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [WaffleChart](../../src/telemetry/waffle-chart.tsx) | Data-driven / native leaf | Размещать в flow body/cell/slot с достаточным размером; API items/options/value, а не arbitrary children. |
| [RootikProvider](../../src/theme/rootik-provider.tsx) | Scope / service | Создаёт context/portal scope; сохранять ownership и семантику реального host (C24). |
| [Blockquote](../../src/typography/callout.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [Callout](../../src/typography/callout.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [Code](../../src/typography/code.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [CodeBlock](../../src/typography/code.tsx) | Typed content slots | Raw code text + actions slot, not arbitrary form inside code (C20). |
| [Kbd](../../src/typography/code.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [Prose](../../src/typography/prose.tsx) | Flow host | Children/slots принимают flow content; размеры, scroll и slot условия — в карте hosts. |
| [Heading](../../src/typography/text.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [Label](../../src/typography/text.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [Link](../../src/typography/text.tsx) | Inline / decorative content | Сохранять phrasing/decorative semantics; form/panel не вставлять как label или glyph. |
| [Text](../../src/typography/text.tsx) | Inline / decorative content | Native tag chosen by as; span/p/div impose different content models. |

### Optional icons

Все 29 adapters разделяют один контракт `Icon`/`TablerIcon`: текущий цвет, size, декоративность по умолчанию либо явный label. Подходят для leadingIcon/inline decor и named IconButton с отдельным aria-label; это не самостоятельные actions или body hosts. Существующий optional peer остаётся отдельным entry `rootik/icons`.

`ActivityIcon`, `AlertTriangleIcon`, `CheckIcon`, `ChevronDownIcon`, `ChevronRightIcon`, `CommandIcon`, `CopyIcon`, `GlobeIcon`, `InfoCircleIcon`, `LayersIcon`, `LockIcon`, `MinusIcon`, `MoonIcon`, `NetworkIcon`, `RefreshIcon`, `RouteIcon`, `SearchIcon`, `ServerIcon`, `SettingsIcon`, `ShieldCheckIcon`, `ShieldIcon`, `ShieldOffIcon`, `SidebarToggleIcon`, `SparklesIcon`, `SquareIcon`, `SunIcon`, `TablerIcon`, `TerminalIcon`, `XIcon`.

Source classification counts: Data-driven / native leaf — 75, Flow host — 29, Inline / decorative content — 13, Typed content slots — 17, Action / conditional host — 11, Structured host / compound part — 23, Scope / service — 5; всего 173 core + 29 optional.
