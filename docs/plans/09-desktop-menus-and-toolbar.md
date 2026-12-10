# Stage 9 — Desktop Menus & Toolbar

**Status:** Done  
**Phase:** Stage Checkup complete  
**Authorized:** 2026-12-09, как первая группа [общей дорожной карты](component-completion-roadmap.md).

## Goal

Добавить 7 компонентов: ContextMenu, MenuSub, MenuRadioGroup, MenuRadioItem, Menubar, MenubarMenu, Toolbar. Переиспользовать MenuItem, Portal/Provider/Modal scope, useFloating и общий dismissable-layer. Существующий Menu API сохраняется.

## Design / Technical Approach

- Общий private MenuList: own-level navigation, radio/checkbox semantics, one roving tab stop, typeahead/IME cleanup, nested subtree closure и явный root close. Pointer hover переключает siblings; переход через gap сохраняет подменю, таймеры очищаются.
- MenuSub открывается Enter/Space/ArrowRight (RTL зеркально), закрывается ArrowLeft/Escape к trigger; selection закрывает всю ветку. Родительская навигация не собирает потомков портального подменю. Disabled не активируются. IDREF появляются только вместе с portal DOM.
- ContextMenu: render-prop region с ref/handlers; right click и Shift+F10/ContextMenu key, координаты с viewport clamp. Keyboard открытие использует live region bounds; focus restore не перехватывает outside click. В disabled/inert области сохраняется browser menu.
- RadioGroup владеет string value/defaultValue; items сообщают выбор один раз и используют menuitemradio, без nested native form semantics.
- Menubar — общий roving focus и один открытый menu ID; ArrowLeft/Right и hover переключают меню, ArrowDown/Up открывают first/last item, Escape возвращает trigger, Tab выходит из всей группы. Нативные кнопки, локализуемые labels.
- Toolbar — native div role=toolbar, один tab stop среди доступных кнопок/ссылок/контролов, горизонтальная/вертикальная клавиатура и RTL, Home/End. Не перехватывать редактирование текста и клавиши вложенного popup. MutationObserver чинит удаление/disabled controls, cleanup восстанавливает исходные tabIndex.
- Стили — текущий слой rootik/tokens, без новых blur/анимаций. Public refs/attrs на настоящих targets; controlled/default ownership не меняется.

## Non-Goals

Не включать OS-global menus/hotkeys, long press gesture engine, router, upload/fetch, старый MenuContext как public API или runtime deps. Следующие группы дорожной карты остаются обязательными для общей цели.

## File Structure

src/overlays/menu.tsx и private menu helpers, context-menu.tsx, menubar.tsx; src/navigation/toolbar.tsx; CSS в overlays/navigation; src/stories/desktop-actions*.tsx; verification/consumer fixtures; guide desktop-actions.md.

## Verification Criteria

- Keyboard/pointer/context coordinates, nested sibling/deep selection и поочерёдный Escape; Menubar switching/Tab; radio ownership; Toolbar orientation/RTL/disabled/removal и native input keys.
- Native Modal/Drawer portal/inert, multiple Provider, initial open/controlled rejection, unmount timers, narrow/20px dark/light rich/minimal; console/page errors absent.
- Сохранить 108 старых browser scenarios, проверить all 7 exports/type contracts в installed tarball, SSR/hydration и новые compiled docs.
- check/stories/browser/consumer, live Ladle, API/CSS/docs review; audit/todo/memory обновлены, clean. Затем следующая группа.

Источники клавиатурных паттернов: [WAI menu/menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/), [WAI toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/).


## Result

Все 7 exports созданы; сохранён старый Menu API, добавлены ArrowUp/Down trigger entry, mounted IDREF и общий private MenuList. Исправлен конфликт hover/focus подменю. Пройдены check, stories, **125/125 browser** (108 прежних + 17 новых), installed tarball TypeScript/SSR/hydration и **17 TSX-примеров**. Live Ladle проверен на desktop dark/rich и 360px/20px light/minimal, включая nested native dialog/provider; console/page errors отсутствуют в финальной приёмке.

API/CSS/docs review и DEC-018 выполнены, audit/baseline/guide/todo/memory обновлены. Clean и удаление временных кадров/скриптов выполнены. Chromium — проверенный движок; остальные движки этим стендом не проверены. Публикации/merge нет. Общая цель остаётся активной: следующие 11 групп и 33 recipes ещё не закрыты.
