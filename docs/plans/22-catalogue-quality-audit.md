# Stage 22 — Catalogue Quality Audit

**Status:** Done

**Phase:** Audit and stage checkup complete — 2026-12-11

**Authorized:** после подготовки плана пользователь 2026-12-11 поручил выполнить задания TODO. Выполнен read-only аудит текущего рабочего дерева и документационный checkup; исправления компонентов остаются отдельным implementation scope.

## Goal

Проверить качество, доступность и потребительские контракты всего текущего каталога: **173 core + 29 optional icon adapters + 33 recipes = 235 строк**. Результат — прослеживаемый ledger, воспроизводимые findings и явные границы проверенного, а не только повторение существующих тестов.

Аудируется фактическое рабочее дерево `reload`, включая staged, unstaged и untracked файлы. Это не diff-review: без отдельно заданного base не утверждать, когда и кем внесён дефект.

## Non-Goals

- Не менять `src/`, public API, fixtures или skills во время review; подтверждённые исправления становятся отдельными задачами после авторизации.
- Не объявлять полное соответствие WCAG по прохождению тестов, DOM-скану, скриншотам или каталожному учёту.
- Не строить Cartesian-произведение всех props и не выдавать проектные решения Rootik за дефекты по внешним стилевым рекомендациям.
- Не включать виртуализацию, resize/reorder колонок и time/timezone расширения из backlog в обязательный scope.
- Не выбирать `main` или `HEAD~1` как baseline и не перезаписывать существующие рабочие изменения.

## Evidence Model

До волн создать `docs/reference/component-quality-audit-ledger.md` на 235 строк: export или recipe anchor, source, story/fixture/consumer, владелец волны, применимые проверки, evidence links, findings и статусы.

Для каждой строки отдельно отметить:

- Source;
- Browser/взаимодействия;
- SSR/hydration;
- Installed package;
- Visual/rendered contrast;
- AT;
- Zoom/reflow/preferences.

Допустимые статусы: `Verified`, `Finding`, `Not verified`, `N/A` с причиной. Общий helper или representative composition подтверждает общий инвариант, но не делает неисполненный public элемент автоматически проверенным. Compound parts и каждый из 29 icon adapters получают собственные строки. Одинаковая причина оформляется одним finding со списком затронутых consumers.

Каждый confirmed finding содержит severity, `file:line`, затронутый state/consumer, ожидаемый инвариант, наблюдаемое поведение, минимальное воспроизведение, source cause и применимый DEC/rule/WCAG criterion. Hypotheses и Not verified не смешиваются с дефектами.

## Design / Technical Approach

### A0 — Evidence inventory и API baseline

1. Зафиксировать HEAD, `git status` и границу рабочего дерева. Повторить текущий baseline существующими командами; **379 browser/format/catalogue и 56 TSX** до повторного запуска остаются результатом приёмки этапа 20 от 2026-12-10, а этап 21 отдельно повторил `check`/stories.
2. Создать и сверить ledger на 235 строк с `src/index.ts`, `src/icons/index.ts`, каталогом и recipe anchors. Отдельно связать каждую строку с уже существующими source/browser/SSR/installed/visual доказательствами, не присваивая неисполненные проверки.
3. `api-architect` выполняет отдельный read-only проход public exports, hooks/functions (`useConfirm`, `useToast`, theme/extractor), prop/declaration contracts, `rootik/icons` и package/dist graph. Эти не-component API не добавляются в счёт 235, но получают явный отчёт.
4. Записать доступные браузеры/AT и ограничения среды. Chromium-only suite не означает Firefox/WebKit/целевые WebView; 360px/20px и DPR не заменяют 200% zoom/text resize; существующие reduced/forced-colors сценарии не распространяются автоматически на весь каталог.

### A1 — Foundation, typography и icons

**Scope:** theme, backdrop, primitives, typography, icons — **24 core + 29 optional**; recipes `appearance-settings`, `scope`, `card`, `chart-panel`, `spacer`, `section-label`, `scroller` — **7**.

