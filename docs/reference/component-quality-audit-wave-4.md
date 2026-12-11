# Stage 22 / A4 — Layout и navigation

Дата: 2026-12-11. Read-only review текущего дерева `reload`, HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`; dirty/untracked входят в scope, сравнение с иной ревизией не выполнялось. Профиль `component-auditor` применён как инструкция поддерживаемого subagent, без заявления о запуске отдельного workspace tool. Использованы architecture/a11y/stress/visual skills.

Scope: **16 core + 9 recipes**. [Ledger](component-quality-audit-ledger.md), [baseline и свежие общие проверки](component-quality-audit-baseline.md), [итог](component-quality-audit-summary.md).

## Confirmed finding

<a id="a4-01"></a>

### A4-01 — Medium: resize панелей требует drag при работе одним указателем

- Источник: [split-pane.tsx:76](../../src/layout/split-pane.tsx#L76), обработчики изменения размера на строках 89–95 и keyboard на 142–159. Затронуты `SplitPane resizable`, `MasterDetail resizable` и точные guide recipes [splitter](../guides/composition-recipes.md#splitter), [resizable-panel](../guides/composition-recipes.md#resizable-panel). Без `resizable` finding неприменим.
- Инвариант: изменение размера, доступное через author-defined drag, должно иметь эквивалентный click/tap путь без удержания и перемещения указателя. Клавиши не заменяют этот путь; возможен внешний equivalent control приложения. В проверенных standalone consumers и двух recipes такого control нет. Это не UA scrollbar, рисование или essential drag: тот же размер уже изменяется клавишами. Применимый критерий — [WCAG 2.2, 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html); применимые исключения проверены.
- Наблюдение: обычный click по handle оставляет 200 px; ArrowRight даёт 212 px; drag даёт 260 px. В DOM только separator, вспомогательных resize buttons/input/menu нет. Source вызывает `commitSize` только из pointermove и keydown.
- Минимальный repro: отрендерить `<SplitPane resizable stackOnCompact={false} minSize={100} maxSize={500} defaultSize={200} primary="Master" secondary="Detail" />`; попробовать изменить размер одними click/tap. По handle можно начать/закончить drag, но последовательность отдельных кликов не задаёт новый размер. Для сравнения нажать ArrowRight.
- Evidence: отдельный Chromium 159.0.8154.6 (Playwright revision 1255), React StrictMode, 1280×800, default dark/rich/13px; `splitBefore=200`, `splitAfterClick=200`, `splitAfterArrow=212`. Проверялся реальный source-компонент с подключёнными Rootik styles, без подмены обработчиков. Версии и общие тесты — в baseline.
- Follow-up: отдельная задача реализации click/tap resize controls или документированной полноценной композиции с эквивалентным native input. Проверить controlled acceptance/rejection, обе оси и bounds; добавить регрессию независимого pointer пути. Код в этом аудите не исправлялся. Сходные по критерию findings других реализаций группируются в общей follow-up, но не считаются одной source cause.

## Source coverage

| Экспорт | Проверенный контракт | Реальное runtime evidence в существующей suite |
| --- | --- | --- |
| AppShell | native main, слоты, framed/flush, container и один shell blur; CSS и source прочитаны | `regressions.spec.ts`: `desktop framed shell supports the intermediate 16px font scale`; узкий shell в `narrow large type … remains readable and actions fit` |
| TopBar | native header, ref/слоты, dragRegion/no-drag CSS | Та же shell composition; отдельный нативный Electron/Tauri drag не проверен |
| BottomBar | native nav, mobileOnly, container switch | Source SSR; самостоятельный browser сценарий переключения BottomBar не найден — Not verified |
| NavRail | local collapsed context, width tokens, header/footer/scroll | Source SSR и точный `SidebarRecipe` SSR; отдельный browser collapse/reflow не проверен |
| SectionHeader | слоты, native props/ref, semantic background | Source SSR и точный `PageHeaderRecipe` SSR; отдельная interaction-проверка не требуется для оболочки, rendered coverage Not verified |
| StatusBar | native footer, start/end, clipping CSS | Source SSR; самостоятельная browser/contrast проверка Not verified |
| Pane | native div/ref и flex constraints | Source SSR; отдельный rendered consumer Not verified |
| SplitPane | controlled/default sizing, bounds, оси, pointer capture и keyboard | Supplemental click/keyboard/drag probe; `application-services.spec.ts`: `MasterDetail desktop reuses SplitPane and mounts both views once`; installed recipe keyboard assertions в `scripts/check-consumer.ts:724` |
| MasterDetail | measured container, retained DOM, hidden/inert/PortalScope, saved focus и Modal pin | `application-services.spec.ts`: `compact MasterDetail preserves drafts and restores the selected master focus`; `MasterDetail controlled rejection and removed master target preserve focus safety`; `native Modal pins a compact pane until close and then applies external navigation`; `a mounting Modal is kept visible when the same action requests a pane switch` |
| Toolbar | one tab stop, own-level roving, editing keys, RTL/vertical, mutation repair и cleanup | `desktop-actions.spec.ts`: `Toolbar roves, retains native text keys and repairs disabled/removed controls`; `vertical and RTL toolbar reserve the correct axes` |
| Dock | actual Toolbar composition, props/ref | `desktop-environment.spec.ts`: `Dock reuses native roving and skips disabled actions; separators stay semantic` |
| DockSeparator | native hr, orientation/ref | Тот же test явно проверяет separator |
| Breadcrumbs | native nav/ol/links, current item, safe ReactNode labels | Source SSR; consumer Workbench SSR/hydration mounts; dedicated click/history assertion Not verified |
| Pagination | finite bounded pageCount/page, bounded render, native modified links | `workbench.spec.ts`: `Pagination is bounded, controlled and keeps real modified links` |
| Stepper | native ol/button, current/status text, disabled, adaptive CSS | `workbench.spec.ts`: `Stepper preserves ordered list semantics and normal keyboard buttons` |
| TableOfContents | real fragments/history, explicit targets, offset/focus, accepted activeId, dynamic observer lifecycle | `application-services.spec.ts`: `TOC has real Unicode fragment links, scrolls its container and focuses the heading`; `TOC scroll-spy follows container position and dynamic section removal`; `TOC responds to URL history and initial fragment without losing native hrefs`; `modified TOC clicks remain native links and controlled active rejection is respected`; `unmounting TOC restores temporary heading tabindex and stops scroll-spy callbacks` |

Дополнительно прочитаны `app-shell.css`, `split-pane.css`, `navigation.css`, `application-services.css`, `lib/controllable.ts`, `lib/inert.ts`, `lib/merge-refs.ts`, `overlays/portal.tsx`, relevant story/fixture/installed consumers. Для Sidebar прочитаны `NavItem`/`NavGroup`; их собственные ledger rows принадлежат A2.

## Recipes — каждая строка проверена отдельно

| Recipe anchor | Проверено по точному guide-коду | Дополнительные границы |
| --- | --- | --- |
| action-bar | local enabled state, native buttons, Blob/object URL release, group semantics; source SSR | Скачать файл реальным click и проверить имя/contents не выполнялось |
| page-header | SectionHeader с настоящим Heading, local revision output/button; source SSR | Реальный click exact recipe не выполнен |
| page-body | Box без вложенного main, именованная focusable ScrollArea, bounded content; source SSR | Scroll/spacing exact recipe в browser не проверены |
| sidebar | named NavRail/NavGroup, unique useId targets, реальные href; source SSR | Exact recipe modified clicks/collapse не проверены |
| top-nav | native nav/links и существующие fragment targets; source SSR | Exact recipe native navigation/узкий layout не проверены |
| shell-menu-button | Drawer accepted open/close, selected page text и native actions; source SSR | Installed representative `RecipeShellNavigation` реально выбирается в `check-consumer.ts:707`; exact guide browser не выполнялся |
| title-bar | local minimize/maximize/close и callbacks WindowControls, App-owned preview; source SSR | Exact recipe keyboard/pointer, WebView OS API и узкий preview не проверены |
| splitter | настоящий resizable SplitPane и bounded props; source SSR; A4-01 | Installed representative keyboard resize не доказывает click/tap alternative |
| resizable-panel | controlled size, повторный mount и app state, native filter input; source SSR; A4-01 | Exact recipe collapse/restore в browser не выполнен; representative installed resize отдельно проверяется |

## Выполненные дополнительные команды и ограничения

В OS temp создан Vite probe на `127.0.0.1:61004`, импортирующий реальные `src/index.ts` и `src/styles/styles.css`. `bun …/non-drag.ts` выполнил реальные Playwright click/keyboard действия; `bun …/run.ts` дополнительно проверил pointer drag. Ошибок страницы в probe нет. `bun …/ssr.tsx` вызвал `renderToString` под `RootikProvider` без browser globals: 20 композиционных mounts охватили все 36 экспортов A4+A5, затем отдельно импортировал и SSR-rendered все 13 точных recipe functions A4+A5. Все прошли, nonempty HTML; для component compositions не было NaN/Infinity. Это source SSR, а не installed hydration каждой строки. Temporary server и probe удалены после записи evidence.

Общие `check`, stories, source browser и installed-package результаты выполняет основной агент; свежий результат и команды находятся в [baseline](component-quality-audit-baseline.md). Существующие browser-сценарии перечислены здесь как точные evidence anchors, их общий pass/fail берётся только из baseline.

Rendered contrast по этой волне не измерен. Нет реального AT, Firefox/WebKit/WebView, 200% browser zoom/text resize, text-spacing acceptance всего scope. Узкие 360px/20px tests покрывают свои конкретные fixture consumers, не все перечисленные exports/recipes. Source SSR не доказывает динамический focus или произношение screen reader. Наблюдение pointercancel у SplitPane (200→260→cancel остаётся 260) зафиксировано как непринятое к дефектам: публичный контракт не обещает draft/rollback; вывод о WCAG pointer cancellation не делался.
