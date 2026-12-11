# Stage22 — A6: telemetry

Дата: 2026-12-11. Scope: 16 core exports и рецепт `stat`; текущее рабочее дерево `reload` при HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`, включая dirty/untracked. Это не сравнение с main/HEAD~1. Применён Markdown-профиль `component-auditor` и четыре прикладных навыка; специальных host-tools с этими именами не запускалось.

## Confirmed findings

<a id="a6-01"></a>

### A6-01 — Medium: hidden extreme root обнуляет видимую положительную Treemap

- Source: [treemap-model.ts: 83](../../src/telemetry/treemap-model.ts#L83), [treemap.tsx: 72](../../src/telemetry/treemap.tsx#L72). Consumers: `Treemap` с фильтрацией корней и существенно различающимися порядками величин.
- Инвариант: после скрытия большого корня оставшийся положительный finite leaf должен занимать доступную площадь; hidden data не должны определять геометрию видимой композиции. Применим DEC-025 и публичный `hiddenSeries` контракт.
- Причина: maximum вычисляется по всем leaf до visibility; `1e-300 / 1e300` становится 0. `treemapLayout` отбрасывает нулевой weight, а фильтрация корней выполняется после потери величины.
- Наблюдение: пара `huge=1e300`, `tiny=1e-300`, `hiddenSeries=["huge"]` даёт 0 leaf rects и `data-rk-empty=true`, хотя raw table содержит`1e-300`. Удаление huge из массива даёт 1 rect и непустую диаграмму. Подтверждено фактическим SSR, без предположений о цвете/AT.
- Минимальное воспроизведение из корня:

```sh
bun -e 'import {createElement as h} from "react"; import {renderToStaticMarkup as render} from "react-dom/server"; import {Treemap} from "./src/telemetry/treemap"; const nodes=[{id:"huge",label:"Hidden huge",value:1e300},{id:"tiny",label:"Visible tiny",value:1e-300}]; for (const [label,props] of [["hidden huge",{nodes,hiddenSeries:["huge"]}],["removed huge",{nodes:[nodes[1]]}]]) { const html=render(h(Treemap,props)); console.log(JSON.stringify({label,rectangles:(html.match(/class="rk-treemap-leaf rk-chart-tone"/g)||[]).length,empty:html.includes("data-rk-empty=\"true\""),rawValue:html.includes("<td>1e-300</td>")})); }'
```

- Follow-up: пересчитать безопасные веса по видимому набору до layout, сохранив raw values/IDs/palette; добавить случай скрытия extreme root и возвращения обратно.

### Shared A7-02 — native hidden перебивается display

Единая причина и воспроизведение находятся в [A7-02](component-quality-audit-wave-7.md#a7-02--medium-native-hidden-перебивается-author-display). В A6 фактически подтверждены 14 exports: `AreaChart`, `BarChart`, `BulletChart`, `DonutChart`, `Gauge`, `Histogram`, `Legend`, `LineChart`, `ScatterChart`, `Sparkline`, `StackedBarChart`, `Tracker`, `Treemap`, `WaffleChart`. Повторный finding не создаётся.

## Hypotheses / risks

- `formatChartValue` округляет default textual output; это не записано дефектом: руководство composition/targets явно предлагает `formatValue={String}` для каждого представимого знака, formatter принадлежит публичному контракту. Таблица получает исходные samples через formatter, а не проценты/геометрические clamp.
- Неколорное различение всех совпадающих user-supplied tones, все pairs графика/фона и forced-colors всех семейств не измерены. Переиспользование semantic tokens не считается rendered contrast pass.

## Not verified

Реальный screen reader/AT, Firefox/WebKit/WebView; browser zoom и отдельное 200% text resize; полная матрица текстовых интервалов. Тесты 360px/20px не заменяют эти оси. Точный `StatRecipe` не имеет отдельного browser interaction assertion; `check: consumer` компилирует его TSX, но сам extractor не выполняет экспорт. У `Sparkline` не найден прямой installed runtime instance. No global WCAG claim.

## Coverage

- Source: прочитаны все 16 public props/renderers, `path`, `chart-model`, `chart-dimensions`, `ChartDataTable`, `target-model`, `composition-model`, `histogram-model`, `numeric-chart`, `treemap-model`; общие ownership/unique-ID helpers, CSS, соответствующие stories/guides и assertions.
- Проверенные source-инварианты: raw samples отдельно от clamped geometry; missing/zero; deterministic IDs; keyboard activity отдельно от visibility; native table/legend; bounded matrix/hierarchy; plot observers/font/resize cleanup. A6-01 и shared A7-02 остаются исключениями.
- Исполнен отдельный probe 51 exports (16 A6+35 A7):каждый экспорт действительно вызван внутри `RootikProvider` с минимальными содержательными props и дважды `renderToStaticMarkup`; результаты совпали 51/51. Это проверка deterministic representative SSR, не всех вариантов и не hydration.
- Отдельный Chromium 153.0.8010.12, viewport1280×900, default dark/rich 13px, full stylesheet (локальные @import раскрыты без изменения CSS), SSR markup: измерены `getComputedStyle().display`/client rects для `hidden=true`; сервер не запускался. Для 14 A6 roots hidden не скрывает layout.
- Свежий общий baseline A0 пройден: `check`, `build: stories`, **379/379 browser**, `check: consumer` с **56 TSX**. Полный suite: Chromium 159.0.8154.6 (revision 1255), Node 24.24.0, Bun 1.4.5; подробные команды — [baseline](component-quality-audit-baseline.md). Cleanup фиксируется в [итоге этапа](../plans/22-catalogue-quality-audit.md). Существующие assertions ниже сопоставлены по фактическому содержанию, не только imports.
- Рецепт [`stat`](../guides/composition-recipes.md#stat):прочитан `StatRecipe`, который передаёт app-owned latency в `KeyValue`; эффектов/часов нет. Его exact default JSX дополнительно SSR-проверен отдельно; browser/installed runtime этого exact export остаётся Not verified.
- Probes работали в `/tmp`, Chromium закрыт finally; shipped source, fixtures и skills не менялись.

| Export | Прямое существующее browser evidence | Findings |
| --- | --- | --- |
| [AreaChart](../../src/telemetry/area-chart.tsx) | [sparse samples show where a short series ends and where NaN breaks a stream](../../docs/scripts/verification/telemetry.spec.ts) | A7-02 |
| [BarChart](../../src/telemetry/bar-chart.tsx) | [BarChart pointer position maps to stable category IDs and owner rejection is respected](../../docs/scripts/verification/chart-families.spec.ts) | A7-02 |
| [BarsList](../../src/telemetry/bars-list.tsx) | [BarsList sorts stably, retains signed ratios and never mutates frozen app input](../../docs/scripts/verification/chart-families.spec.ts) | — |
| [BulletChart](../../src/telemetry/bullet-chart.tsx) | [out-of-range goals and measurements clamp only geometry and native numeric values](../../docs/scripts/verification/composition-charts.spec.ts) | A7-02 |
| [DonutChart](../../src/telemetry/donut-chart.tsx) | [donut area reflects proportions; a single quantity produces a complete ring rather than a degenerate arc](../../docs/scripts/verification/composition-charts.spec.ts) | A7-02 |
| [Gauge](../../src/telemetry/gauge.tsx) | [out-of-range goals and measurements clamp only geometry and native numeric values](../../docs/scripts/verification/composition-charts.spec.ts) | A7-02 |
| [Heatmap](../../src/telemetry/heatmap.tsx) | [heatmap arrows follow RTL and repair external focused-cell removal](../../docs/scripts/verification/distribution-charts.spec.ts) | — |
| [Histogram](../../src/telemetry/histogram.tsx) | [histogram numeric intervals conserve counts, close the final edge and retain missing/outside samples](../../docs/scripts/verification/distribution-charts.spec.ts) | A7-02 |
| [Legend](../../src/telemetry/legend.tsx) | [controlled Legend rejection restores pressed state and emits one request](../../docs/scripts/verification/chart-families.spec.ts) | A7-02 |
| [LineChart](../../src/telemetry/line-chart.tsx) | [LineChart null samples split paths and short series retain their real endpoint](../../docs/scripts/verification/chart-families.spec.ts) | A7-02 |
| [ScatterChart](../../src/telemetry/scatter-chart.tsx) | [removed scatter identities do not inspect a different point at their former index](../../docs/scripts/verification/distribution-charts.spec.ts) | A7-02 |
| [Sparkline](../../src/telemetry/sparkline.tsx) | Нет отдельного поведенческого assertion; только SSR/source и hidden probe | A7-02 |
| [StackedBarChart](../../src/telemetry/stacked-bar-chart.tsx) | [percent stacks normalize positive and negative sides independently without replacing raw table values](../../docs/scripts/verification/composition-charts.spec.ts) | A7-02 |
| [Tracker](../../src/telemetry/tracker.tsx) | [Tracker RTL and data removal repair focus, keyboard inspection overrides hover](../../docs/scripts/verification/chart-families.spec.ts) | A7-02 |
| [Treemap](../../src/telemetry/treemap.tsx) | [empty branches carry no invented value or area](../../docs/scripts/verification/distribution-charts.spec.ts) | A6-01, A7-02 |
| [WaffleChart](../../src/telemetry/waffle-chart.tsx) | [waffle largest-remainder allocation is exact and tie breaking preserves immutable input order](../../docs/scripts/verification/composition-charts.spec.ts) | A7-02 |
