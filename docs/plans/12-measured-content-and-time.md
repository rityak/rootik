# Stage 12 — Measured Content & Time

**Status:** Done  
**Phase:** Stage Checkup complete  
**Authorized:** 2026-12-09 — полная итеративная цель, группа 12 [roadmap](component-completion-roadmap.md).

## Goal

Добавить Timer, Spoiler и Indicator в текущем стиле. Baseline: 131 core, 174 browser, 21 compiled TSX. Закрыть реальные контракты времени, measured clamp и anchored counters, а затем перейти к группе 13.

## Design / Technical Approach

- Timer: elapsed/countdown в миллисекундах, explicit referenceTime для SSR, running opt-in, pause/resume без потери остатка, initialElapsed/resetKey и formatter. Один shared visibility-aware clock с RelativeTime; hidden tab прекращает ticks, реальное прошедшее время учитывается после возврата. Countdown ограничивается нулём и вызывает onEnd один раз на поколение, включая StrictMode; reset/смена исходных данных/unmount не оставляют stale callback. Невалидные входные числа дают явный invalid state. По умолчанию ticks не live announcements.
- Spoiler: maxHeight CSS length (default em), actual content measurement/resize/font changes, controlled/default expanded, toggle только при overflow, стабильный ARIA control и единственный DOM экземпляр children. Текст остаётся доступен SR при визуальном clamp. Вход фокуса временно раскрывает содержимое до выхода — safe-focus pin действует и при controlled collapse/rejection, чтобы не обрезать активный control/portal. Local PortalScope сохраняет popup ownership. Не вводить анимированный fade/gradient.
- Indicator: anchored count/dot поверх children, max/showZero/visible/native hidden, circle/rectangle overlap и четыре logical placement с RTL. Badge/StatusDot текущей палитры; отдельная доступная label, полное число не теряется при max display. Marker не перехватывает pointer и не добавляет tab stop. Props/ref относятся к span wrapper; не клонировать интерактивного ребёнка.
- React 19 refs/native attributes, semantic CSS в rootik, minimal/reduced статичны; никаких runtime deps.

## Non-Goals

Server-authoritative billing clocks, субсекундные часы/worker, transport/persistence, virtualized rich documents, sanitization HTML, legacy animation engine. Timer — UI отображение, не источник бизнес-времени. Controlled Spoiler сохраняет предпочтение владельца; фокус временно удерживает фактическое раскрытие.

## File Structure

src/content/{timer,spoiler}.tsx; src/feedback/indicator.tsx; content measured CSS; shared existing relative-clock. Ladle Content Signals Lab, source browser fixture, installed tarball fixtures и guide measured-content-and-time.md.

## Verification Criteria

- Fake-clock browser tests elapsed/countdown/pause/resume/reset/reconfigure/onEnd once/StrictMode/hidden visibility/unmount/invalid, SSR deterministic initial markup и hydration.
- Spoiler short/long/resize/fonts/dynamic children/CSS length, controlled rejection, keyboard focus reveal/external collapse, local popup/Modal, single mount and cleanup.
- Indicator max/zero/dot/hidden/invalid/count labels/circle/RTL/placements; wrapper attrs/ref и child click/focus не нарушаются.
- 360px/20px dark/light rich/minimal и reduced preferences; live Ladle; API/CSS/docs review.
- Все прежние 174 browser и 21 recipes, check/stories/installed consumer/SSR/hydration; обновить аудит/baseline/roadmap/todo/memory/ADR, clean.

## Result / Stage Checkup

- Timer, Spoiler и Indicator реализованы как три core export; публичные types/native refs/attrs и CSS проверены. Shared clock не дублирован; focus safety действует и при controlled rejection.
- `check`, `build:stories`, **194/194 browser** (174 прежних + 20 новых), installed tarball types/SSR/hydration/native interactions/assets/tree-shaking и **23 TSX-примера** проходят. После правок истории целевые 20 сценариев повторены.
- Live Ladle проверен desktop dark/rich, native Detail dialog и 360px/20px light/minimal/reduced. Финальные console/page errors отсутствуют; один transient Vite optimize-dep 504 устранён прогревом cache. Narrow Spoiler scrollWidth=clientWidth.
- Guide, catalogue/changelog, baseline, аудит **134 core + 29 optional**, DEC-021, roadmap/memory/todo синхронизированы; каждый public core учтён ровно один раз, ссылки целы.
- `clean` и удаление временных stage12 logs/screenshots выполнены, созданный Ladle остановлен. Dirty worktree прошлых этапов сохранён, публикации/merge нет. Общая цель активна: далее группа 13, ещё **39 поведений и 33 recipes**.
