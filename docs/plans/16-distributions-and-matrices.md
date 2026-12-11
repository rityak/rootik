# Stage 16 — Distributions & Matrices

**Status:** Done

**Phase:** Stage Checkup complete

**Authorized:** полная последовательная [roadmap](component-completion-roadmap.md), продолжение 2026-12-10.

## Goal

Закрыть Histogram, Heatmap, ScatterChart и Treemap. Baseline: 148 core, 278 browser, 43 compiled TSX; все 33 recipes приняты. Повторно использовать finite/ratio/palette/dimensions и native chart controls, сохранив существующие графики.

## Design / Technical Approach

- Histogram: numeric X, counts по Y, automatic bounded bin count или explicit strictly increasing finite edges. Интервалы [from,to), последний закрыт справа. Nonuniform bins имеют пропорциональную ширину; height означает count, не probability density. Missing/out-of-domain исключаются из counts, сохраняются в native sample table. Auto edges интерполируются без overflow и дедуплицируются; одинаковые samples образуют singleton impulse, не выдуманный широкий интервал. Bin ID зависит от точных boundaries; pointer/keyboard и controlled/default active ownership.
- ScatterChart: immutable keyed series/points с независимыми finite X/Y, отдельными bounds/formatters/units, stable palette и native Legend visibility. Только полные pairs влияют на geometry/domains. Out-of-domain points не clamped к краям; таблица сохраняет исходные coordinates. Inspectable points идут в input order, Home/End/arrows/Escape, pointer nearest в screen pixels с bounded hit threshold; active point identity не переносится по индексу после удаления.
- Heatmap: keyed rows/columns и sparse keyed cell values. Native table с row/column headers и читаемыми numbers, discrete semantic intensity поверх opaque surfaces, не только цвет. Missing отличается от 0. Optional native buttons/roving по матрице для inspection с отдельными accepted active ID и focus; native attributes/refs и local scroll viewport сохраняют narrow layout. Duplicate/orphan cell coordinates — явная ошибка.
- Treemap: keyed hierarchical nodes, branch weight выводится из leaf quantities. Finite nonnegative leaf values участвуют в площади, invalid — missing, zero без площади. Bounded cycle/duplicate traversal, input-order recursive slice-and-dice layout, scaled weights без overflow. Native full-path table/legend сохраняют labels/values вне SVG. Palette назначается до visibility; optional leaf pointer/keyboard inspection и controlled/default ownership. Не вводить тяжёлый squarify/drilldown engine.
- Статические SVG/HTML, @layer rootik/current semantic tokens, React 19 refs/native attrs, deterministic SSR, minimal/reduced, zero new runtime dependencies. Измеряемые observers только на фактических numeric plots и с cleanup; simple fixed-viewBox layouts не требуют дополнительных listeners.

## Non-Goals

Zoom/pan/brush, statistical fitting/density estimator, transport/persistence, virtualized massive matrices, legacy aliases и внешние chart packages. Остальные 21 поведение roadmap остаются обязательным продолжением.

## File Structure

src/telemetry: histogram(+private bins), scatter-chart, heatmap, treemap(+private hierarchy/layout), distribution CSS; Distribution Charts Lab, browser/consumer fixtures и guide distributions-and-matrices.md.

## Verification Criteria

- Сохранить 278 browser / 43 TSX и существующие geometry/overlay/native form regressions.
- Histogram endpoints/nonuniform/invalid edges/count conservation/missing/outside/singleton/adjacent/MAX/subnormal; Scatter independent XY/missing pair/clipping/overlap pointer ties/visibility/active removal/controlled rejection.
- Heatmap native table headers/zero/missing/intensity/duplicates/orphans, keyboard/focus/RTL/dynamic data; Treemap branch/leaf proportions/full paths/zero/missing/extreme, invalid/cyclic/bounded trees и immutable input.
- Refs/native attributes, controlled/default ownership, dynamic resize/font/unmount, SSR/hydration and installed export/types/table interactions.
- 360px/20px dark/light rich/minimal, independent reduced preferences, nested Provider и axis text bboxes; live Ladle/API/CSS/docs reviews.
- Check/stories/browser/consumer, catalogue/ADR/baseline/roadmap/todo/memory и clean, затем группа 17. Цель не завершена до всех групп.

## Acceptance — 2026-12-10

319/319 browser, including 41 distribution scenarios; check/stories/installed tarball SSR/hydration/native flows and 46 compiled TSX pass. API/CSS/docs reviewed; DEC-025 and catalogue updated (152 core). Empty branch value no longer creates a leaf; generated axis labels are compact while raw tables remain exact. Live Ladle desktop and 360px/20px light/minimal/reduced: no page/console errors or document overflow; numeric X labels do not overlap. Clean completed, owned Ladle stopped. Continue stage 17; 21 behaviors remain.
