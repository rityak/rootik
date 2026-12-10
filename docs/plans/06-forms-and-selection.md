# Stage 6 — Forms & Selection

**Status:** Done
**Completed:** 2026-12-09
**Scope confirmed:** 2026-12-09 — формы и выбор  
**Branch:** `reload`  
**Target version:** `2.0.0`  
**Prerequisite:** этап 5 завершён, 31/31 браузерных регрессий и tarball consumer проходят

## Goal

Собрать полноценный экран настроек из Rootik: именованные поля и группы, понятные ошибки, выбор одного/нескольких значений, числовые настройки и поиск по справочнику. Сохранить нативную работу HTML-форм, клавиатуру, локальные темы и монолитную геометрию.

Основание — [сравнение main, исторических beta и reload](../reference/component-gap-analysis.md). Старые компоненты используются как перечень сценариев и граничных случаев. Новые реализации и сигнатуры строятся на текущем фундаменте; совместимость со старым API не является целью.

Пользователь подтвердил состав направления и начало реализации: `Field/Fieldset`, группы выбора, `NumberInput`, `Combobox`, `MultiSelect`. Этот документ фиксирует контракты и проверяемые задачи этапа.

## Non-Goals

- Feedback-семейство (`Spinner`, `Progress`, `Skeleton`, `DataState`), Drawer/меню/навигация и DataTable/Tree — отдельные последующие этапы.
- DatePicker/Calendar, DateRange, FileDrop, RangeSlider, TokenField со свободными токенами, OTP и ColorPicker.
- SchemaForm, form-state/validation engine, собственный fetch/cache/debounce API и глобальный сервис ошибок.
- Новая стилистика карточек выбора, декоративные SVG-оболочки, runtime-зависимости, смена токенов/шрифтов/сборки и старые subpath exports.
- Публикация, Release/тег, merge и перенос всей старой библиотеки.

`DEC-001`–`DEC-014` остаются обязательными. Постоянные решения не меняются; предложения этого плана не записываются задним числом как уже согласованный новый ADR.

## Design / Technical Approach

### 6.1. Field — явные связи label / description / error

Текущий `Field` уже рисует подпись, описание и ошибку. Требуется закончить связывание с control, сохранив существующие `htmlFor` и обычные `children`.