Проверить Provider scope, semantic roles, реальные rendered contrast pairs, шрифты/кириллицу/диакритику, масштабирование, один blur, minimal/reduced/forced-colors, accessible names и декоративность SVG, optional icon adapter/package boundaries. `visual-auditor` ведёт dedicated CSS/compositing проход этой волны.

### A2 — Controls и editors

**Scope:** controls + editors — **40 core**; recipes `native-select`, `search-input`, `form`, `settings-group`, `settings-row`, `choice-cards`, `checkbox-cards`, `chip-group` — **8**.

Начать с общих form/reset/controllable helpers, затем потребителей. Проверить FormData/validity/reset/form owner/fieldset/legend, accepted value против draft/query, IME/paste, controlled rejection, stale async work, native selection и Tab escape у CodeEditor, canonical values и native projection у SchemaForm.

### A3 — Overlays и FloatingWindow

**Scope:** overlays + FloatingWindow — **22 core**; recipes `confirm-button`, `dialog`, `toaster`, `menu-checkbox-item` — **4**.

Начать с Portal/PortalScope, floating/dismissal/focus helpers. Проверить native top layer и initial-open SSR, local portals, mounted IDREF, dismissal одного слоя, focus restoration/removed triggers, HoverCard gap/pin/Escape, nonmodal ownership, pointer/keyboard и независимую single-pointer non-drag альтернативу move/resize.

### A4 — Layout и navigation

**Scope:** layout + navigation — **16 core**; recipes `action-bar`, `page-header`, `page-body`, `sidebar`, `top-nav`, `shell-menu-button`, `title-bar`, `splitter`, `resizable-panel` — **9**.

Проверить SplitPane drag и single-pointer non-drag альтернативу, MasterDetail retained DOM/inert/focus, Toolbar/Dock roving и repair, настоящие links/history/modified clicks, узкие containers, sticky focus/anchors и keyboard против pointer путей.

### A5 — Data и коллекции

**Scope:** data — **20 core**; recipes `disclosure`, `item`, `item-group`, `nest` — **4**.

Проверить native table/compound semantics, stable IDs, sorting/pagination/selection ownership, tree removal/roving, SortableList draft/cancel/capture/non-drag path, OverflowList единственный DOM и pinned Modal, bounded inspectors и stale async lifecycle.

### A6 — Telemetry

**Scope:** telemetry — **16 core**; recipe `stat` — **1**.

Проверить exact raw table против clamped geometry, missing/zero/extremes/subnormals, stable active/hidden IDs, pointer/keyboard inspection, numeric precision, clipping labels, meaningful non-color distinction, SSR determinism и observer cleanup. Спорные rendered contrast/CSS вопросы передать `visual-auditor` с конкретной парой и состоянием.

### A7 — Content, feedback, media и decor

**Scope:** content + feedback + media + decor — **35 core**; отдельных recipes нет.

Проверить timer/clock/observer cleanup, live announcements, hidden/inert сохранение drafts, image failure/source replacement, Lightbox focus/identity, QR encoded-value alternative и machine-readable exception, static/reduced/forced-colors exact numeric text и named/decorative SVG.

### Итоговая сверка

- `component-auditor` объединяет волны без дублирования root causes; каждый finding получает дальнейшее действие, но не исправляется в рамках review.
- `api-architect` повторяет только фактически затронутые/незакрытые package и declaration вопросы; `visual-auditor` — конкретные нерешённые rendered/CSS вопросы.
- `docs-steward` синхронизирует ledger, wave reports, TODO и memory, отделяя audit findings от backlog расширений.
- Повторить покрывающие итоговый scope проверки и очистить только созданные аудитом artifacts/servers; существующее dirty tree сохранить.

## Skills и роли

- `component-auditor` — владелец единого read-only отчёта каждой волны; применяет `rootik-component-architecture`, `rootik-component-a11y`, `rootik-component-stress` и `ui-surface-craft` по релевантности.
- `visual-auditor` — A1 и конкретные CSS/compositing/rendered contrast вопросы остальных волн.
- `api-architect` — A0, итоговая приёмка и фактические изменения/риски public contracts.
- `docs-steward` — документационная синхронизация и checkup.
- Существующие Ladle/browser fixtures используются для реальных композиций; browser agent подключается, если доступен. Отсутствие workspace agent или AT фиксируется как граница, а не заменяется утверждением о выполненной проверке.

