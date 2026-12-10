# Stage 10 — Collections & Overflow

**Status:** Done  
**Phase:** Stage Checkup complete  
**Authorized:** 2026-12-09 — вторая группа [общей дорожной карты](component-completion-roadmap.md).

## Goal

Добавить TreeSelect, SortableList и OverflowList. Все три закрывают поведение выбора/порядка/размещения устойчивой коллекции; переиспользовать формы этапа 6/8, Tree/Popover и Menu/Toolbar этапа 9. Baseline: 126 core, 125 browser, 17 compiled TSX.

## Design / Technical Approach

### TreeSelect

- Stable unique string IDs и string labels с children/disabled. Данные и transport принадлежат приложению, выбор один. Controlled/default value, onValueChange, clear, required/name/form/ref на настоящем фокусируемом control; hidden form value — принятый ID.
- Popup с настоящим Tree, независимые selection/expansion, явные keyboard entry/return focus/Escape и native Modal/Provider scope. Search при наличии сохраняет путь к совпадению и ancestors; недоступные ветки не активируются. Не превращать плоский listbox в ложное дерево.
- Native reset/cancelled reset/external form/disabled Fieldset и first legend exception. Устаревший/неизвестный selected ID не выдаётся как известный доступный option; поведение описать и проверить. Без implicit multi/cascade/lazy loading.

### SortableList

- Generic items + getKey/renderItem, стабильные IDs. Controlled/default порядок по ID; данные не мутировать. Отдельная native drag handle, pointer capture с touch-action только на handle; вложенные controls остаются обычными.
- Keyboard: Space grab, Up/Down (либо Left/Right по orientation) меняют draft position, Enter/Space commit, Escape cancel. Pointer release commits once, pointer cancel возвращает draft. Announcements/labels локализуемы, фокус остаётся на живом handle.
- Disabled элементы/группа не запускают drag; remove/reorder/owner change во время drag отменяет устаревший draft. Listener/capture cleanup на unmount. Без HTML5-only drag и без virtualization engine.

### OverflowList

- Generic stable items; renderItem для видимых действий, renderOverflow получает реально скрытый пул. Priority/порядок определяются явными props; не создавать недоступный +N без возможности открыть скрытые действия.
- Измерение по реальной ширине контейнера/элементов, шрифтам и resize; SSR детерминирован. Не монтировать интерактивные children дважды для замеров: сохранять один DOM экземпляр, невидимые измеряемые wrappers исключать из focus/ARIA через inert/aria-hidden.
- Резервировать ширину overflow trigger; корректны ноль/все/частично помещающиеся items, крупный шрифт/RTL, изменение данных. Если исчезает сфокусированное действие, возвращать к живому overflow trigger; не красть фокус извне. Observer/font/listener cleanup.

## File Structure

src/data/{tree-select,sortable-list,overflow-list}.tsx и private collection helpers; при необходимости controls styles; stories коллекций, browser fixture, installed consumer, guide collections.md.

## Non-Goals

Server fetch/persistence, multiple selection/cascade, tree grid, virtualization, приложение файлового менеджера и legacy aliases. Следующие группы полной дорожной карты остаются обязательными.

## Verification Criteria

1. Все 3 root exports/strict generic/ref types и zero deps; API/CSS audit.
2. TreeSelect native form/required/reset/disabled/known ID, keyboard/tree/search/focus/Modal; SortableList pointer/keyboard/controlled rejection/cancel/stale/unmount; OverflowList measurements/resizing/priority/zero-fit/focus/SSR.
3. Сохранить 125 прежних browser tests; новые meaningful browser/installed SSR/hydration checks и compiled docs; 360px/20px, dark/light rich/minimal, reduced preferences, live Ladle.
4. Check/stories/browser/consumer, docs/audit/roadmap/baseline sync, clean. Закрыть только эту группу, затем перейти к этапу 11.


## Result

Все три exports реализованы. TreeSelect использует accepted ID/query и Tree/dialog с native form lifecycle; SortableList — immutable generic data и pointer/keyboard snapshot draft; OverflowList — один экземпляр действия, priority measurement, local portals и native Modal ownership pin. Добавлены additive Tree.onItemActivate и Popover.autoFocus.

Пройдены check, stories, **154/154 browser** (125 прежних + 29 новых), installed tarball TypeScript/SSR/hydration/native forms/assets/tree-shaking и **19 TSX-примеров**. Реальный pointer drag, cancellation/unmount, controlled rejection, external form/legend/disabled, zero-fit/state/focus и resize открытого Modal закреплены регрессиями.

Live Ladle: tree/search, drag draft, overflow menu, 360px/20px light/minimal и nested dark/minimal dialog. Финальные console/page errors отсутствуют; проверенный движок — Chromium. API/CSS/docs review выполнен; DEC-019 и guide/catalogue/audit/baseline обновлены. Каталог: **129 core + 29 optional**, 86 точных исторических совпадений, 77 оставшихся имён. Clean и удаление временных кадров/скриптов выполнены, созданный Ladle остановлен; merge/публикация не выполнялись.

Общая цель остаётся активной: следующие 10 групп (44 поведения) и 33 recipes ещё не закрыты. Следующая — выбор цвета.
