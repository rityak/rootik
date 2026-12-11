# Stage 22 / A5 — Data и коллекции

Дата: 2026-12-11. Read-only review фактического дерева `reload`, HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`, включая dirty/untracked; происхождение дефектов без comparison base не классифицировалось. Профиль `component-auditor` и architecture/a11y/stress/visual skills применены напрямую как инструкция subagent.

Scope: **20 core + 4 recipes**. [Ledger](component-quality-audit-ledger.md), [baseline](component-quality-audit-baseline.md), [итог](component-quality-audit-summary.md).

## Confirmed findings

<a id="a5-01"></a>

### A5-01 — Medium: SortableList не даёт reorder отдельными click/tap

- Источник: [sortable-list.tsx:228](../../src/data/sortable-list.tsx#L228), pointer handlers на строках 284–323. Затронут standalone `SortableList` и existing Collections consumers без дополнительных app-owned move controls.
- Инвариант: тот же reorder должен выполняться одним указателем без drag, если нет essential/UA исключения. Для author-defined порядка списка такие исключения не применяются; внешний equivalent control приложения допустим, но в проверенных consumers его нет. Клавиатурный путь исправен и не заменяет требование [WCAG 2.2, 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
- Наблюдение: реальные click по `Move a`, затем `Move c` сохраняют `[a,b,c]`; Space, ArrowDown, Enter на `Move a` дают `[b,a,c]`. Нет отдельного button/input/menu для назначения позиции. Source обрабатывает обычный pointer click как lift/drop текущего порядка; `move()` вызывается pointermove или keyboard arrows/Home/End. `onClick(detail===0)` — синтетическая/клавиатурная активация lift, не pointer альтернатива перемещения.
- Минимальный repro: `<SortableList items={['a','b','c']} getKey={x=>x} renderItem={x=>x} />`. Попытаться поменять порядок одними отдельными кликами/tap по handles. Контрольный keyboard путь выше работает.
- Evidence: supplemental StrictMode Chromium 159.0.8154.6/revision1255, 1280×800, default dark/rich/13px; exact observed arrays приведены выше. Existing drag/keyboard tests остаются полезными и не покрывают этот пропуск.
- Follow-up: отдельная реализация click/tap move controls/позиции или полноценного non-drag consumer recipe с acceptance/cancel/disabled slots; тестировать независимо от keyboard. Сходный criterion finding A4-01 имеет другую source cause, группируется в общей follow-up.

<a id="a5-02"></a>

### A5-02 — Medium: popup удержанного TabPanel остаётся доступен после скрытия панели

- Источник: [tabs.tsx:310](../../src/data/tabs.tsx#L310), особенно `hidden={!selected}` на 317 и непосредственный `{children}` на 321. `TabPanel keepMounted` не создаёт local PortalScope и не связывает portal DOM с видимостью панели. [Portal:usePortalTarget](../../src/overlays/portal.tsx#L39) выбирает Provider root; Popover использует этот Portal.
- Затронуты `Tabs`/`TabPanel keepMounted` в реальной композиции с Rootik Popover; иные portal consumers автоматически дефектными не объявляются. Native hidden исключает только собственное DOM-поддерево панели, а default popup находится вне него.
- Инвариант: скрытая неактивная панель не оставляет видимые/фокусируемые дочерние floating actions. Действует проектный контракт hidden-content/portal ownership (DEC-014, правила качества и native interaction reference). Вывод о конкретном произношении AT или отдельном WCAG criterion без AT не делается.
- Наблюдение: uncontrolled `Popover defaultOpen` содержит кнопку, переключающую accepted tab с `one` на `two`. После click первая панель имеет hidden, вторая активна, но popup первой панели остаётся видимым и его кнопка получает focus. Это не controlled rejection popup owner и не отвергнутый запрос tab.
- Минимальный repro (внутри `RootikProvider` с styles):

```tsx
const [tab, setTab] = useState("one");
return <Tabs value={tab} onValueChange={setTab}>
  <TabList><Tab value="one">One</Tab><Tab value="two">Two</Tab></TabList>
  <TabPanel value="one" keepMounted>
    <Popover defaultOpen autoFocus={false} aria-label="Retained panel popup"
      trigger={props => <Button {...props}>Popup trigger</Button>}>
      <Button onClick={() => setTab("two")}>Escaped hidden action</Button>
    </Popover>
  </TabPanel>
  <TabPanel value="two">Second panel</TabPanel>