Обязательной панели всех специалистов для каждой строки нет. Актуальный routing: [component quality workflow](../guides/component-quality-workflow.md).

## File Structure

Во время этапа создаются только документация и временные evidence за пределами shipped package:

- `docs/plans/22-catalogue-quality-audit.md` — scope, статусы волн и итоговый индекс;
- `docs/reference/component-quality-audit-ledger.md` — 235 строк и evidence statuses;
- `docs/reference/component-quality-audit-wave-1.md` … `wave-7.md` — findings/coverage по волнам;
- `docs/todo.md`, `docs/memory.md` — активные задачи и краткий текущий контекст.

Временные probes — в `docs/scripts/` только при повторной ценности либо в OS temp с последующей очисткой. Существующие verification/consumer fixtures не переписываются ради read-only аудита.

## Verification Criteria

1. Все **235 строк** имеют назначенную волну и явный результат по каждой применимой оси; `N/A` и `Not verified` содержат причину.
2. Все 29 optional adapters, compound parts, 33 recipes и отдельный не-component public API проход прослеживаются без двойного учёта.
3. Каждый confirmed finding воспроизводим и содержит источник, наблюдаемый результат, ожидаемый контракт и дальнейшее действие. Непроверенные AT/zoom/browsers/contrast не выдаются ни за pass, ни за defect.
4. Wave reports фиксируют фактически исполненные команды/сценарии, размеры/modes/preferences и cleanup. Прежние 379/56 не называются новым запуском без повторения.
5. Документация и TODO соответствуют результатам; audit completion не означает «все дефекты исправлены» или «WCAG certified».

## Planning Checkup — 2026-12-10

Перепроверены 7 project skills и 4 agent profiles; новых относительно этапа 21 нет. Read-only ревизия документации подтвердила устаревшие переходы roadmap, старый счётчик 143 core в TODO, два broken baseline anchors и неоднозначное описание optional icons. Исправления документации и сокращённый активный TODO входят в подготовку плана; компонентный аудит и runtime checks в этой фазе не выполнялись.

## Результат и Stage Checkup — 2026-12-11

- A0 и A1–A7 выполнены. [Baseline](../reference/component-quality-audit-baseline.md) фиксирует HEAD, исходные 87 dirty/untracked путей, среду и исполненные команды. [Ledger](../reference/component-quality-audit-ledger.md): **235/235 уникальных строк**, отдельные статусы Source/Browser/SSR/Installed/Visual/AT/Zoom-Preferences и причины пробелов.
- [Итог](../reference/component-quality-audit-summary.md): **12 Medium findings**, без дублирования общей причины; каждое имеет воспроизведение, source location, контракт и scoped follow-up. Непроверенные гипотезы отдельно. [Dedicated API pass](../reference/component-quality-audit-api.md) рассмотрел 16 core non-component API и optional factory вне счёта 235; новых отдельных API дефектов не подтвердил.
- Source review и фактический source SSR всех 202 components и 33 EXACT recipe exports выполнены. Все 29 optional adapters имеют собственное rendered-name smoke evidence; installed runtime optional fixture покрывает CheckIcon, остальные не помечены автоматически pass.
- Fresh `check`, `build:stories`, **379/379 browser**, `check:consumer` с **56 TSX**, **6 helper tests** прошли. Live Ladle Typography/Surfaces просмотрен. Full baseline повторно не запускался после только документационных изменений; evidence повторно использовано по scope.
- AT, Firefox/WebKit/WebView, реальный 200% browser zoom/text resize, полная text-spacing и rendered-contrast матрица явно Not verified. Аудит завершён в границах evidence model, а не как WCAG-сертификация или исправление findings.
- TODO/memory/plan/reference indexes синхронизированы; постоянные DEC/rules не изменялись. Заключительная сверка ссылок, source hashes и cleanup записана в [итоге](../reference/component-quality-audit-summary.md#stage-checkup).
