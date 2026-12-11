# Stage 22 / A3 — Overlays и FloatingWindow

**Дата:** 2026-12-11. **Scope:** 21 public overlay exports + FloatingWindow = 22 core; confirm-button/dialog/toaster/menu-checkbox-item = 4 recipes. Working-tree audit на `reload`, HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`, включая dirty/untracked файлы; историческое происхождение findings не определялось. Component-auditor profile применён напрямую subagent; src/fixtures не менялись.

## Confirmed findings

<a id="a3-01"></a>

### A3-01 — Medium: FloatingWindow не предоставляет single-pointer альтернативу drag move/resize

**Source:** [FloatingWindow:134](../../src/desktop/floating-window.tsx#L134) (pointer draft), [144–201](../../src/desktop/floating-window.tsx#L144) (handleProps), [242–267](../../src/desktop/floating-window.tsx#L242) (единственные move/resize handles).

**State/consumer:** обычное открытое окно с default resizable, pointer-only/touch use. Move и resize важны для размещения окна и доступа к его содержимому.

**Expected:** каждая drag-функция имеет эквивалент single-pointer operation без dragging, если нет применимого исключения; keyboard arrows проверяются отдельно. Контракт явно указан в skills/a11y native contracts и плане A3. WCAG 2.2 [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html): произвольная геометрия такого окна не требует именно drag и не реализуется неизменяемым browser/UA control.

**Minimal repro:** `<FloatingWindow defaultOpen title="Audit window" defaultRect={{x:500,y:400,width:300,height:200}}>…</FloatingWindow>`. Нажать/отпустить move title handle без перемещения pointer; так же resize handle. После обеих операций rect остаётся `500,400,300,200`. API/DOM не предоставляют click/tap controls, числовое редактирование rect или иной механизм с тем же результатом. В source `onPointerUp` принимает shown rect от перемещения; без движения commit сравнивает равные значения и ничего не меняет. Keyboard arrow handlers работают, но не удовлетворяют указанному pointer контракту.

**Evidence:** отдельный Chromium1255 probe при 1280×900 в StrictMode проверил оба handle clicks и CSS rect до/после; source trace проверил весь публичный render и handlers. Этот результат не основан на отсутствии assertion в прежнем тесте.

**Follow-up:** добавить достижимый click/tap путь для move и resize, сохранив finite/clamped geometry, draft/cancel и application-owned accepted rect; затем отдельно проверить controlled rejection и обе pointer операции. SplitPane/SortableList имеют отдельные отчёты соответствующих волн, чтобы не скрыть разных реализационных причин.

## Coverage

Все public implementations/props прочитаны: CommandPalette, ConfirmHost, ContextMenu, Drawer, HoverCard, Menu, MenuItem, MenuLabel, MenuSeparator, MenuRadioGroup, MenuRadioItem, MenuSub, Menubar, MenubarMenu, Modal, Popover, Portal, ShortcutsSheet, ToastProvider, Tooltip, Tour, FloatingWindow. Прочитаны private native-dialog/PortalScope/floating/dismissable-layer/command-hotkey/MenuList/window-model, CSS overlays/desktop и реальные Ladle/source/installed consumers.

Проверено в source: Portal omission на сервере и mounted target/IDREF; local Provider/native Modal ownership; native showModal на фактическом portal node; StrictMode close queue guard; top-layer dismissal и restoration; menu own-level roving/typeahead/gap timers; native disabled; controlled accepted visibility; HoverCard preview/pin/gap/Escape suppression и timer cleanup; nonmodal Tour/Window без trap; ConfirmHost FIFO/AbortSignal/generation cancellation; toast focus/hover pause и cleanup.

**Source SSR:** `bun /tmp/rootik-audit-a23/ssr.tsx`, все 22 exports вызваны с корректными minimal props, compound parts в требуемых context owners. `typeof window/document === "undefined"`; dangling internal IDREF: 0. Initial-open Modal/Drawer/CommandPalette/FloatingWindow/Tour и Portal не выпустили portal DOM. Menu/MenuSub/MenubarMenu/ContextMenu/HoverCard SSR сохранили только trigger-side markup; содержимое Portal не объявляется SSR-проверкой MenuItem внутри portal. MenuItem/MenuLabel/MenuSeparator/MenuRadio parts дополнительно вызваны непосредственно в допустимых source контекстах. Это отдельная проверка от installed hydration.

**Browser:** собственный probe проверил FloatingWindow обычные clicks без drag и зафиксировал A3-01; 1280×900, default dark/rich 13px density="default" LTR, Chromium159/rev1255, без preferences, console/page errors: 0. Vite61003/browser закрыты в finally. Parent выполнил `check`, stories, **379/379 browser**, installed consumer и **56 typechecked TSX**. Остальные runtime claims ограничены assertion scope этих сценариев, с точными свежими итогами в [A0](component-quality-audit-baseline.md), а не только на прошлую приёмку.

Точные существующие сценарии для повторного прогона и ledger: regressions `initially open dialogs enter the native top layer in StrictMode`, `outside pointer dismisses a popup before its modal backdrop`, `nested native dialogs restore focus and dismiss in top-layer order`, `CommandPalette keeps ARIA relationships valid through navigation, filtering and empty results`, `toast stays available while its action has keyboard focus`; desktop-actions `deep submenu Escape restores each trigger and selection closes the whole branch`, `menu IDREFs target mounted menu roles and disappear after closure`; application-services FIFO/abort/stale prompt; desktop-environment HoverCard gap/pin/Escape and Tour observer cleanup. Keyboard/pointer drag tests FloatingWindow не доказывают non-drag alternative.

Четыре [recipes](../guides/composition-recipes.md#confirm-button) прочитаны: confirm-button отменяет pending AbortController при unmount; dialog сохраняет native form validity и committed app value; toaster использует локальный ToastProvider и duration0; menu-checkbox-item сохраняет menuitemcheckbox/native button/state и closeOnSelect=false. No confirmed findings в этих source-композициях. Все четыре exact guide functions дополнительно source SSR-rendered в общем 33/33 probe основного агента; см. [baseline](component-quality-audit-baseline.md). Installed representative flows и guide typecheck учитываются отдельно в [ledger](component-quality-audit-ledger.md); exact installed runtime и exact browser interactions не проверены.

## Не проверено

Реальный screen-reader/AT announcements, browser/text zoom200%, Firefox/WebKit/целевые WebView, полноценный визуальный проход/contrast каждой overlay поверхности и fullscreen/native desktop host. Существующие узкие/reduced сценарии подтверждают только asserted композиции. MenuLabel/MenuSeparator — source/SSR checked parts; самостоятельного browser interaction assertion им не присваивается. Нет общего утверждения WCAG conformance или «все дефекты исправлены».