</Tabs>;
```

- Evidence: Chromium 159.0.8154.6/revision1255, StrictMode, 1280×800/default dark/rich/13px. После click: `[role=tabpanel][hidden]` count=1; dialog `Retained panel popup` count=1; `Escaped hidden action.isVisible()=true`; явный focus устанавливает `document.activeElement.textContent="Escaped hidden action"`; page errors=[].
- Follow-up: отдельная scoped задача portal ownership для retained panels, с focus-safe поведением при принятом переключении и определённой политикой native Modal. Добавить regression именно keepMounted+popup, не заменять её обычным tabs happy path. В аудите библиотека/fixtures не менялись.

## Source coverage и точные runtime anchors

| Экспорт | Проверенный source-контракт | Существующий browser evidence |
| --- | --- | --- |
| Accordion | controlled/default openValues, single/multiple toggle | `regressions.spec.ts`: `Accordion single mode exposes the correct expanded panel` |
| AccordionItem | native button, disabled, mounted controls/labelledby, content lifecycle | Тот же сценарий явно проверяет разные panels и expanded |
| Tabs | declared SSR relationships, controlled/default ownership, dynamic registrations | `regressions.spec.ts`: `Tabs support Unicode, explicit ids, automatic first selection and roving focus`; `server-rendered Tabs link custom ids with default=automatic` и `…default=one`; A5-02 для retained composition |
| TabList | own-level roving, horizontal/vertical keys | Тот же browser test; отдельный RTL/vertical interaction этой части не проверен |
| Tab | native button, selected/controls/ref, mounted registration | Тот же test проверяет IDs/roving/keyboard |
| TabPanel | selected/keepMounted/hidden, panel registration и IDREF | Тот же baseline + supplemental A5-02 |
| Table | native table внутри локального scroll wrapper, maxHeight/sticky contract | `regressions.spec.ts`: `sticky table header stays in its own scrolling viewport` |
| TableHead | native thead/ref/props | Та же реальная table composition и source SSR |
| TableBody | native tbody/ref/props | Та же composition и source SSR |
| TableRow | native tr/ref, explicit active/interactive styles | Та же composition и source SSR; interactive prop не превращает строку в keyboard button автоматически, native child actions остаются consumer responsibility |
| TableHeaderCell | native th/scope, aria-sort, actual sort button | `stage8.spec.ts`: `stable numeric sort places null last in both directions and keeps external IDs` |
| TableCell | native td, align/numeric/truncate, native attrs/ref | Table/DataTable compositions и source SSR |
| DataTable | stable row/column IDs, immutable sort, page selection, manual/client modes, focus repair | `stage8.spec.ts`: `table selection spans pages, omits unavailable rows and clears through the bar`; `stable numeric sort places null last in both directions and keeps external IDs`; `manual pagination uses total count while manual sorting leaves received rows intact` |
| ColumnsMenu | actual checked menu items, unique IDs, final visible column guard | `stage8.spec.ts`: `columns menu protects the final visible data column`; `columns and deferred filters operate independently from sorting and pagination` |
| SelectPanel | accepted value/draft/query, Apply/Cancel, disabled known options | Последний test явно взаимодействует с фильтром; это filter panel, не named form field |
| SelectionBar | conditional region, count status, clear/focus return | `stage8.spec.ts`: `table selection spans pages, omits unavailable rows and clears through the bar` |
| Tree | bounded iterative traversal, stable selection/focus, removal repair, typeahead timer cleanup | `stage8.spec.ts`: `tree focus is separate from selection and repairs removed branches` |
| TreeSelect | accepted ID/query, focusable validity/reset/native form ownership, real Tree/Popover | `collections.spec.ts`: `TreeSelect query keeps ancestor paths and is not the native form value`; `TreeSelect cancelled reset, disabled fieldset and first legend follow native form ownership`; `TreeSelect controlled rejection, unavailable IDs and options removal do not invent values`; `TreeSelect Tab exits the popup through the input and clears mounted IDREF`; `TreeSelect inside Modal uses local Provider and closes one Escape level` |
| SortableList | immutable accepted order, draft source identity, fixed slots, capture/commit/cancel/cleanup | `collections.spec.ts`: `SortableList keyboard draft commits once and pins disabled slots`; `SortableList controlled rejection restores accepted order after a request`; `SortableList cancels stale draft when owner removes the dragged item`; `SortableList pointer capture commits reordered data once`; `pointer cancellation restores the accepted order without a callback`; `unmounting an active pointer reorder releases capture without committing`; supplemental A5-01 |
| OverflowList | measured single DOM instance, priority/reserve, focus repair, local portals and native Modal pin | `collections.spec.ts`: `OverflowList keeps one mounted action instance across resize and restores focus`; `OverflowList zero-fit remains accessible and does not steal focus on resize`; `overflow focus returns to a visible action when More disappears or the focused action is removed`; `overflow resizing preserves an active native modal and its editing focus` |

Все перечисленные source-файлы прочитаны целиком, включая private `collection-model.ts`/`table-model.ts`, CSS `data.css`/`data-workspace.css`/`collections.css`, controllable/form/disabled helpers, PortalScope и relevant stories/fixtures/installed consumers. Инспекторы JsonView/LogView имеют владельца A7; не присваивать им выполненную A5 проверку из соседних imports.

## Четыре recipes

| Anchor | Отдельный source review и source SSR | Browser/installed граница |
| --- | --- | --- |
| disclosure | Controlled Accordion, unique ID, native button/panel relationship | Exact guide browser не исполнялся; общий Accordion test не выдаётся за него |
| item | ListRow actual native button, local active/pressed/meta, нет nested buttons | Exact guide browser не исполнялся; installed guide typecheck прошёл |
| item-group | section/heading IDREF, List role=list и native wrappers role=listitem, stable state/keys | Exact guide browser не исполнялся; installed guide typecheck прошёл |
| nest | настоящий Tree со stable IDs, controlled selection/output и initial expansion | Exact guide browser не исполнялся; Tree regression — общий инвариант, не полный pass recipe |

## Coverage, команды и Not verified

Реально исполненные одноразовые probes на `127.0.0.1:61004`: source StrictMode+styles, `bun …/run.ts` (retained TabPanel), `bun …/non-drag.ts` (реальные click и keyboard comparator), `bun …/ssr.tsx` (20 component compositions A4+A5 + 13 exact named guide functions). Все 36 public exports A4+A5 фактически отрендерены в source SSR, compound parts внутри правильных родителей; все 13 recipes дали nonempty HTML. Popover options в SSR закономерно omitted; это проверка безопасного SSR trigger/layout, не SSR содержимого портала. Probe server остановлен, OS-temp script/modules удалены. Новых source или fixture файлов нет.

Свежие общие команды и окончательный browser/installed pass/fail находятся в [baseline](component-quality-audit-baseline.md). `check:consumer` подтверждает installed types, Node SSR/hydration конкретных fixture consumers и 56 TSX typechecks; extraction TSX сама по себе не SSR-rendering всех exact guide recipes. Для точных recipes source SSR выполнен отдельно в этом аудите. Installed SSR/hydration каждого возможного public state, rendered contrast, настоящий AT, Firefox/WebKit/WebView, 200% browser zoom/text resize и universal preferences coverage остаются Not verified. Narrow `collections …`, `application services …`, `stage8 …` tests относятся к своим реальным compositions. DOM focus/visibility probe не является screen-reader evidence.