- Добавить необязательный render prop в `children`, передающий набор `FieldControlProps`: стабильный `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, `required`. Имя типа уточняется при реализации; семантика фиксируется этим планом.
- `htmlFor` задаёт ID при явном использовании; для нового render prop Field генерирует ID через `useId`. Подпись, видимое описание и ошибка получают собственные стабильные ID уже при SSR.
- Сохраняется текущая политика: ошибка заменяет описание. ARIA ссылается только на реально присутствующие узлы; когда ошибка исчезает, связь с описанием восстанавливается.
- Обычные children продолжают использовать явные ID/ARIA, как сейчас. Render prop даёт явный путь связывания без клонирования дочерних элементов и поиска control через DOM.
- Явные пользовательские имена/ID и дополнительные описания документируются вместе с правилом объединения IDREF. Field связывает label с одним labelable control, включая видимый input составного picker. Radio/checkbox-группы именуются через legend или aria-labelledby; label с htmlFor на нелабелируемый контейнер не создаётся. Несколько независимых полей объединяет Fieldset.
- Сохранить нативные props, ref, className/style существующих Input/Textarea/Select. Граничные исправления старых контролов допускаются только для завершения form/ARIA-контрактов этого этапа.

**Результат:** подпись фокусирует control; ошибки доступны вспомогательным технологиям; существующие примеры продолжают работать.

### 6.2. Fieldset — семантическая группа

- Нативные `fieldset/legend`, описание группы, `disabled`, ref и обычные HTML-атрибуты.
- Оформление секции через существующие поверхность, отступы и hairline; без дополнительного floating/card-слоя.
- Disabled-состояние группы распространяется на новые составные контролы, их popup и элементы очистки/удаления. Открытый picker становится недоступным и закрывается при отключении группы.
- Вложенные группы сохраняют нативное поведение. Реализация должна учитывать особое поведение первого legend, если в нём есть интерактивный контент.

**Результат:** секция настроек имеет доступное имя и отключается как единая группа.

### 6.3. Radio / RadioGroup и CheckboxGroup

- `Radio` — нативный `input type="radio"` с label/description и существующей геометрией строк. Круглый индикатор сохраняет узнаваемую семантику radio; контейнеры не превращаются в карточки.
- `RadioGroup` — выбор одного строкового значения, общее имя поля, controlled `value/onValueChange` и uncontrolled `defaultValue`. Disabled-option и disabled-group учитываются отдельно.
- `CheckboxGroup` — массив строковых значений поверх существующего Checkbox; единый `name`, описания вариантов, controlled/uncontrolled. Выбор всех показывается рецептом с существующим indeterminate Checkbox и меняет только доступные варианты.
- Согласовать направление вертикально/в строку с переносом. Для группы доступны label/description/error; описание отдельного варианта сохраняет свою ARIA-связь.
- Стрелки у radio, Tab/Space у checkbox и отправка значений опираются на нативные элементы. Не заменять radio кнопками с `aria-pressed`.
- Required-группа означает минимум один выбранный вариант, а не обязательное включение каждого checkbox. Проверить корректный focus invalid control и поведение полностью отключённой группы.
- `FormData` отправляет выбранные доступные значения; reset восстанавливает defaults в uncontrolled-режиме, controlled-значения остаются под управлением приложения.

**Результат:** выбор из короткого списка работает в обычной форме, с клавиатуры и без ручной синхронизации каждого элемента приложения.

### 6.4. NumberInput — числовой контракт поверх native input

- Основа — существующий Input с нативным `type="number"`; типизированные `value/defaultValue: number | null`, `onValueChange`, `min/max/step`, визуальная единица и опциональные stepper-кнопки.
- Настоящее пустое значение передаётся как `null`; нечисловой незавершённый ввод не превращается в `0`/`NaN`. Промежуточный текст не стирается на каждом символе. Внешняя смена controlled value обновляет отображение.
- `onValueChange` сообщает конечное число при числовом вводе/шаге и `null` при очистке; во время `badInput` новое числовое значение не отправляется. Неполный ввод при blur сохраняет нативную ошибку, а не подменяется последним числом незаметно для пользователя.
- Ограничения `min/max/step/required` участвуют в нативной validity. Ручной выход за диапазон виден как ошибка; скрытого clamp на каждой клавише нет. Для stepper использовать нативные операции шага и их ограничения.
- Сохранить выделение/копирование, клавиатуру и native input events. Колесо страницы само по себе не перехватывать для изменения значения.
- Произвольный locale-format, собственный парсер денежных сумм и hold-to-repeat на первом шаге не добавляются.

**Результат:** порт, timeout и лимит можно вводить/очищать/изменять шагом без потери нативной проверки формы.

### 6.5. Общий приватный фундамент выбора и Combobox

- `Combobox` выбирает одно значение из options; текст запроса и выбранное значение имеют отдельные состояния. Контракт: строковые стабильные ID, `value: T | null`, `defaultValue`, `onValueChange`, controlled/uncontrolled open и query, disabled/invalid/required, name/ref.
- `SelectionOption` несёт строковые value/label и необязательное описание/иконку. Label задаёт текст поиска и доступное имя; `renderOption` позволяет оформить статическое отображение строки.
- По умолчанию локальная фильтрация по тексту; внешний query/options поддерживают данные приложения. Loading/empty/error и подписи очистки передаются props. Компонент не начинает сетевые запросы.
- Не выбирать первый option автоматически при получении нового массива. Стабильное value сохраняется при фильтрации и обновлении options; для временно отсутствующего выбранного option предусматривается явное отображение значения.
- Приватно разделить только действительно общую работу Combobox/MultiSelect: ID options, highlight доступного варианта, listbox lifecycle и позиционирование. Отдельный публичный Listbox/selection engine пока не нужен.
- Переиспользовать `useFloating`, Portal/PortalScope, `useDismissableLayer`, mergeRefs. Текущий Popover имеет button-trigger и переводит фокус в panel; для Combobox фокус остаётся в input, поэтому механически оборачивать его в Popover нельзя.
- ArrowUp/Down перемещают active option, Enter выбирает; disabled пропускаются. Tab сохраняет обычный переход по форме. Клавиши редактирования текста и IME не перехватываются без необходимости. Escape закрывает только верхний picker, сохраняя значение; outside-click оставляет фокус у цели нажатия.
- `aria-controls` / `aria-activedescendant` указывают на существующие узлы; active option остаётся видимым при прокрутке. Пустое/ошибочное состояние и количество результатов объявляются без конкурирующих live regions.
- Popup наследует локальный Provider и остаётся доступным в native Modal. В узком viewport он flip/clamp-ится и прокручивается.

**Результат:** поиск по списку серверов/профилей без конфликта с native top-layer, клавиатурой и темой.

### 6.6. MultiSelect — несколько известных значений

- Общая модель options/query/popup с Combobox; `value/defaultValue` — массив уникальных строковых значений, `onValueChange` — следующий массив. Публичный компонент отдельный: его возвращаемый тип и семантика отличаются от одиночного выбора.
- Выбранные значения отображаются компактными метками в одной control surface, переносятся при 360px и крупном шрифте. Удаление имеет понятное доступное имя.
- Listbox использует multiple selection; выбор сохраняет picker открытым. Дубликаты исключаются; недоступные значения не переключаются пользовательским действием.
- Enter/Space в применимом контексте выбирают option; Space при редактировании query остаётся вводом текста. Для Backspace/Delete и движения между выбранными метками описать и протестировать явный путь с возвратом в input.
- Выбор немедленный. Draft Apply/Cancel filter panel и создание произвольных токенов остаются отдельными сценариями.
- Не терять выбранные ID из-за обновления options. Disabled/required, очистка и удаление согласованы с группой и состоянием формы.

**Результат:** выбор нескольких протоколов/тегов/групп маршрутизации с keyboard и native form contract.

### 6.7. Form / SSR / визуальные контракты для всего семейства

- Показать обычный `<form>` с Field/Fieldset и всеми новыми контролами. Сериализация Combobox отправляет выбранное value, MultiSelect — повторяющиеся name/value, а не поисковый query. Неактивные поля исключаются по native rules.
- Required и invalid picker валидируются через фокусируемый control; hidden inputs сами по себе не обеспечивают constraint validation. На invalid submission фокус приходит в реальное поле.
- Обработка reset очищает query/open/highlight и восстанавливает defaults в uncontrolled. Controlled state меняет приложение; визуальная часть не расходится с ним. Слушатели form/document/resize снимаются при unmount и смене form target.
- SSR и hydration сохраняют стабильные ID/имена/ARIA, включая несколько Provider и initially open picker. Portals появляются по существующему контракту готовности.
- CSS в `@layer rootik`; токены OKLCH, размеры от font scale, границы 1px. Popup использует текущую elevated surface; вложенный blur не добавляется. Новые mode rules ограничены существующим Provider scope.
- Проверить dark/light, rich/minimal, density default/compact, 13/16/20px, 360px/1280px; ключевые комбинации без полного декартова перебора. Reduced motion и reduced transparency проверяются независимо.
- Все служебные подписи доступны через props; текущая модель локализации не заменяется глобальным registry.

### 6.8. Истории, документация и Stage Checkup

- Один Forms & Selection Lab с настройками соединения: endpoint, числовые параметры, режим radio, несколько опций checkbox, профиль в Combobox и группы в MultiSelect. Никакого backend; реальные submit/reset/validation результаты видны в истории.
- Добавить сценарий внутри Modal, несколько Provider, disabled Fieldset, loading/empty/error options, длинные русские подписи и внешнюю смену значения. Интегрировать выбранные контролы в Full App Showcase без второй параллельной витрины.
- Обновить catalogue/руководства; добавить рецепт обычной формы и app-owned async options. TSX-примеры проверяет существующий consumer runner.
- Расширить browser fixture отдельными form/selection сценариями. Сохранить все 31 исходную регрессию. Consumer из tarball проверяет новые core exports, form values и SSR/hydration без Tabler.
- `bun run check`, `build:stories`, `check:browser`, `check:consumer`; review по API/CSS/docs-чеклистам, закрытие блокирующих замечаний, затем `bun run clean` и синхронизация docs.

## File Structure

```text
src/
  controls/
    form.tsx                       # Field: additive render-prop binding
    fieldset.tsx                   # native fieldset/legend
    radio.tsx                      # Radio + RadioGroup
    checkbox-group.tsx
    number-input.tsx
    combobox.tsx
    multi-select.tsx
    controls.css                   # общая шкала текущих контролов
    selection.css                  # popup/options/selected values, если объём оправдывает файл
  lib/                             # приватная общая логика listbox по фактическому повторению
  index.ts                         # новые стабильные компоненты и типы
  styles/styles.css                # подключение CSS при выделении файла
  stories/forms-selection-lab.stories.tsx
  stories/full-app-showcase.stories.tsx

