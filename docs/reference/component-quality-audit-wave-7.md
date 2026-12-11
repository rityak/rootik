# Stage22 — A7: content, feedback, media, decor

Дата: 2026-12-11. Scope: 35 core exports; текущее дерево `reload`, HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`, без diff baseline. Применены `component-auditor` Markdown и architecture/a11y/stress/visual skills; библиотека/fixtures/skills не редактировались.

## Confirmed findings

<a id="a7-01"></a>

### A7-01 — Medium: accessor placeholders обходят бюджет JsonView

- Source: [json-view.tsx: 128](../../src/content/json-view.tsx#L128). State: expanded plain/null-prototype object с enumerable accessors и ограниченным `maxNodes`.
- Инвариант: каждый созданный узел инспектора должен укладываться в объявленный bounded node budget; getters при этом не вызываются (DEC-017, правило bounded inspectors).
- Причина: обычные свойства проходят `build()` и уменьшают `remaining`, а accessor placeholder создаётся непосредственно в ternary и не уменьшает счётчик. `remaining` остаётся положительным независимо от количества accessors; не включается `limited`.
- Воспроизведение:

```sh
bun -e 'import {createElement} from "react"; import {renderToStaticMarkup} from "react-dom/server"; import {JsonView} from "./src/content/json-view"; let calls=0; const value=Object.create(null); for(let index=0;index<100;index++) Object.defineProperty(value,`accessor${index}`,{enumerable:true,get(){calls++;return index}}); const html=renderToStaticMarkup(createElement(JsonView,{value,maxNodes:2})); console.log(JSON.stringify({maxNodes:2,treeitems:(html.match(/role="treeitem"/g)||[]).length,limitNotice:html.includes("JSON depth or node limit reached"),getterCalls:calls}));'
```

- Actual: `{"maxNodes":2,"treeitems":101,"limitNotice":false,"getterCalls":0}`. При ещё большем payload общий Tree cap приводит к invalid-data вместо ожидаемой bounded preview. Это не выполнение getters; проблема — число создаваемых nodes.
- Follow-up: учитывать accessor placeholder в том же бюджете/depth/path bookkeeping, сохранить запрет вычисления getter, добавить mixed-accessor/value budget probe.

<a id="a7-02"></a>

### A7-02 — Medium: native hidden перебивается author display

- Source: например [media.css: 76](../../src/media/media.css#L76), [decor.css: 40](../../src/decor/decor.css#L40), [content.css: 339](../../src/content/content.css#L339), [telemetry.css: 70](../../src/telemetry/telemetry.css#L70). Это одна общая причина с несколькими CSS consumers, не 31 независимый дефект.
- Инвариант: public native `hidden` должен скрывать native root и его содержимое; native props и keyboard/focus контракт из `docs/rules.md`/component skill. Это конкретный HTML/CSS контракт; отдельная WCAG-конформность здесь не утверждается.
- Причина: компоненты распространяют `hidden` на DOM, но author `display: flex/grid/inline-block/...` имеет приоритет над UA `[hidden] {display: none}`. Общего защитного правила нет; локальный `Indicator[hidden]` уже показывает нужный инвариант.
- Минимальный consumer: `<RootikProvider><ImageGrid hidden interactive items={[{id:"one",src:"data:,x",alt:"Photo"}]} /></RootikProvider>` с настоящим `src/styles/styles.css`. Проверить root `hidden===true`, `getComputedStyle(root).display`, `getClientRects().length` и `getByRole("button",{name:"Photo"})`.
- Actual, Chromium 153.0.8010.12,1280×900, dark/rich 13px: ImageGrid имеет `hidden=true`, `display: grid`,1 rect; его кнопка`Photo` остаётся доступной через role locator (count1). Для RollingNumber — inline-block, Avatar — inline-flex, Thumbnail — flex, также 1 rect. Это реально отрендеренный full CSS/SSR probe, не вывод из поиска селекторов.
- Подтверждён 31 public HTML export в A6/A7. A7: `Badge`, `EmptyState`, `KeyValue`, `List`, `ListRow`, `ProportionBar`, `StatusDot`, `Truncate`, `Meter`, `ProgressRing`, `Skeleton`, `Spinner`, `Avatar`, `AvatarGroup`, `Thumbnail`, `ImageGrid`, `RollingNumber`. A6: `AreaChart`, `BarChart`, `BulletChart`, `DonutChart`, `Gauge`, `Histogram`, `Legend`, `LineChart`, `ScatterChart`, `Sparkline`, `StackedBarChart`, `Tracker`, `Treemap`, `WaffleChart`.
- A1 отдельно подтвердил ту же причину у `Stack`, `Grid`, `Icon`, `Label`, `CodeBlock`, `Callout` с настоящими rendered roots и доступной hidden-кнопкой; см. [wave1](component-quality-audit-wave-1.md). Итого подтверждены 37 public HTML exports в A1/A6/A7.
- Не распространять результат автоматически на остальные 235 rows. Проверенные controls для сравнения: `MotionLayer` и `Indicator` действительно дают `display: none`,0 rects.
- Follow-up: в согласованном implementation scope защитить обычное native hidden на соответствующих roots, проверить keyboard exclusion/AT tree и восстановление retained children; учесть стандартный `hidden="until-found"`, а не слепо выключить его native поведение. Проверить реальные композиции и representative consumers.

## Hypotheses / risks

- `QrCode` и `SvgArtwork` исключены из A7-02: их public props расширяют `SVGAttributes`, где `hidden` отсутствует. Отдельный строгий TypeScript probe даёт TS2353 для обоих props; Chromium подтверждает, что `SVGElement` не имеет native `.hidden` (без CSS `svg[hidden]` остаётся `display:inline`,1 rect). В первоначальном динамическом probe временный `any` насильно передал неподдерживаемый атрибут. Наблюдение сохранено как граница harness, не как дефект двух API.

- `Progress` распространяет native props на clipped `<progress>`, тогда как его визуальная track — сосед внутри wrapper; `hidden` hiding только native node может оставлять track. В probe проверялся native target, не track bounding box; отдельный подтверждённый finding не создан.
- JSON descriptor discovery материализует все descriptors до node truncation; отдельно не измерены большие payload latency/memory. Это риск, а не доказанный perf defect.
- Fixed QR white/black — разрешённое DEC-026/029 исключение; не найден arbitrary theme literal defect. Golden vectors/full-suite не заменяют новый независимый decoder run.

## Not verified

Screen reader speech/announcements, platform autofill/native chooser, Firefox/WebKit/целевые WebView, browser zoom и 200% text resize. Все rendered text/non-text contrast pairs, image/blur backgrounds, visual focus каждого экспортного state не измерены. Narrow360px/20px и CDP preferences поддерживают только прямо проверенные сценарии. В этой волне не выполнялся новый independent ZXing decode; existing golden model test — другой вид evidence.

## Coverage

- Source: прочитаны 35 public implementations, private `ImageContent`/`qr-model`, shared `relative-clock`, JsonView descriptor/copy traversal, Spoiler observers, feedback ranges, decorators и family CSS; stories/guides/native fixtures и installed fixture compositions.
- Проверенные source пути: общие clocks opt-in/visibility/final listener cleanup; Timer generation/onEnd, no live ticks; Spoiler один DOM/focus reveal/portal ownership; safe literal Highlight; media keyed failure/source replacement; stable Lightbox ID/navigation/Modal lifecycle; static SVG/currentColor/no filters; immediate MotionLayer hidden/inert; exact RollingNumber text отдельно от CSS tracks; reduced/mode scopes. Найденные исключения выше.
- Выполнен representative SSR probe для всех 35 exports (в общей 51-element проверке):два одинаковых renderToStaticMarkup, явные reference time/data. Native initial-open Lightbox portal отсутствует на сервере. Это не hydration/AT pass.
- Выполнен отдельный реальный Chromium 153.0.8010.12 с full stylesheet,1280×900/default dark rich 13px: для hidden=true измерены все смонтированные roots из 51-element набора:33 exposed roots, из них 31 поддерживает native HTML hidden; 2 SVG excluded; закрыт через finally. Это author-hidden rendering evidence, не contrast measurement.
- JsonView accessor-budget и Treemap hidden-extreme probes выполнены отдельно Bun SSR; actual outputs зафиксированы у findings. Свежий общий baseline A0 пройден: `check`, `build: stories`, **379/379 browser**, `check: consumer` и **56 TSX** на Chromium 159.0.8154.6 (revision 1255), Node 24.24.0/Bun 1.4.5; [команды baseline](component-quality-audit-baseline.md), [checkup](../plans/22-catalogue-quality-audit.md).
- Ни один импорт/typeof export сам по себе не помечен runtime pass. В таблице ниже только spec titles с соответствующими assertions; для прочих компонентов явно ограниченный scope. Точный installed runtime охват хранится в 235-row ledger отдельно от документационного typecheck.
- Временные probes — `/tmp`; серверы не создавались; браузер закрыт. Изменены только два wave reports.

| Export | Прямое существующее browser evidence | Findings |
| --- | --- | --- |
| [Badge](../../src/content/badge.tsx) | [Indicator max display retains its full accessible label and leaves child actions native](../../docs/scripts/verification/content-signals.spec.ts) | A7-02 |
| [EmptyState](../../src/content/empty-state.tsx) | [DataState moves through loading, empty, error/retry and lazy ready](../../docs/scripts/verification/workbench.spec.ts) | A7-02 |
| [Highlight](../../src/content/highlight.tsx) | [Highlight treats Unicode and regex metacharacters as literal safe text](../../docs/scripts/verification/workbench.spec.ts) | — |
| [JsonView](../../src/content/json-view.tsx) | [JSON inspector preserves literal text and does not execute getters or cycles](../../docs/scripts/verification/stage8.spec.ts) | A7-01 |
| [KeyValue](../../src/content/key-value.tsx) | Нет отдельного поведенческого assertion; только SSR/source и hidden probe | A7-02 |
| [List](../../src/content/list.tsx) | Нет отдельного поведенческого assertion; только SSR/source и hidden probe | A7-02 |
| [ListRow](../../src/content/list.tsx) | Нет отдельного поведенческого assertion; только SSR/source и hidden probe | A7-02 |
| [LogView](../../src/content/log-view.tsx) | [stream reader pauses follow, retains position on append and reports removed history](../../docs/scripts/verification/stage8.spec.ts) | — |
| [ProportionBar](../../src/content/proportion-bar.tsx) | Нет отдельного поведенческого assertion; только SSR/source и hidden probe | A7-02 |
| [RelativeTime](../../src/content/relative-time.tsx) | [relative time uses a single opt-in clock and removes the last timer](../../docs/scripts/verification/stage8.spec.ts) | — |
| [Spoiler](../../src/content/spoiler.tsx) | [Spoiler local popup and native dialog preserve focus and portal ownership](../../docs/scripts/verification/content-signals.spec.ts) | — |
| [StatusDot](../../src/content/status-dot.tsx) | [Indicator zero, invalid count, dot and visibility have distinct states](../../docs/scripts/verification/content-signals.spec.ts) | A7-02 |
| [Timeline](../../src/content/timeline.tsx) | Нет отдельного поведенческого assertion; только SSR/source и hidden probe | — |
| [Timer](../../src/content/timer.tsx) | [multiple timers share one clock, suspend in a hidden document and clean up the last subscription](../../docs/scripts/verification/content-signals.spec.ts) | — |
| [Truncate](../../src/content/truncate.tsx) | [Truncate enables a focus tooltip only after measured text overflow](../../docs/scripts/verification/workbench.spec.ts) | A7-02 |
| [SvgArtwork](../../src/decor/artwork.tsx) | [six native refs, decorative/named semantics and baked masks contain no live filters](../../docs/scripts/verification/artwork-motion.spec.ts) | — |
| [SvgBackdrop](../../src/decor/artwork.tsx) | [six native refs, decorative/named semantics and baked masks contain no live filters](../../docs/scripts/verification/artwork-motion.spec.ts) | — |
| [SvgSurface](../../src/decor/artwork.tsx) | [six native refs, decorative/named semantics and baked masks contain no live filters](../../docs/scripts/verification/artwork-motion.spec.ts) | — |
| [MotionLayer](../../src/decor/motion.tsx) | [MotionLayer preserves native contents while hidden/inert removes focusability](../../docs/scripts/verification/artwork-motion.spec.ts) | — |
| [RollingNumber](../../src/decor/motion.tsx) | [RollingNumber keeps exact accessible signed/zero/missing/extreme values](../../docs/scripts/verification/artwork-motion.spec.ts) | A7-02 |
| [TextShimmer](../../src/decor/motion.tsx) | [nested rich Provider retains sheen inside minimal while outer backdrop is absent](../../docs/scripts/verification/artwork-motion.spec.ts) | — |
| [BusyOverlay](../../src/feedback/busy-overlay.tsx) | [BusyOverlay preserves inputs and portals, ignores inert layers on Escape and hotkey](../../docs/scripts/verification/workbench.spec.ts) | — |
| [DataState](../../src/feedback/data-state.tsx) | [DataState moves through loading, empty, error/retry and lazy ready](../../docs/scripts/verification/workbench.spec.ts) | — |
| [Indicator](../../src/feedback/indicator.tsx) | [Indicator max display retains its full accessible label and leaves child actions native](../../docs/scripts/verification/content-signals.spec.ts); [Indicator zero, invalid count, dot and visibility have distinct states](../../docs/scripts/verification/content-signals.spec.ts) | — |
| [Meter](../../src/feedback/meter.tsx) | [native progress and meter normalize bounds without losing semantics](../../docs/scripts/verification/workbench.spec.ts) | A7-02 |
| [Progress](../../src/feedback/progress.tsx) | [native progress and meter normalize bounds without losing semantics](../../docs/scripts/verification/workbench.spec.ts) | — |
| [ProgressRing](../../src/feedback/progress.tsx) | [native progress and meter normalize bounds without losing semantics](../../docs/scripts/verification/workbench.spec.ts) | A7-02 |
| [Skeleton](../../src/feedback/skeleton.tsx) | [native progress and meter normalize bounds without losing semantics](../../docs/scripts/verification/workbench.spec.ts) | A7-02 |
| [Spinner](../../src/feedback/spinner.tsx) | [native progress and meter normalize bounds without losing semantics](../../docs/scripts/verification/workbench.spec.ts) | A7-02 |
| [Avatar](../../src/media/avatar.tsx) | [avatars expose names, Unicode initials and a truthful overflow count](../../docs/scripts/verification/media.spec.ts) | A7-02 |
| [AvatarGroup](../../src/media/avatar.tsx) | [avatars expose names, Unicode initials and a truthful overflow count](../../docs/scripts/verification/media.spec.ts) | A7-02 |
| [ImageGrid](../../src/media/image-grid.tsx) | [grid native selection opens a local dialog and restores trigger focus on Escape](../../docs/scripts/verification/media.spec.ts) | A7-02 |
| [Lightbox](../../src/media/lightbox.tsx) | [grid native selection opens a local dialog and restores trigger focus on Escape](../../docs/scripts/verification/media.spec.ts) | — |
| [QrCode](../../src/media/qr-code.tsx) | [QR remains a bounded static image with opaque scan contrast and original Unicode text](../../docs/scripts/verification/media.spec.ts) | — |
| [Thumbnail](../../src/media/thumbnail.tsx) | [failed images retain labels and replacing the source restores the image](../../docs/scripts/verification/media.spec.ts) | A7-02 |
