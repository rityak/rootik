# Stage 23 — Component auditor acceptance

Дата: 2026-12-11. **Status: Accepted after CR-01 remediation.** Markdown-профиль `component-auditor` применён как инструкция поддерживаемого subagent с architecture/a11y/stress/visual skills; отдельный host tool с этим именем не запускался. Review read-only: исходники и verification fixtures не изменялись.

## Scope

Проверены текущие изменения этапа 23 в `src/layout/app-shell.css`, `src/controls/controls.css`, `src/content/content.css`, `src/typography/typography.css`, `src/overlays/overlays.css`, `src/data/tabs.tsx`, `src/content/list.tsx`, затем scoped visual polish в `src/data/data.css` и `src/desktop/desktop.css`, новая Composition Compatibility Lab/story/CSS, composition spec и route additions. Дополнительно прочитаны public props соответствующих hosts/children, private Portal/PortalScope, native-dialog, merged refs, Tabs registrations и MasterDetail focus pattern. [Карта](../guides/component-compatibility.md) рассмотрена как source/API классификация, а не runtime pass всех 173 core + 29 optional exports.

Исходный HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d` не использовался как выдуманная база сравнения большого dirty tree. Область ограничена именованной работой этапа 23; исходный stage snapshot `/tmp/rootik-stage23-files-before.json` сохранён основным агентом. Происхождение остальных изменений не классифицировалось.

## Confirmed finding

<a id="cr-01"></a>

### CR-01 — Medium: pin сохраняет видимый native Modal, но не восстанавливает его initial/fallback focus

**State/consumer:** `TabPanel keepMounted`, выбранная панель меняется в том же commit, в котором впервые открывается её Modal. Второй переход — modal trigger удаляется перед закрытием, пока accepted tab уже другой.

**Source snapshot:** [tabs.tsx:313](../../src/data/tabs.tsx#L313) отслеживает modal presence и меняет только `modalPinned`; [tabs.tsx:323](../../src/data/tabs.tsx#L323) чинит focus лишь при `!visible && node.contains(activeElement)`. После native focus loss `activeElement === body`, что не удовлетворяет условию. При `visible=true` для заново pinned Modal отдельного initial-focus repair нет. Существующий [MasterDetail](../../src/layout/master-detail.tsx) уже различает visible Modal initial focus и retained-owner fallback; эта семантика здесь ещё не повторена.

**Expected invariant:** открытый native Modal получает initial focus; если исходный trigger удалён, focus не остаётся на document body после скрытия owner panel. Переключение accepted tab не теряет native Modal ownership и не перетягивает фокус от уже выбранного внешнего элемента. Применимы DEC-014, native dialog/focus rules и план 23 C12/C14.

**Minimal reproduction:** controlled `Tabs` с `tab="one"` и `TabPanel value="one" keepMounted`. Внутри — button `Simultaneous` с обработчиком `() => { setOpen(true); setTab("two"); }`, `Modal open={open}` и `<Button autoFocus>Initial modal action</Button>` внутри. У второй панели есть доступный Tab `Two`.

1. Click `Simultaneous`.
2. После settling проверить `dialog.matches(":modal")`, `getClientRects().length` и `document.activeElement`.
3. Actual: Modal видим и находится в native top layer; обе panels остаются visible из-за pin, selected tab — `Two`; **activeElement — BODY**, а не Modal/autofocus action.

Второй repro: сначала обычный trigger открывает Modal. Его action вызывает `setTrigger(false); setTab("two")`, удаляя original trigger из retained panel. Нажать Escape. Actual: Modal закрывается, accepted panel `Two` видима, но **activeElement — BODY** вместо доступного selected Tab. При сохранённом trigger обычный close path работает.

**Executed:** отдельный Chromium **159.0.8154.6 / revision 1255**, headless, 1280×800, React StrictMode, default Rootik dark/rich/13px/density default, actual source + full stylesheet. Вариант simultaneous через внешний button тоже дал видимый native Modal и BODY focus. 100ms settling; после Escape — 30ms. Page errors: 0. Единственная console error была несвязанным favicon 404 временного index без favicon; не classified как library failure.

**Cause/follow-up:** дополнить lifecycle repair для initial Modal после pin и для body fallback при удалённом owner trigger; сохранять outside focus. Добавить regression именно simultaneous mount/selection и removed-trigger close. Нынешний C12 happy path «сначала open, потом switch за диалогом» этого не покрывает.

**Remediation — verified:** основной агент добавил owned-focus capture/blur forwarding и [repair layout effect](../../src/data/tabs.tsx#L326): восстановление доступного initial focus внутри pinned native Modal; fallback на selected Tab при BODY после удаления owner trigger; guard другого live Modal и сохранение внешнего opener. Reviewer повторил те же два repro и внешний control на исправленных исходниках:

| Переход | До fix | После fix |
| --- | --- | --- |
| Internal simultaneous open + select Two | Native Modal visible, focus BODY | Native Modal visible, focus BUTTON внутри Modal; Escape → Tab Two |
| External simultaneous open + select Two | Native Modal visible, focus BODY | Focus внутри Modal; Escape → original external button |
| Remove original trigger + select Two + Escape | Focus BODY | Focus Tab Two |
| Уже сфокусированный child Modal | Initial modal action | Тот же Initial modal action после settling, без перехвата |

React client `autoFocus` в этом probe не оставлял native `autofocus` attribute/property. Проверяется факт focus внутри открытого native Modal и корректное восстановление, а не необоснованная гарантия конкретной кнопки по отсутствующему DOM attribute. После повторной проверки **No outstanding confirmed findings in the checked scope**. История CR-01 сохранена как реально найденный и исправленный gap.

## Hypotheses / risks

- Других подтверждённых source-contract defects в именованном composition scope на этом проходе не найдено. Это ограниченный вывод, не all-state quality certification.
- Native drag alternatives FloatingWindow/SplitPane/SortableList, global hidden и прочие findings этапа 22 не повторно аудировались и не включались в этот scope автоматически.
- Карта условной вложенности корректно различает static ListRow flow wrappers и interactive button wrappers, compound table grammar, inline Modal title и separate body/footer; произвольный ReactNode не объявляется допустимым в любом native host.

## Coverage и фактически выполненные checks

- Source review названных implementation/props/CSS и C01–C24 Lab composition paths: bar min-heights/wrapping, non-shrinking actions, bounded NavRail/BottomBar labels, static vs interactive ListRow markup, CodeBlock/footer wrapping, local TabPanel portals, modal pin и focus repair.
- `bun /tmp/rootik-composition-review/ssr.ts`: четыре реальные source SSR композиции — retained Tabs с initial-open Modal, static ListRow с Avatar/Switch, button ListRow, TopBar/SectionHeader/StatusBar с actions. Каждый renderToString выполнен дважды без window/document; outputs совпали. Initial-open Modal portal omitted. Это representative source SSR, не installed hydration.
- `bun /tmp/rootik-composition-review/probe.ts`: отдельный Vite **127.0.0.1:61003**, реальные source/styles, три последовательности, описанные у CR-01. Chromium закрыт finally. Порты 61000/61001 и общие parent checks не использовались.
- Наличие всех 24 C anchors в реальном demo и 173 core classification rows в guide сверено по тексту. Эти counts сами не являются runtime/visual acceptance.
- Основной агент сообщил fresh `check`, stories, full **403/403 browser** и installed consumer с **58 TSX** до CR-01 remediation. Они не выдаются за финальный прогон после source fix: итоговые gates и visual evidence фиксирует основной агент в results report. Reviewer повторил только scoped CR-01 probes и focus controls после исправления.

## Not verified

Реальный AT/screen reader, Firefox/WebKit/WebView, actual browser zoom/text-only resize 200%, полный per-row rendered contrast и все font/platform combinations. Собственный probe не измерял colors и не делал визуальный проход всего Lab. Parent visual evidence остаётся отдельным от DOM/source/SSR. Непроверенные оси не объявлены дефектами или pass.

## Cleanup

Собственные Chromium закрыты finally; isolated Vite server 61003 остановлен после remediation/retest, его порт свободен. Временные probe directory/log/results удалены после записи фактических наблюдений в отчёт. Source/fixtures/package/skills не редактировались; единственный рабочий файл этого reviewer — данный Markdown report.

## Final visual polish — scoped acceptance addendum

После открытия screenshots основной агент уточнил ширину table editors, целостность segmented labels, компоновку BottomBar и непрозрачность FloatingWindow. Повторный reviewer-проход ограничен этими новыми deltas:

- [data.css:326](../../src/data/data.css#L326): минимум `8 × --rk-font-size` применяется только к Input/Select/Picker shells внутри `.rk-table-td`; используется существующий local table scroll. Новый публичный prop или изменение native form owner не введены. Произвольный custom fixed table layout этим probe не сертифицирован.
- [desktop.css:12](../../src/desktop/desktop.css#L12): FloatingWindow использует уже существующий scoped `--rk-bg-workspace-solid`, сохраняя palette, размеры и native ownership. Дополнительного blur или нового literal color нет.
- [controls.css:381](../../src/controls/controls.css#L381): SegmentedControl переносит целые buttons через flex-wrap; `flex: 1 1 auto` сохраняет доступный natural label budget. DOM order, роли, roving state и handlers не изменены; текст может переноситься в ещё меньшем контейнере, это не обещание любой длины в одной строке.
- [app-shell.css:223](../../src/layout/app-shell.css#L223): column/icon-over-label правила ограничены прямыми NavItem children BottomBar; вне BottomBar обычный NavItem остаётся row. Декоративные wrapper/actions не получили новых interactive roles.
- Caller Lab changes (`ListRow wrap`, named icon-only collapsed PowerButton, external Legend с `Chart showLegend=false`) согласованы с guide: это явный выбор подходящих child props, а не скрытие controls/CSS root overflow ради теста.

**Дополнительный фактический probe:** `bun /tmp/rootik-composition-polish.ts`, Chromium 159.0.8154.6, viewport 1280×800, actual source SSR + recursively expanded real styles, Provider 20px/dark/rich, container 280px. Оба русских segment labels укладываются в одну строку; direct BottomBar NavItem computed direction=column, внешний NavItem=row; select shell внутри TableCell min-width=160px, внешний shell min-width=0px. Это CSS/DOM scope evidence на fallback font; не полный визуальный/AT проход и не новый native-key тест. Behavior source и native roles/keys не менялись; основной агент повторяет final browser gates.

Новых подтверждённых findings в этом дополнительном scope нет. Browser закрыт finally, одноразовый probe удалён. No outstanding confirmed findings in the checked scope после CR-01 remediation и этого source/CSS прохода; финальные screenshots и полный baseline остаются отдельным evidence основного агента.
