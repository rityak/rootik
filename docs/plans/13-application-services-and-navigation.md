# Stage 13 — Application Services & Navigation

**Status:** Done  
**Phase:** Stage Checkup complete  
**Authorized:** 2026-12-09 — группа 13 полной [roadmap](component-completion-roadmap.md).

## Goal

Добавить MasterDetail, ConfirmHost/useConfirm, ShortcutsSheet и TableOfContents. Baseline: 134 core, 194 browser, 23 compiled TSX. Закрыть мобильный list/detail lifecycle, scoped async requests, сгруппированную справку и навигацию по документу.

## Design / Technical Approach

- MasterDetail: существующий SplitPane для desktop, ResizeObserver/container width для compact, controlled/default detailOpen и Back. Обе панели монтируются один раз, скрытая исключается через hidden/inert с local PortalScope. При переходе чинится фокус; возврат к последнему доступному master control, иначе к панели. Owner открытого/монтирующегося native Modal временно удерживается видимым до закрытия, затем применяется текущий выбор.
- ConfirmHost: React context-scoped FIFO очередь, useConfirm().confirm()/prompt()/cancelAll(), Promise<boolean>/Promise<string|null>. Не добавлять singleton/window.confirm fallback. AbortSignal отменяет конкретный запрос, unmount host отменяет очередь; StrictMode replay не теряет живые запросы. Confirm использует Modal/alertdialog и безопасный initial focus для danger. Prompt использует native форму/Input/Field, sync/async validate с AbortController и stale/unmount guards; Cancel всегда доступен, повторный pending submit не дублирует принятие.
- ShortcutsSheet: управляемый Modal с группами, поиском по literal labels/description/keys и Kbd. Стабильные уникальные IDs, явное empty/invalid состояние, static descriptions. Компонент показывает назначенные приложением сочетания, не регистрирует глобальных hotkeys.
- TableOfContents: nav с настоящими fragment href, app-owned item IDs/labels/levels, optional scroll container и offset. Controlled/default active ID; scroll-spy на scroll/resize/mutation с одним RAF и cleanup. Plain click переходит к реальному target, правит focus и fragment/history; modified clicks сохраняют поведение ссылки. Missing/duplicate targets не ломают другие разделы. Временный tabIndex для heading снимается после blur/unmount, внешние атрибуты не теряются.
- React 19 refs/native attrs, CSS rootik/semantic tokens, static minimal/reduced, без новых runtime deps.

## Non-Goals

Router/data fetching/persistence, layout virtualizer, generic hotkey engine, глобальная очередь вне React, сетевые изменения, произвольная генерация оглавления из HTML. Бизнес-действие после confirm/prompt остаётся приложению.

## File Structure

src/layout/master-detail.tsx; src/overlays/{confirm,shortcuts-sheet}.tsx; src/navigation/table-of-contents.tsx; application-services.css. Application Services Lab и source/installed fixtures; guide application-services-and-navigation.md.

## Verification Criteria

- MasterDetail desktop/compact/resize, keyboard Back/focus restoration/removal, controlled rejection, retained draft, local popup/native Modal и hidden/inert ownership.
- Confirm/prompt FIFO, accept/cancel/escape/backdrop, initial focus, required/errors, async reject/stale/edit/cancel/abort/queued abort, cancelAll/unmount/StrictMode, scoped hosts/nested Modal, SSR portal omission.
- Shortcuts groups/search/empty/invalid/keyboard/Modal focus; TOC native links/modified clicks/Unicode IDs, container+document scroll-spy, offset/focus/history/controlled rejection/resize/remove/cleanup.
- 360px/20px dark/light rich/minimal/reduced, live Ladle, installed exports/types/SSR/hydration и compiled recipes.
- Сохранить прежние 194 browser/23 recipes; check/stories/browser/consumer, API/CSS/docs review, актуальные audit/ADR/baseline/roadmap/todo/memory и clean.

## Result / Stage Checkup

- Реализованы четыре core API и useConfirm, public contracts/native refs/attrs и CSS проверены. Исправлен focus при одновременном Modal mount + compact switch; TOC сохраняет application history state.
- `check`, `build:stories`, **221/221 browser** (194 прежних + 27 новых), installed tarball types/SSR/hydration/native interactions/assets/tree-shaking и **26 TSX-примеров** проходят. После responsive CSS правок все 27 новых сценариев и consumer повторены.
- Live Ladle проверен desktop dark/rich, compact Back/detail, nested light/minimal confirm внутри native Resource dialog и 360px/20px light/minimal/reduced shortcuts. Финальные console/page errors отсутствуют; narrow Shortcut rows не переполняются. Transient Vite optimize-dep 504 устранён прогревом cache.
- Guide, catalogue/changelog, baseline, аудит **138 core + 29 optional**, DEC-022, roadmap/todo/memory обновлены; каждый core export учтён ровно один раз, ссылки целы.
- `clean`/temp cleanup выполнены, созданный Ladle остановлен. Dirty worktree прошлых этапов сохранён, публикации/merge нет. Общая цель активна: далее группа 14, ещё **35 поведений и 33 recipes**.
