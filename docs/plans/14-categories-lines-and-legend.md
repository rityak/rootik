# Stage 14 — Categories, Lines & Legend

**Status:** Done  
**Phase:** Stage Checkup complete  
**Authorized:** 2026-12-09 — группа 14 полной [roadmap](component-completion-roadmap.md).

## Goal

Добавить BarChart, BarsList, Tracker, LineChart и Legend. Baseline: 138 core, 221 browser, 26 compiled TSX. Закрыть сравнение категорий, ranking/status history, самостоятельную линейную визуализацию и управление рядами без копирования legacy charts.

## Design / Technical Approach

- Private chart helpers: semantic palette, finite samples/overflow-safe domains, formatting и measured SVG geometry с SSR snapshots/resize/font cleanup. Stable IDs обязательны; duplicate IDs дают явную ошибку, nonfinite/null — missing, не ноль. Нулевые и отрицательные значения сохраняются.
- LineChart/AreaChart используют private Cartesian renderer. Area сохраняет default smooth/fill и существующие class/keyboard/axis/sparse contracts. Line по умолчанию linear, не создаёт gradient/area paths; поддерживает linear/smooth/step curves, shared-index gaps, points/keyboard HUD, controlled/default hidden series и accessible data table. Цвет назначается до фильтрации, домен X не сдвигается при скрытии ряда. Area получает совместимые opt-in curve/visibility/data-table extensions.
- Legend: отдельный static list или interactive button group с named items/values/dashed swatches, controlled/default hidden IDs, disabled options и aria-pressed. All-hidden разрешён и восстанавливается через те же controls; нет лишних form fields. Plot/legend используют одинаковые тона.
- BarChart: stable categorical IDs и grouped series, vertical/horizontal geometry, zero baseline и signed finite values, missing slots, explicit bounds/clipping, labels/unit/formatter, legend visibility и pointer/keyboard active category. Accessible native data table сохраняет полные labels/values.
- BarsList: HTML ranking с signed proportional tracks, labels/values/descriptions, stable none/ascending/descending sort и optional native row action. Missing остаются отличимыми от0; без неявного изменения входных arrays.
- Tracker: named intervals/status text/semantic tone, readable glyphs и HUD, native buttons и существующий Toolbar roving для последовательного просмотра/activation. Disabled intervals пропускаются клавиатурой; dynamic data/focus repair и clear empty/invalid states. Это app-owned history, не transport/clock.
- Текущие tokens/rootik layer, React 19 refs/native attrs, static minimal/reduced, zero runtime deps. Не анимировать SVG filters, не вводить тяжёлый chart engine.

## Non-Goals

Stacking/donut/distributions относятся к группам 15/16; zoom/pan/time scales/brush/virtualization, external chart libraries, transport/persistence/export engine. Existing Area/Sparkline не переписываются ради имени нового компонента.

## File Structure

src/telemetry/{chart-model,cartesian-chart,line-chart,legend,bar-chart,bars-list,tracker}.tsx/ts и categorical CSS; additive AreaChart/path changes. Chart Families Lab, source browser/installed fixtures и guide categorical-and-line-charts.md.

## Verification Criteria

- Сохранить все 221 прежних browser / 26 TSX, особенно Area sparse/gaps/tone/shared indices, narrow legend/axis и SSR titles.
- Line/Area curve/fill distinction, finite extreme domains, singleton/empty/missing/reversed bounds, visibility ownership/rejection/stable tones/domain, pointer/keyboard HUD и full data table.
- Bar orientations/zero/signed/missing/groups/bounds/IDs, active category ownership, axis labels, changing data/resize/font/unmount; BarsList sorting/immutable/missing/actions; Tracker labels/glyph/roving/RTL/disabled/removal.
- SSR/hydration deterministic geometry/IDs, installed exports/types/tree-shaking and compiled recipes; no browser globals before mount.
- 360px/20px dark/light rich/minimal/reduced и nested Provider; live Ladle, API/CSS/docs review.
- Check/stories/browser/consumer, audit/ADR/baseline/roadmap/todo/memory и clean. Затем группа 15; вся цель остаётся активной.

## Result / Stage Checkup

- Реализованы пять core API. Общий Area/Line renderer сохраняет Area defaults/legacy sparse classes, добавляет curves/visibility и nullable Line samples без заливки/gradient nodes. Native Legend/Bar/List/Tracker сохраняют signed/zero/missing semantics, stable IDs и управление владельца.
- `check`, `build:stories`, **247/247 browser** (221 прежний + 26 новых), installed tarball types/SSR/hydration/native interactions/assets/tree-shaking и **29 TSX-примеров** проходят. После marker CSS проверены все 25 первоначальных chart cases + 4 telemetry; финальный полный прогон включает также independent reduced-transparency case.
- Исправлены intrinsic overflow скрытой таблицы (clipped wrapper), floating-point duplicate axis ticks, narrow extreme value wrapping и minimal marker shape. Старый regression selector теперь адресует конкретную live region, а не все sr-only helpers нового Legend.
- Live Ladle проверен desktop dark/rich, sparse keyboard inspection, 360px/20px light/minimal/reduced, horizontal signed bars, ranking/status. Финальные console/page errors отсутствуют; оба square markers имеют одинаковую ненулевую высоту. API/CSS/docs review выполнен, no runtime deps/new blur.
- Guide/catalogue/changelog, baseline, аудит **143 core + 29 optional**, DEC-023 и tracking docs синхронизированы; каждый public core учтён ровно один раз, ссылки целы.
- `clean`/temp cleanup выполнены, созданный Ladle остановлен. Dirty worktree прежних этапов сохранён, публикации/merge нет. Общая цель активна: далее группа 15, ещё **30 поведений и 33 recipes**, несмотря на нулевые исторические Need/Partial counters.
