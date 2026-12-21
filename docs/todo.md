# TODO

- [x] Проверить [индикатор Dock](plans/27-dock-glide.md) в Desktop Environment Lab.
Трекер **Rootik 2.0**; релизная ветка `main`, разработка `reload`. Этапы 0–21 и вся roadmap каталога завершены: **54 поведения + 33 рецепта, 87/87 строк**. Текущий состав — [173 core + 29 optional](component-audit.md). Этапы 22–23 завершены: аудит и проверка/исправление совместимости композиций.

## Этап 26 — Спокойный цельный UI, ambient-градиенты и релиз 2.1.0

[План](plans/26-calm-ui-and-ambient-gradients.md), **Status: Done** (2026-12-12). [PR #83](https://github.com/rityak/rootik/pull/83), закрыты `#76–#82`.

- [x] Рефактор темы (контраст `#79`, подавление transitions `#80`, `geometry="soft" | "sharp"`, `composeAmbientGradient` / `extractThemeFromPixels` с внешним цветом)
- [x] `AppShell chrome="unified"`, десктопный `BottomBar` (`#77`), `HeroBand`, `PageHeader`, `SettingsGroup`/`SettingsRow`, `StatStrip`
- [x] `Chip`/`ChipGroup`, `PowerButton tile/circle`, тихие варианты контролов, `List inset` + `ListRow onSelect`/`trailingReveal`, обновлённый `LogView`
- [x] Фиксы `#76`, `#78`, `#81` и гармонизация стилей этапов 4+
- [x] История `calm-single-window`, CI `406/406 browser` + `check:consumer`, выпуск `v2.1.0`

## Этап 25 — Документация для ИИ-агентов

[План](plans/25-ai-agent-documentation.md), **Status: Done** (2026-12-11). Краткое руководство по разработке приложений с Rootik и `llms.txt` со ссылками на документацию репозитория.

- [x] Руководство, `llms.txt`, ссылки из README/getting-started и включение индекса в npm `files`
- [x] Проверка API/примеров/ссылок/пакета и baseline check/stories
- [x] Stage checkup: закрыть план и задачи, обновить memory, убрать созданные артефакты

Результат: [инструкция для ИИ-агентов](guides/ai-agents.md), [llms.txt](../llms.txt). Check/stories/installed consumer (59 TSX) прошли, 133 ссылки и состав пакета проверены, созданные артефакты удалены.

## Этап 24 — Релиз 2.0.0

[План](plans/24-release-2.0.0.md), **Status: Done** (2026-12-11). Пользователь поручил перенести результат в `main`, создать релиз 2.0 и опубликовать обновление в npm.

- [x] Проверить ветки, свободную версию/тег, права и GitHub Release → npm Trusted Publishing
- [x] Обновить README/changelog для 2.0.0, сохранить breaking migration и известные ограничения
- [x] Проверить финальный пакет, `check` и CI на точном release candidate
- [x] Зафиксировать работу, перенести `reload` в `main` через PR после успешного CI
- [x] Создать тег `v2.0.0` и опубликованный GitHub Release на проверенном коммите `main`
- [x] Дождаться publish workflow; проверить registry `rootik@2.0.0`, `latest`, provenance и tarball
- [x] Stage checkup: закрыть release tracking, убрать локальные build/temp outputs, проверить чистоту дерева

Результат: [PR #75](https://github.com/rityak/rootik/pull/75), [релиз v2.0.0](https://github.com/rityak/rootik/releases/tag/v2.0.0), [npm 2.0.0 / latest](https://www.npmjs.com/package/rootik/v/2.0.0). CI candidate и `main`, publish, registry integrity/provenance и установка из публичного npm прошли. Полные SHA и evidence — в плане.

## Этап 23 — Совместимость композиций

[План](plans/23-component-composition-compatibility.md), **Status: Done** (2026-12-11). Пользователь поручил сначала составить план, затем проверить внешний вид и совместимость компонентов в разных hosts и исправить подтверждённые проблемы.

### C0 — Карта и границы

- [x] Классифицировать 173 core exports и общий контракт 29 optional icons: hosts/slots, compound parts, inline content, leaf/data-driven components
- [x] Записать карту host → children с supported/conditional/invalid примерами и ограничениями HTML/форм/portals

### C1 — Composition Compatibility Lab

- [x] C01–C05: TopBar и варианты кнопок/групп, SectionHeader, StatusBar, BottomBar; standalone и framed/flush AppShell
- [x] C06–C09: Toolbar/Dock/NavRail и primitives/panels; поля, menus, icons/indicators, nested Surface
- [x] C10–C13: ListRow/Table/DataTable/Tabs/Accordion; действия в строках/ячейках и retained content/popups
- [x] C14–C18: Modal/Drawer/Popover/HoverCard/FloatingWindow/Menu compositions; title/body/footer, local portals и фокус
- [x] C19–C24: Field/Fieldset/InputGroup, content actions, retained wrappers, charts/MasterDetail, media и nested Provider

### C2 — Проверки и исправления

- [x] Проверить и исправить подтверждённые layout/CSS/ownership проблемы; сохранять public/native contracts
- [x] Desktop, fresh narrow viewport и 280/360px containers; 13/20/26px text, dark/light rich/minimal, representative density/RTL
- [x] Проверить hit targets/focus, popup clipping, forms/IDREF, reduced preferences/forced colors; открыть screenshots и осмотреть Ladle
- [x] Добавить meaningful browser regressions и evidence для всех 24 сценариев; source/SSR/installed/visual/AT не смешивать

### C3 — Приёмка

- [x] Component-auditor review изменённых hosts и реальных композиций; устранить подтверждённые findings в scope
- [x] `check`, stories, browser regressions, installed consumer; зафиксировать реальные результаты и ограничения
- [x] Stage checkup: guide/results/TODO/memory/plan/indexes, cleanup и сохранность исходного dirty tree

Результат: [карта hosts/children](guides/component-compatibility.md), [24 сценария и evidence](reference/component-compatibility-results.md), [приёмка reviewer](reference/component-compatibility-review.md). Проверки: **406/406 browser**, `check`, stories, installed consumer с **58 TSX**. Исправлен A5-02 этапа 22; остальные 11 findings остаются отдельным scope.

## Этап 22 — Catalogue Quality Audit

[План](plans/22-catalogue-quality-audit.md), **Status: Done** (2026-12-11). Scope: **202 компонента + 33 рецепта = 235 строк** текущего рабочего дерева. Review read-only; подтверждённые дефекты становятся отдельными задачами только после соответствующего поручения на исправление.

### Подготовка — завершена

- [x] Перепроверить project skills и agents: 7 навыков, 4 профиля; routing и evidence-границы согласованы
- [x] Провести read-only ревизию документации, TODO, ссылок, счётчиков exports/recipes и существующих evidence
- [x] Актуализировать устаревшие формулировки, сократить завершённую историю и сохранить актуальный backlog
- [x] Зафиксировать семь волн аудита, роли, ledger и критерии приёмки в плане этапа 22

### A0 — Evidence inventory и API baseline

- [x] Зафиксировать HEAD и текущее dirty/untracked состояние; повторить baseline без выдуманного diff base
- [x] Создать ledger на 235 строк со Source/Browser/SSR/Installed/Visual/AT/Zoom-Preferences статусами и ссылками на evidence
- [x] Выполнить `api-architect` проход public exports, hooks/functions, declarations, optional icons и package/dist graph
- [x] Зафиксировать доступные браузеры/AT и непроверенные границы; прежние 379/56 не считать новым прогоном

### Волны аудита

- [x] **A1:** theme/backdrop/primitives/typography/icons — 24 core + 29 optional и 7 recipes; включая `visual-auditor` и rendered contrast
- [x] **A2:** controls/editors — 40 core и 8 recipes; native forms/reset, accepted/draft state, IME, stale async, CodeEditor/SchemaForm
- [x] **A3:** overlays/FloatingWindow — 22 core и 4 recipes; portals/top layer/focus/IDREF/dismissal и non-drag move/resize
- [x] **A4:** layout/navigation — 16 core и 9 recipes; SplitPane, MasterDetail, roving, links/history, narrow/sticky/focus
- [x] **A5:** data — 20 core и 4 recipes; tables/stable IDs/tree/SortableList/OverflowList/async lifecycle
- [x] **A6:** telemetry — 16 core и recipe `stat`; exact data/geometry, extremes, identity, inspection, labels/non-color evidence
- [x] **A7:** content/feedback/media/decor — 35 core; clocks/observers/live states/images/Lightbox/QR/reduced/static output

### Итоговая приёмка

- [x] Объединить wave reports без дублей root causes; каждому confirmed finding назначить воспроизведение, контракт и follow-up
- [x] Проверить, что все 235 строк имеют явные Verified/Finding/Not verified/N/A результаты по применимым осям
- [x] Выполнить необходимые повторные API/CSS проверки, документировать фактические команды и непроверенные AT/browsers/zoom/contrast
- [x] `docs-steward` checkup: синхронизировать ledger/plan/TODO/memory, очистить только созданные аудитом artifacts/servers

Результат: [235-row ledger](reference/component-quality-audit-ledger.md), [12 Medium findings и scoped follow-ups](reference/component-quality-audit-summary.md), [API pass](reference/component-quality-audit-api.md). Свежие `check`, stories, 379/379 browser, installed consumer с 56 TSX и 6 contrast-helper tests прошли. Все 202 компонента и 33 exact recipe exports source SSR-rendered. AT, реальные 200% zoom/text resize, другие engines и полная rendered-contrast матрица явно Not verified.

В этапе 22 выполнен только аудит. Его A5-02 исправлен этапом 23; остальные 11 findings остаются отдельным implementation scope. Гипотезы не приравнены к дефектам. Завершение аудита не означает WCAG-сертификацию.

<a id="закрытие-общего-checkup"></a>
## Завершённые этапы

- [x] Этапы 0–20 и общий checkup: [индекс планов](plans/README.md), [завершённая roadmap](plans/component-completion-roadmap.md), [каталог](component-audit.md)
- [x] Этап 21 — [Component Quality Skills & Auditor](plans/21-component-quality-skills.md): четыре прикладных навыка, routing, read-only component-auditor и проверенный contrast helper
- [x] Все 33 композиционных рецепта: [руководство](guides/composition-recipes.md) и installed SSR/native-flow baseline

Промежуточные счётчики и «следующий этап» внутри Done-планов сохраняются как история соответствующей приёмки, а не как открытые задачи.

## Backlog следующих этапов — расширение UI kit

Эти расширения находятся вне обязательного scope аудита и требуют отдельного Discuss → Plan → Tasks:

- Отдельная измеримая виртуализация, resize/reorder колонок — при необходимости, вне текущей базовой коллекции.
- Время/таймзоны и open-ended/сложные календарные диапазоны — отдельные контракты после date-only основы.

Alias-сценарии и простые панели/настройки имеют [33 проверяемых рецепта](guides/composition-recipes.md). Прежняя декоративная SVG-система не переносится.
