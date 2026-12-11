# Stage 23 — Результаты совместимости композиций

Дата: 2026-12-11. **Status: Done.** [План](../plans/23-component-composition-compatibility.md), [карта совместимости](../guides/component-compatibility.md), [component-auditor acceptance](component-compatibility-review.md).

По поручению пользователя план сначала записан в TODO, затем реализованы карта вложенности, Composition Compatibility Lab и scoped fixes. Исходный HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`; сравнивалось фактическое рабочее дерево с сохранённым stage snapshot, а не весь накопленный dirty diff с HEAD. Публикация/merge не выполнялись.

## Что проверено и исправлено

| Область | Наблюдавшееся поведение | Результат |
| --- | --- | --- |
| TopBar, SectionHeader, StatusBar | На 360px поиск сжимался примерно до 30px, controls выходили выше/ниже фиксированного TopBar; Button высотой 27.94px обрезался StatusBar высотой 24px; section actions переполняли контейнер | Минимальная высота вместо жёсткой, перенос slots/actions, читаемый search, отсутствие clipping в slots; обычный header не требует специального типа Button |
| Button / SegmentedControl | Жёсткая строка и min-content ограничения сжимали соседние поля или разбивали последнюю букву длинной подписи сегмента на новую строку | Действия ограничены шириной host, сохраняют собственную геометрию; сегменты при недостатке места переносятся целиком |
| BottomBar / NavRail | Horizontal icon+label оставляли место лишь для нескольких букв; default expanded rail мог стать шире контейнера | В BottomBar иконка над подписью, равные targets без лишнего inline padding; NavRail bounded max-width. Вне BottomBar обычный NavItem остаётся horizontal |
| Static ListRow / trailing | Avatar div помещался в phrasing span; trailing controls вытесняли текст и выходили из узкой строки | У статической строки flow wrappers div; у button-строки остаются span и запрет nested actions. Text и trailing переносятся; wrap включается явно для длинного описания |
| Table/DataTable fields | Percentage-width Select сжимался до короткого заголовка колонки: видна почти одна буква | Field shells в td резервируют 8× базового шрифта; широкая таблица прокручивается локально, остальные поля вне таблицы не затронуты |
| CodeBlock / Modal footer | Title/actions и footer actions не имели общего механизма переноса | Сохраняются отдельные native actions, перенос и их form ownership; форма body валидируется реальным submit из footer |
| FloatingWindow | Нижележащий текст просвечивал через 97.5% workspace при использовании как floating overlay | Существующий workspace-solid token, без нового blur, palette или runtime layer; scroll остаётся локальным в window body |
| Retained TabPanel | Popover портировался за пределы скрытой вкладки; native Modal owner и focus нуждались в отдельной обработке | PortalScope и hidden/inert ownership, pin живого native Modal. Ordinary popup скрывается вместе с panel, draft сохранён. CR-01 focus gap найден reviewer и исправлен: simultaneous open/switch, removed trigger, внешний opener и уже установленный focus |

Public exports, props, dependencies и ADR не менялись. У static ListRow изменены внутренние span wrappers на div; custom CSS лучше привязывать к сохранённым class names, а не к прежнему inner tag. Корневой native element/ref остаётся прежним. Пересекающийся finding **A5-02 этапа 22** закрыт этой реализацией; другие 11 исторических findings не объявляются исправленными. Shared classes остаются внутри `@layer rootik`; story presentation CSS не поставляется в package.

## Исполненная матрица

| ID | Реальная композиция | Фактическое evidence |
| --- | --- | --- |
| C01 | TopBar внутри framed/flush AppShell, heading/search/actions/menu | Header typing/click/count/no-drag; nested menu/Escape/focus; chrome bounds и screenshot |
| C02 | TopBar Button variants/sizes/loading/disabled/groups | Bounds в разных размерах/плотностях, named controls, wide/narrow screenshot |
| C03 | SectionHeader Heading/Badge/Select/Menu | Container reflow и chrome bounds; narrow screenshot |
| C04 | StatusBar text/clock/Button/Switch | Rendered controls и полные targets, min-height/bounds, screenshot; Switch interaction отдельно в C10 |
| C05 | BottomBar NavItem/Indicator/IconButton | 280px/20px whole-label regression; narrow screenshot, framed/flush compact bottom slot в C01 |
| C06 | Toolbar groups/SplitButton/Segmented/Input/Select | Roving ближайшего owner и native caret keys, independent nested toolbar; whole-label regression и screenshot |
| C07 | Dock Tooltip/Indicator/separator | Enabled roving и wrapping ownership; screenshot |
| C08 | NavRail header/footer/content | Collapse/expand, named compact search/Power action, max-width; expanded screenshot |
| C09 | Adaptive primitives, Field/Editor/Grid/HairlineGrid/Surface/ScrollArea | Реальный render и screenshot; nested shell без второго blur прослежен по source/CSS; не отдельный per-row visual contrast pass |
| C10 | Static/interactive ListRow с Avatar/Badge/Switch/Button | Native switch; div wrapper assertion; no nested controls; narrow screenshot |
| C11 | Table/DataTable cells с Checkbox/Menu/Select/Buttons/Sparkline | Checkbox/selection/menu/Escape, usable field width; local scroll и screenshot |
| C12 | Controlled Tabs, keepMounted form/Popover/Modal | Hidden popup, retained draft, selected-tab focus, native Modal pin, simultaneous open/switch, removed trigger; independent reviewer probes |
| C13 | Accordion body с Field/Button | Collapse/expand и редактирование; narrow screenshot; title slot остаётся button/phrasing |
| C14 | Modal title/form/footer/Menu/Picker/Tooltip | Native validity/focus и external form=id submit, one-layer dismissal/local top layer; opened 360px screenshot |
| C15 | Drawer nav/Fieldset/Picker/footer | Open/Escape и native dialog; opened 360px screenshot |
| C16 | Popover/HoverCard с интерактивным body | Source review preview/pin contract, Popover open/Escape; opened 360px Popover/Picker screenshot. HoverCard exact preview/pin runtime дополнительно покрывается existing desktop suite, не новым all-state pass |
| C17 | FloatingWindow content, chart, nested Menu | Menu/Escape/focus, computed opaque color; opened 360px screenshot, body сохраняет local scroll |
| C18 | Menu/Menubar/ContextMenu с inline decor | Source grammar + mounted no nested-button assertion, existing desktop/menu interaction suite; closed narrow screenshot. Exact Lab right-click не выдан за отдельный выполненный сценарий |
| C19 | Fieldset/InputGroup/addon/compact action/form | Native FormData и labels/bindings, narrow screenshot; длинные actions рекомендуются рядом в wrapping Stack/Toolbar |
| C20 | CodeBlock actions, Callout body, Prose inline | Header/action wrapping и реальный render; wide/narrow screenshot. Clipboard outcome нового точного Lab примера не проверялся отдельно; existing CopyButton regressions выполнены |
| C21 | Spoiler/BusyOverlay/MotionLayer с draft | Retention/inert, show-more и локальное menu; narrow screenshot |
| C22 | MasterDetail/SectionHeader/Legend/chart | Real measured render, compact detail/back, existing native ownership regressions; narrow screenshot. Внешняя Legend отключает встроенную, без дублирования |
| C23 | Avatar/Thumbnail/Gallery/Lightbox/actions | Real image render, gallery action/open/Escape; screenshot; actions расположены вне gallery buttons |
| C24 | Nested Provider, menu и scoped services | Popup inheritance light/minimal внутри outer dark; live screenshot, existing scoped Confirm/Toast regressions. Exact Lab confirm/toast actions не выданы за отдельный runtime pass |

Все 24 Lab anchors реально смонтированы. [Индекс ролей](../guides/component-compatibility.md#роли-всех-публичных-компонентов) сверяет 173 уникальных core exports; 29 aliases разделяют один Icon contract. Это source/API оценка мест использования, а не 202×202 runtime coverage.

## Размеры, visual evidence и preferences

- Browser: Chromium 159.0.8154.6 / Playwright revision 1255; Linux, React StrictMode. Source fixture default viewport 1280×720; explicit desktop 1280×900, narrow 360×900. Fresh контейнеры 280/360px создаются через URL до mount при широком viewport.
- Geometry matrix: default dark/rich 13px desktop/narrow; 360px/20px light/minimal/compact, dark/minimal/comfortable/RTL; 360px/26px light/rich/default. 26px — 2× component text от 13px, **не browser zoom 200%**. Fixture действительно поддерживает comfortable и initial RTL.
- Independent media: reduced-motion проверяет отсутствие transition, reduced-transparency — снятие shell blur, forced-colors — активный media и работающее меню. Эти оси не подменяют друг друга.
- Live Ladle, `composition-compatibility--composition-compatibility-lab`: viewport 1440×1100. Получены desktop screenshots всех 24 samples; непосредственно просмотрены representative wide chrome/content и все 24 narrow scenarios (closed + opened overlay equivalents). Narrow — **280px container/20px/dark/minimal/default density/LTR**, без изменения Rootik palette/layout ради кадра.
- Отдельные opened overlay screenshots: source fixture **360×900,20px,dark/rich**, Modal/Drawer/Popover/FloatingWindow. Ladle console/page errors 0; в дополнительном full-Chromium manual overlay probe найден один network 404 только для отсутствующего fixture `/favicon.ico` (location URL проверен), без page errors и без ошибки Rootik asset. Строгие source/installed suites прошли свои console/page-error assertions. Screenshot получены CDP `Page.captureScreenshot` после настоящего DOM layout: обычное element screenshot ожидало stability; неуспешная попытка evidence не считается. Снимки открыты и просмотрены, а не только записаны.
- После первого green geometry pass визуальный просмотр выявил broken-word BottomBar/segments, слишком узкий Select и просвечивание окна. Исправления проверены новым meaningful regression и повторно просмотрены. Числа тестов не использовались как замена визуальной проверке.

### Сохранённые snapshots

Это несколько inspection snapshots, не pixel-baseline tests. Полный Lab остаётся воспроизводимым через `bun run dev` → Composition Compatibility Lab.

[Wide header](component-compatibility/header-wide.png), [narrow header](component-compatibility/header-narrow.png), [narrow navigation](component-compatibility/navigation-narrow.png), [narrow Toolbar](component-compatibility/toolbar-narrow.png), [narrow table/local scroll](component-compatibility/table-narrow.png).

## Проверки и приёмка

- `bun run check`: typecheck source/verification, Biome **333 files**, library build **175 modules**, `check:dist` **2 reachable core JS modules** — pass.
- Targeted composition suite: **27/27 pass**, включает meaningful регрессии исправлений и focus cases reviewer.
- Final full browser gate: **406/406 pass**, 3.4 min, один worker, **379 прежних + 27 новых**. Это итоговое дерево после всех CSS/focus fixes. Промежуточные 403/405 pass не выдаются за финальный результат.
- Installed `check:consumer`: pass для реального tarball, strict types, Node SSR, browser hydration/native flows, optional assets/tree-shaking; **58 TSX** typechecked. Новый installed compatibility fixture действительно исполняет narrow TopBar/SectionHeader/StatusBar, static ListRow flow, retained popup/draft и pinned native Modal/focus. Exact guide snippets — typecheck, не blanket runtime proof.
- `build:stories`: pass, Ladle **2.24 MiB**. Dedicated component-auditor source/SSR/browser review принят после CR-01 fix и дополнен проверкой финальных CSS selectors/roles; собственные probes и границы описаны отдельно в [review](component-compatibility-review.md).

## Not verified / границы

Реальный AT, Firefox/WebKit/WebView, actual browser zoom/text-only resize 200%, text-spacing acceptance всего каталога, rendered contrast всех backgrounds/состояний, все размеры/локали/fonts и произвольные пользовательские JSX не проверены. Визуальный просмотр текущих screenshots не закрывает старый contrast finding A1-01 и не означает WCAG conformance. Для необычной комбинации использовать Lab и конкретный native host contract; имена/типы без DOM исполнения не считаются visual pass.

## Stage checkup

- TODO/memory/plan/indexes, README и verification/consumer README синхронизированы; stage 23 Done. Docs-steward profile применён read-only, выявленная формулировка про исторические 56 TSX уточнена; текущий результат 58.
- Валидация локальных links/anchors, 173 core classification rows, 24 Lab/result anchors, 5 PNG и закрытых stage23 checkboxes прошла. Итоговый Biome: 333 files, pass. Story-only `.rk-composition-lab` отсутствует в shipped dist/styles.css.
- SHA256 исходных 450 tracked/untracked файлов: 428 без изменений, 22 изменены только в объявленной работе этапа; ни один исходный файл не удалён. Новых файлов 14: guide/plan/reports, fixtures и три story assets, включая пять намеренно сохранённых inspection PNG. Исходные пользовательские dirty changes вне scope сохранены; package, lockfile, AGENTS, skills и ADR не менялись.
- Собственные Ladle/Vite/Chromium остановлены; `bun run clean` удалил dist/Ladle build/test outputs. Порты 61000–61004 проверены свободными на IPv4/IPv6. Временные probes/logs и Node/Chromium tools удалены, пользовательский cached Chromium сохранён. Полезные пять PNG остаются в docs/reference.
- Полные runtime gates не повторялись после только документационного checkup; использованы результаты конечного shipped code и actual consumer. Публикация/commit/merge не выполнялись.