docs/
  reference/component-gap-analysis.md
  guides/forms-and-selection.md
  scripts/verification/             # fixture + forms/selection browser specs
  scripts/consumer-smoke/           # installed exports, SSR и form values
  todo.md, memory.md
README.md, CHANGELOG.md
```

Существующий `Select` остаётся нативным. Названия файлов и приватных helpers можно уточнять по реализации; публичные поля и события должны оставаться согласованными внутри семейства.

## Verification Criteria

1. Старые Field/Input/Textarea/Select и 31 исходная регрессия проходят без изменения ожидаемых публичных контрактов.
2. Label/description/error имеют работающие связи до и после SSR → hydration; дополнительные aria-describedby и явные ID не теряются.
3. Native FormData содержит правильные значения всех групп/pickers, query не отправляется вместо value; disabled/required/reset проверены в uncontrolled и controlled режимах.
4. Radio/checkbox работают с клавиатуры; выбор/снятие выбора доступного варианта не изменяет недоступные варианты.
5. NumberInput различает пустое, незавершённое и числовое значение; не отдаёт NaN/Infinity и не ломает native validity/step.
6. Combobox/MultiSelect работают с IME, изменением query/options, disabled/empty/loading/error, внешней сменой value, очисткой и потерей/возвратом фокуса.
7. Вложение Modal → picker закрывается по одному слою на Escape/outside; переключение disabled Fieldset и unmount не оставляют popup/слушатели/таймеры.
8. 360px/20px, desktop/16px, minimal/light и independent reduced preferences сохраняют читаемость, перенос выбранных меток, доступность последнего option и правило одного blur.
9. Installed tarball экспортирует новые API без optional peers; TS, SSR/hydration, все примеры документации и tree-shaking проходят.
10. После checkup сборки/отчёты очищены; todo/memory/plan/changelog соответствуют факту. Только после этого ставится `Status: Done`.

## Порядок реализации

Field binding → Fieldset → Radio/CheckboxGroup → NumberInput → общий lifecycle выбора и Combobox → MultiSelect → интеграция, регрессии, consumer, документация → Stage Checkup.

Каждая группа задач включает свои примеры и проверки в момент реализации. Финальная интеграция дополняет их межкомпонентными сценариями.

## Приёмка — 2026-12-09

- Добавлены Fieldset, Radio/RadioGroup, CheckboxGroup, NumberInput, Combobox, MultiSelect и FieldControlProps. Существующие обычные children/htmlFor у Field сохранены. Публичные события выбора — onValueChange; value/query/open picker независимы, options/loading/error принадлежат приложению.
- Приватные `useControllableState`, `useFormReset`, `useNativeDisabled` и `Picker` обеспечивают ownership, сериализацию, нативную validity и lifecycle. Reset синхронизируется после browser default action с отменой таймера при смене владельца/unmount; standalone Radio и существующий Checkbox сохраняют согласованное состояние. Первый legend отключённого Fieldset сохраняет native exception.
- `bun run check` и `bun run build:stories` пройдены. Браузерные проверки — **51/51**: 31 исходная + 20 form/selection, включая external form owner, cancelled reset, controlled open/query/value, IME, disabled/required, удаление меток/Escape, Modal, narrow 20px и независимые reduced preferences.
- `bun run check:consumer` подтверждает новые exports, SSR → hydration с initially open Combobox и вложенным Provider, native FormData, optional icons/fonts и **9 TSX-примеров**. Text-only JS остаётся **991 B raw / 484 B gzip**; полный baseline обновлён в consumer README.
- Live Ladle проверен на Forms & Selection Lab (desktop/narrow, rich и light/minimal, modal picker) и настройках Full App Showcase; четыре кадра просмотрены, browser/page errors отсутствуют. Дополнительно просмотрены narrow-кадры browser fixture.
- API/CSS/docs review выполнен по проектным чеклистам: native props/ref и стабильные экспорты, mode isolation, один blur, контрастные поверхности и отсутствие runtime-зависимостей сохранены. Контракты форм закреплены в DEC-015, правило reset/IDREF — в rules. Отдельная проверка Safari/Firefox/реальных WebView не добавлялась; границы browser guide сохраняются.
- Ladle остановлен, одноразовый визуальный скрипт удалён. `bun run clean` выполнен: сборки, скриншоты и отчёты удалены, temp/tarball consumer отсутствуют; существующие рабочие изменения сохранены. Этап закрыт.
