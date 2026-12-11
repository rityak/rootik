# Stage 22 / A2 — Controls и editors

**Дата:** 2026-12-11. **Scope:** 40 core exports из `src/controls/` и `src/editors/`, включая NavItem/NavGroup; 8 recipes. Проверено текущее dirty/untracked дерево `reload`, HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`; сравнение с иной ревизией не выполнялось. Профиль component-auditor применён как инструкция поддерживаемого subagent, вместе с architecture/a11y/stress/visual skills. Библиотека и fixtures не изменялись.

## Confirmed findings

<a id="a2-01"></a>

### A2-01 — Medium: три контрола не синхронизируют состояние после native reset

**Source:** [Switch:43](../../src/controls/switch.tsx#L43), [Slider:38](../../src/controls/slider.tsx#L38), [SlashFilter:63](../../src/controls/slash-filter.tsx#L63). Shared omission: локальное состояние/визуальная проекция не подключены к существующему [useFormReset](../../src/controls/form-control.ts#L6). Это один finding с тремя affected consumers, а не три одинаковых follow-up.

**State/repro:** внутри обычного `<form>` разместить `<Switch name="switch" label="Audit switch" defaultChecked />`, `<Slider name="slider" aria-label="Audit slider" defaultValue={20} />`, `<SlashFilter name="filter" aria-label="Audit filter" defaultValue="seed" />` и `<button type="reset">Reset</button>`. Отключить Switch, сфокусировать Slider и нажать End, ввести `changed` в фильтр; нажать Reset и дождаться default action.

**Expected:** uncontrolled defaults восстановлены без user callbacks; native value и декоративное представление согласованы (native reset rule, DEC-013 и form/reset workflow).

**Observed, Chromium 1255:** Switch остаётся `aria-checked=false`, `switch` отсутствует в FormData; SlashFilter остаётся `changed`; Slider возвращает native value `20`, но `--rk-slider-pct=100%`. До изменения были `true`/`seed`/`20%`. И Switch, и SlashFilter сохраняют изменённые React states; Slider меняет нативный DOM без обновления internal fill state. Сценарий не покрывается существующим forms reset test, который проверяет другой набор контролов.

**Follow-up:** подключить фактический form owner и post-default-action reset к этим контролам; сохранить controlled ownership, preventDefault и cleanup; добавить один regression для каждого различного результата (value, submission, fill).

<a id="a2-02"></a>

### A2-02 — Medium: внешний `form` не передаётся сериализуемому полю Switch

**Source:** [Switch:84–87](../../src/controls/switch.tsx#L84). `SwitchProps` наследует native button `form`; `...rest` передаёт его кнопке, а вложенный hidden input создаётся без `form`.

**Repro:** `<form id="settings" /><Switch form="settings" name="enabled" label="Enabled" defaultChecked />`. В браузере вызвать `new FormData(document.getElementById("settings"))`.

**Expected:** именованный включённый Switch отправляет своё `value` в явно назначенную форму (публичный Switch name/value contract и правила native form ownership).

**Observed:** button.form указывает на `settings`, hidden input.form равен `null`; FormData не содержит `enabled`. Нативный form owner кнопки не наследуется дочерним input. Chromium probe проверил именно фактический input.form и FormData.

**Follow-up:** передавать текущий `form` на successful control и использовать тот же owner при reset; проверить external form и смену владельца. Отдельно от A2-01: это ошибка связи serialization, а не только reset.

<a id="a2-03"></a>

### A2-03 — Medium: вспомогательная очистка изменяет readOnly значения

**Source:** [Input:142–168](../../src/controls/form.tsx#L142), [NumberInput:84–86](../../src/controls/number-input.tsx#L84), [SlashFilter:94–145](../../src/controls/slash-filter.tsx#L94). `Input` учитывает disabled, но не readOnly при показе/активации clear; NumberInput использует этот путь и вызывает `state.set(null)`. SlashFilter передаёт readOnly нативному input, но его Escape/clear вызывают `setVal("")` без guard.

**Repro:** `Input value="locked" readOnly clearable onClear={() => setText("")}`; `NumberInput value={42} readOnly clearable onValueChange={setNumber}`; `SlashFilter defaultValue="locked-filter" readOnly`. Нажать Clear у первых двух; у третьего нажать Escape.

**Expected:** авторские пути изменения соблюдают публичное readOnly состояние, аналогично guards NumberInput steppers и ColorPicker/DatePicker (native-control forwarding rule).

**Observed:** все три значения становятся пустыми; NumberInput сообщает null владельцу. Это пользовательские действия, обошедшие readOnly native input, а не внешняя программная замена value. Controlled owner мог бы отклонить callback, но не должен быть обязан исправлять отсутствующий guard компонента.

**Follow-up:** единообразно выключить author clear/edit shortcuts при readOnly и проверить прямые Input и NumberInput/SlashFilter consumers. Внешние изменения controlled value по-прежнему принадлежат приложению.

## Coverage и evidence

Прочитаны все 40 public implementations/props, private controllable/reset/native-disabled/idRefs/picker/color/date/schema helpers, соответствующие control/editor CSS, Ladle labs, guides и ближайшие source/installed fixtures. Проверены: accepted vs query/draft, reset/form owner/fieldset first legend, native validity, IME/paste, async generation cleanup, native textarea Tab default/opt-in/Ctrl+M и accepted selection, schema canonical projection/native strings/omissions. Истории и существующие тесты не заменяют проверки новых findings.

**Собственный browser probe:** Chromium 159.0.8154.6 / Playwright revision 1255; Vite 127.0.0.1:61003; React StrictMode; 1280×900, Rootik default dark/rich, 13px, density="default", LTR, без эмулированных preferences. Фактически выполнены три reset перехода, внешний Switch form owner, две clear операции и readonly Escape. Подтверждены наблюдения выше; console/page errors: 0. Server/browser закрыты finally. Одноразовый harness находился в OS temp, shipped tree не затронут.

**Собственный source SSR probe:** `bun /tmp/rootik-audit-a23/ssr.tsx`, 40/40 exports вызваны через `renderToString` с корректными минимальными props без window/document. Для каждого HTML проверены внутренние IDREF на смонтированные IDs. Календарь получил explicit `2026-12-11`; picker defaultOpen не создаёт portal HTML. Это SSR evidence; hydration для каждого элемента отдельно этим probe не доказана.

**Связь с baseline:** Parent выполнил `check`, stories, **379/379 browser** и installed consumer с **56 typechecked TSX** (Node24.24/Bun1.4.5/Chromium1255). Точные fresh результаты и команды фиксируются в [A0/итоговом отчёте](component-quality-audit-baseline.md); прежние 379/56 здесь не объявляются новым запуском. [Ledger](component-quality-audit-ledger.md) содержит отдельную строку каждого export и recipe.

Релевантные проверяемые сценарии: forms `Field binds the label and current message while preserving extra descriptions`, `native groups, number and pickers serialize selected values rather than queries`, `IME Enter does not select or submit, and initially open picker resolves ARIA`; workbench PasswordInput/CopyButton; stage8 Calendar/date/range/file/editable/token; color-controls accepted drafts/reset/readonly; media PIN composition; editors native Tab/selection/reset/schema validity и desktop-environment PowerButton. Wrapper-only render не равен самостоятельному interaction pass.

Recipes source-reviewed: [native-select](../guides/composition-recipes.md#native-select), [search-input](../guides/composition-recipes.md#search-input), [form](../guides/composition-recipes.md#form), [settings-group](../guides/composition-recipes.md#settings-group), [settings-row](../guides/composition-recipes.md#settings-row), [choice-cards](../guides/composition-recipes.md#choice-cards), [checkbox-cards](../guides/composition-recipes.md#checkbox-cards), [chip-group](../guides/composition-recipes.md#chip-group). Все восемь exact guide functions дополнительно source SSR-rendered в общем 33/33 probe основного агента; см. [baseline](component-quality-audit-baseline.md). Exact browser interactions и exact installed runtime не выполнялись; installed snippets прошли typecheck. Representative installed composition не подменяет эту границу. No confirmed findings в этих восьми проверенных source-композициях; у них нет использования дефектных Switch/Slider/SlashFilter reset paths или readOnly clear.

## Не проверено

Реальный AT (NVDA/VoiceOver/Orca), Firefox/WebKit/целевые WebView, browser zoom/text-only resize 200%, полный per-row rendered contrast, native OS color chooser UI. Parent narrow/preference tests относятся только к реально смонтированным и asserted композициям; 360px/20px не означает browser zoom. Для InputAddon, InputGroup, ButtonGroup, IconButton, NavGroup/NavItem, WindowControls и SegmentedControl собственной целевой keyboard/pointer проверки в этой волне нет; source/SSR остаются отдельным evidence. Гипотезы не выдаются за confirmed defects; findings выше воспроизведены.
