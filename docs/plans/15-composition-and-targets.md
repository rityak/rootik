# Stage 15 — Composition & Targets

**Status:** Done  
**Phase:** Stage Checkup complete  
**Authorized:** полная последовательная [roadmap](component-completion-roadmap.md), продолжена пользователем 2026-12-10.

## Goal

Добавить StackedBarChart, DonutChart, BulletChart, Gauge и WaffleChart. Baseline: 143 core, 247 browser, 29 compiled TSX. Сохранить текущие React 19/native CSS/SSR контракты и совместимость существующих графиков.

## Design / Technical Approach

- StackedBarChart использует категории/ряды BarChart, раздельно складывает положительные и отрицательные значения от нуля; mode absolute/percent, vertical/horizontal, missing/zero, visibility/active ID ownership, keyboard/pointer, native data table. Суммы и пропорции вычисляются в масштабированном пространстве без overflow; percent нормализует каждую сторону отдельно. Palette назначается до фильтрации.
- DonutChart/WaffleChart принимают immutable именованные доли со stable IDs. Только конечные неотрицательные величины участвуют в составе, null/nonfinite/negative остаются missing в accessible table. Нулевые доли не получают площадь, all-zero имеет явное empty состояние. Legend управляет видимостью и восстанавливает all-hidden. Сумма нормализуется через максимальный sample; Waffle использует ограниченное число клеток и largest-remainder allocation с стабильным разрешением равенств. Точные значения не заменяются округлёнными клетками.
- BulletChart: значение, независимая цель и именованные интервалы на одной шкале; Gauge: полукруглая шкала/needle и цель. Bounds конечные, reversed нормализуются, out-of-range рисуется clamped при сохранении исходного текста. Null/nonfinite — missing, не нулевое измерение. Native accessible tables сохраняют шкалу/цель/интервалы; без ложного progress semantics.
- Статические SVG/HTML, текущие semantic tones и rootik layer, minimal/reduced без gradient/blur/animation. React 19 ref/native attrs и deterministic SSR. Private helpers переиспользуются следующей группой; публичен только контракт компонентов.

## Non-Goals

Не вводить новый chart engine, transport/persistence, zoom/brush, time scales или runtime dependencies. Группы 16–20 и все recipes остаются обязательным продолжением roadmap.

## File Structure

src/telemetry: stacked-bar-chart, composition-model, composition-chart, donut-chart, waffle-chart, bullet-chart, gauge и composition-charts.css; Composition Charts Lab, browser/consumer fixtures и guide composition-and-targets.md.

## Verification Criteria

- Сохранить все 247 прежних browser сценариев; source StrictMode и installed tarball SSR/hydration/types/tree-shaking.
- Signed stacking/percent/orientation/gaps/zero/extreme bounds; visibility/active acceptance и rejection, unique IDs, immutable inputs.
- Donut full circle/one slice/zero/missing/negative/extreme; Waffle bounded integer allocation, deterministic remainder ties и точные table values.
- Bullet/Gauge finite/reversed/equal bounds, target/interval labels, clamped geometry и original values, empty/invalid data.
- Keyboard/pointer, dynamic data/resize/unmount, refs/native attributes; 360px/20px dark/light rich/minimal, independent reduced preferences и Provider isolation.
- Check/stories/browser/consumer, live Ladle, API/CSS/docs review, каталог/roadmap/todo/memory/baseline и clean; затем этап 16.


## Result / Stage Checkup

- Реализованы все пять core API (148 core + 29 optional). Signed scaled stacking, полные donut rings, bounded exact Waffle allocation, отдельные raw/clamped scalar semantics и static named range Legend. Shared BarChart renderer сохраняет прежний grouped contract; горизонтальная ось адаптирует tick density/label budgets к реальной ширине.
- `check`, stories, **278/278 browser** (247 прежних +31 новых), installed tarball types/SSR/hydration/native interactions/assets/tree-shaking и **43 TSX** проходят. Browser suite выполнен тремя последовательными shards 93/93/92 после внешнего SIGTERM первого монолитного процесса без test failures. Обновлённые bbox assertions проверяют horizontal absolute/percent в каждом narrow режиме.
- Независимый API review выявил и подтвердил исправление percent underflow между резко разными signed величинами; дополнительно проверены154 scalar/composition SSR edge combinations. CSS review без blockers. Live Ladle desktop dark/rich и 360px/20px light/minimal/reduced: extreme/missing/zero/clamped, axis labels без пересечений, document overflow 0px, console/page errors 0.
- Все **33 recipes** дополнены отдельным guide с33 anchors/11 TSX modules. SSR каждого примера выполнен; installed fixture проверяет реальные forms/reset, confirm cancel/accept, menu checkbox/native table, Drawer, Modal, toast undo, keyboard resize и nested scope.
- Guide/catalogue/changelog/audit/ADR/baseline/roadmap/todo/memory синхронизированы;33 recipe rows ссылаются на проверяемые примеры. Исторический backlog очищен от противоречащего полной roadmap откладывания.
- `clean` выполнен, созданный Ladle остановлен, temporary preview scripts удалены; прежний dirty worktree сохранён, публикации/merge нет. Общая цель активна: далее этап 16, ещё **25 поведений**; recipes закрыты.
