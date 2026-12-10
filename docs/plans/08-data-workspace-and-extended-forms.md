# Stage 8 — Data Workspace & Extended Forms

**Status:** Done  
**Phase:** Stage Checkup complete  
**Planned:** 2026-12-09  
**Completed:** 2026-12-09  
**Branch:** `reload`  
**Target version:** `2.0.0`  
**Prerequisite:** этап 7 и доработка AreaChart завершены; baseline — 78/78 browser, tarball SSR/hydration и 12 TSX-примеров

Пользователь возобновил реализацию после [общей ревизии компонентов](../component-audit.md). Завершён полный объём из 16 компонентов.

## Goal

Добавить инструменты для цельной рабочей области: выбрать ресурсы в дереве, отфильтровать/отсортировать таблицу, выполнить действие над строками, импортировать файл, настроить дату/диапазон и изучить JSON/журнал.

Пользователь подтвердил два направления: «данные и инспекторы + расширения формы: файлы, дата, диапазоны». Пользователь разрешил реализацию сохранённого плана. Контракты реализованного API описаны в руководствах [данных](../guides/data-workspace.md) и [расширенных форм](../guides/extended-forms.md).

Основание — [обновлённый разбор пробелов](../reference/component-gap-analysis-stage-08.md): 103 текущих компонентных имени, 101 несовпавшее историческое имя, из которых многие уже покрыты композицией. Новые реализации используют DEC-001–DEC-016, текущие токены/поверхности/формы, а не исходники main/beta.

## Scope

**16 новых публичных компонентов**, без подсчёта типов, private helpers, aliases и stories:

| Блок | Компоненты |
| --- | --- |
| Табличные данные, 3 | DataTable, ColumnsMenu, SelectionBar |
| Иерархия и фильтры, 3 | Tree, TokenField, SelectPanel |
| Инспекторы и редактирование, 5 | Editable, JsonView, LogView, StickToBottom, RelativeTime |
| Расширенные формы, 5 | FileDrop, Calendar, DatePicker, DateRange, RangeSlider |

Calendar и DatePicker — новые возможности относительно исторического main. Остальные 14 переосмысляют подтверждённые сценарии. Общий объём шире этапа 7 по сложности: этап принимается по блокам, окончательный Status: Done ставится после всех 16 компонентов и общей приёмки.

## Non-Goals

- Virtualization engine, spreadsheet/grid navigation, объединённые ячейки, закрепление/перестановка/resize колонок, tree grid и drag/drop дерева.
- TreeSelect, ContextMenu/MenuSub/Menubar, ColorPicker, media/OTP/QR, новые семейства графиков.
- CodeEditor/SchemaForm, filter DSL, fetch/cache/query client, глобальный selection/form store.
- Upload manager, сетевые запросы внутри FileDrop, directory picker, чтение/парсинг файлов библиотекой.
- Timezone conversion engine, расписания и recurrence, non-Gregorian/BCE-календарь, drag-выделение периода на двух месяцах. Time/datetime-local показываются рецептом существующего Input.
- Новые runtime-зависимости, смена стека/токенов/шрифтов, legacy subpath aliases, публикация/merge/Release.

## Design / Technical Approach

### 8.1. DataTable, ColumnsMenu, SelectionBar

- `DataTable<T>` — generic API с явными columns и стабильным row ID. Типизированные accessor/cell/sortValue без any. При повторе row/column ID коллекция показывает доступную диагностическую ошибку до создания дублирующихся keys/ARIA; текст локализуем.
- Разметка остаётся native table на текущих Table-примитивах. Native refs/атрибуты относятся к table; toolbar/pagination/статусы находятся вне недопустимых table children. Ни role=grid, ни file-manager selection не вводятся.
- Одноколоночная сортировка asc/desc/none. В client-режиме сортировка стабильна, null/undefined/nonfinite имеют явный порядок; строки сравниваются с заданной locale. В manual-режиме приложение получает намерение и передаёт готовые rows. Controlled sort и manual sorting — разные настройки.
- Filtering выполняется приложением до передачи rows. Client pagination использует текущую Pagination и page от 1; manual pagination получает независимый totalRowCount, а не считает его по загруженной странице. Смена данных не создаёт циклов callback; поведение invalid page и controlled ownership описывается явно.
- Выбор строк — checkbox с controlled/default ID-массивом и per-row доступностью. Header выбирает только доступные строки текущей страницы; indeterminate отражает частичный выбор. ID других страниц не теряются при пагинации/фильтрации. Удаление недоступных ID из общего selection — явное решение владельца данных.
- Строка не становится неявной кнопкой. Открытие ресурса — ссылка/кнопка ячейки, групповые действия — SelectionBar. Вложенные input/link/menu не должны запускать дополнительный row action.
- ColumnsMenu получает независимое описание колонок и hidden IDs, использует MenuItem selected. Обязательные колонки нельзя скрыть; последняя видимая data-колонка остаётся доступной. Персистентность — в приложении.
- SelectionBar не перехватывает фокус при появлении. После очистки/удаления выбранного интеграция возвращает фокус к живому checkbox/действию таблицы через явную опору; unmount панели не оставляет пользователя без позиции.

### 8.2. Tree и общая модель коллекции

- Tree принимает items со стабильными глобально уникальными ID, текстом label и вложенными children. Набор данных/порядок/загрузка принадлежат приложению; lazy loading, checkbox cascade и multiple selection оставлены за границами первой версии.
- Native tree roles: tree/treeitem/group, level/posinset/setsize/expanded/selected только по реально видимым узлам. Один roving tab stop, ArrowUp/Down, ArrowLeft/Right, Home/End и typeahead с очисткой timer/IME guard.
- Focus и selection независимы: стрелки перемещают фокус, Enter/Space выбирают. Disabled subtree не активируется. При collapse активного потомка фокус возвращается к родителю; при удалении — к ближайшему живому узлу. Изменение данных не крадёт фокус из другого поля.
- Labels/rendered decoration остаются статическими. Переименование/меню действий показываются вне treeitem в detail/toolbar; это сохраняет понятную клавиатуру дерева.
- Приватные flatten/focus helpers можно разделить с JsonView; публичный Tree не обрастает JSON-спецификой. Calendar grid имеет собственную календарную навигацию.

### 8.3. TokenField, SelectPanel, Editable

- TokenField хранит свободные строковые токены, а не known option IDs. Trim, case-sensitive unique values по умолчанию, явный commit, настраиваемые разделители и валидация; отклонённый токен остаётся в input с доступным сообщением. Поиск suggestions и filter-language parser в первую версию не входят.
- Клавиатура удаления согласована с MultiSelect; Enter во время IME не создаёт токен и не отправляет форму. FormData содержит несколько значений name, required проверяется на focusable input по committed tokens. Controlled/default values, native reset/form owner/disabled Fieldset и first-legend exception используют текущие helpers.
- SelectPanel — inline-редактор фильтра по известным options: query, counts, draft выбора, Apply/Cancel. Применённый value и draft разделены; Cancel/закрытие без Apply не меняют фильтр. Выбор нескольких элементов не вызывает промежуточный запрос.
- SelectPanel компонуется с Popover/Drawer, не владеет транспортом/route/form serialization. Если фильтр отправляется формой, приложение сериализует применённый value. Внешнее изменение applied value начинает согласованную новую draft-сессию; приход options сам по себе не применяет draft.
- Editable: нативный display trigger → Input; Enter/Save подтверждают, Escape/Cancel отменяют. Blur по умолчанию отменяет draft; commit выполняется явным действием. Cancel не должен сначала коммитить из-за blur. Controlled/default value и draft независимы.
- Ошибка валидации/отклонённое async сохранение сохраняют draft и фокус редактирования. onCommit может синхронно/асинхронно принять результат, вернуть false или ошибку; до принятия committed value не меняется. Controlled value остаётся у владельца, callback успешного изменения вызывается один раз. Stale promise после отмены, смены value или unmount не изменяет новый UI. Редактор ячейки остаётся отдельным renderer, а не режимом всей таблицы.

### 8.4. FileDrop

- Настоящий input type=file — источник FileList и native FormData. Ref указывает на input; name/form/accept/multiple/required/disabled и keyboard chooser остаются рабочими. Публичный controlled File[] не имитирует возможность программно задать file input.
- Дополнительно dragenter/leave/drop, hint/ошибка и ограничения maxSize/maxFiles/accept. В первой версии batch принимается атомарно: если есть отклонённые файлы, прежний выбор сохраняется, причины доступны приложению и пользователю.
- Drag/drop синхронизируется с реальным input.files. Если браузер не поддерживает нужное присваивание, UI сообщает результат и сохраняет обычный chooser; показанный выбор и FormData не расходятся.
- Native reset очищает Files и сообщения после default action; учитываются preventDefault и form owner. Disabled Fieldset блокирует drop/chooser. После unmount нет отложенных callback.
- FileDrop передаёт файлы приложению. Demo читает JSON и показывает ошибки/импорт самостоятельно; upload/отмена запроса не внедряются в компонент.

### 8.5. Calendar, DatePicker, DateRange

- Общий private date-only тип/проверка ISO YYYY-MM-DD, Gregorian years 0001–9999. Невозможные даты отклоняются, а не нормализуются в следующий месяц. Сравнение/арифметика не превращают день в локальный instant и не зависят от DST.
- `referenceDate`/исходный месяц задаётся явно для пустого календаря; «сегодня» и SSR reference не читаются неявно из Date.now. Locale и начало недели явные; подписи месяца/дня формируются через Intl с согласованным Gregorian/UTC представлением.
- Calendar — самостоятельная inline-сетка выбора одного дня: controlled/default ISO date, отображаемый месяц, min/max/disabledDate. Один roving tab stop; стрелки по дням/неделям, Home/End по неделе, PageUp/Down по месяцам и модификатор для года. Выбор/навигация/фокус — разные действия.
- Проверяются февраль/29 февраля, границы года, месяцы без доступных дней и невозможность уйти в бесконечный поиск enabled date. При недоступной сетке остаются доступными navigation/status controls.
- DatePicker компонует focusable Input, явную кнопку календаря и Popover с Calendar. Ручной ввод ISO и committed date разделены; invalid draft имеет native custom validity/Field message, корректное значение формы — ISO date. Clear, required, min/max и disabledDate согласованы между вводом и сеткой.
- Popup именован, фокус переходит в сетку и возвращается к живому control. Escape закрывает только picker, затем внешний Drawer/Modal; outside/cancel не выбирают случайную дату. Local Provider, inert и mounted IDREF сохраняются.
- DateRange — два DatePicker с отдельными именами start/end и явными presets. Value допускает редактируемое неполное состояние; в первой версии допустимы полная пара либо обе пустые границы (если не required). Частичная пара остаётся редактируемой, но не проходит validation; open-ended interval не входит в объём. При start > end показывается ошибка на реальном поле, границы не переставляются молча. Владелец получает partial/complete значения по задокументированному контракту.
- Presets принимают готовые ISO days от приложения, без скрытых часов. Demo задаёт timezone преобразования диапазона дней в фильтр timestamp явно (UTC); библиотека хранит дни и не подменяет их local datetime.

### 8.6. RangeSlider

- Ordered pair конечных чисел на общей горизонтальной шкале. Два native input type=range с отдельными именами и доступными lower/upper labels; native FormData, ref/формовые атрибуты и disabled/reset работают для обоих.
- Оба thumb используют общую min/max/step базу; при пересечении значение ограничивается соседней границей без перестановки thumb/фокуса. ARIA отражает допустимые границы каждого thumb.
- Keyboard, Home/End, дробный step, совпадающие значения и близкие thumb проверяются отдельно. Invalid/нечисловые/перевёрнутые входные границы нормализуются детерминированно. Vertical/drag-to-move whole interval не входят в объём.

### 8.7. JsonView, LogView, StickToBottom, RelativeTime

- JsonView — readonly inspector JSON-совместимых значений: stable paths, раскрытие объектов/массивов, типы scalar, поиск через Highlight, copy value/subtree/path. Пути используют JSON Pointer с экранированием ~ и /; копирование не зависит от того, раскрыт ли узел.
- Рендер ленивый по раскрытию, с depth/node limits. Cycles, неподдерживаемые значения, accessors/toJSON и превышение лимита обрабатываются явно, без исполнения пользовательских getters или HTML. При невозможном копировании — ошибка вместо усечённого «валидного JSON».
- CopyButton/clipboard lifecycle переиспользуется. Если нужна ленивая сериализация по клику, допустим private helper или additive value factory с регрессией существующего string API; это не новый компонент/экспорт-хук.
- LogView получает записи со стабильными IDs, message/level/time/source и app-owned query/filter. Literal Highlight, перенос длинных сообщений, явные ошибки/empty/busy, ограниченный буфер; regex engine/сеть/полная виртуализация не вводятся.
- StickToBottom предоставляет scroll viewport и follow state: append следует хвосту, ручная прокрутка приостанавливает follow, явная кнопка возвращает к новым записям. При pause новые записи не отбирают viewport; trim сверху сохраняет живую строку-якорь либо явно сообщает, что история удалена.
- Изменение размеров/загрузка шрифтов учитываются; observers/scroll listeners очищаются. Smooth scrolling не обязателен и выключен при reduced motion. Поток не объявляет screen reader каждую строку по умолчанию; доступен краткий статус новых записей.
- RelativeTime использует time/dateTime и явный reference now/locale для SSR. Автообновление opt-in; множество строк использует общий private scheduler, с паузой скрытой страницы и очисткой последнего subscriber. Точное время доступно в подписи/tooltip. Invalid date даёт явный fallback.

### 8.8. Общие контракты и визуальный стиль

React 19 refs/native attributes/className/style, strict TypeScript и zero runtime deps. Режимы CSS ограничены текущим @scope, компоненты наследуют темы/шрифт/плотность. Монолитные панели с hairline, текущие opaque/elevated surfaces и один разрешённый blur. Никаких новых карточных/SVG surface engines.

Часы, данные, файлы и applied filters принадлежат приложению. Общий рецепт показывает: Tree → фильтры TokenField/SelectPanel/DateRange → DataTable/Pagination → SelectionBar/Editable → Drawer с JsonView/LogView; FileDrop импортирует демонстрационные записи, RangeSlider ограничивает числовой фильтр.

Неполные данные, отсутствие выбора, ошибка даты/файла и остановка follow показываются явными переключателями и сообщениями. Урок AreaChart: edge case не должен выглядеть как случайно сломанная отрисовка без объяснения.

## File Structure

```text
src/data/{data-table,columns-menu,selection-bar,tree,select-panel}.tsx
src/data/{table-model,collection-model}.ts              # private
src/data/data-workspace.css
src/controls/{token-field,editable,file-drop,calendar,date-picker,date-range,range-slider}.tsx
src/controls/extended-forms.css
src/content/{json-view,log-view,relative-time}.tsx
src/content/inspectors.css
src/primitives/stick-to-bottom.tsx
src/lib/{calendar-date,relative-clock}.ts # private
src/data/{table-model,collection-model}.ts # private
src/stories/data-workspace*.tsx
src/stories/extended-forms*.tsx
src/index.ts, src/styles/styles.css

docs/guides/{data-workspace,extended-forms}.md
docs/scripts/verification/                               # fixtures/specs
docs/scripts/consumer-smoke/                            # installed API/SSR/forms
docs/{todo,memory,decisions,rules}.md
README.md, CHANGELOG.md
```

Файлы могут уточняться по реально разделяемой логике; новые private helpers не расширяют публичную поверхность. ADR о data/date contracts оформляется после проверки предлагаемого API; действующие решения не переписываются на этапе планирования.

## Tasks / Order

1. **API baseline:** зафиксировать native targets/ref, generic column contract, state ownership и date-only/value/draft types; описать compatibility расширений CopyButton, если нужны.
2. **Данные/фильтры:** DataTable → ColumnsMenu/SelectionBar → Tree → TokenField/SelectPanel. Client/manual сортировка/пагинация, выбор страниц и фокус должны пройти проверки до интеграции.
3. **Расширенные формы:** date helpers → Calendar → DatePicker → DateRange; отдельно RangeSlider и FileDrop. Сначала native form/validation/reset, затем popup/drag composition.
4. **Инспекторы:** Editable, RelativeTime и scroll helpers → StickToBottom → JsonView/LogView. Лимиты/async/clock/follow входят в компонент, а не откладываются на общий чекап.
5. **Интеграция:** Data Workspace Lab, Extended Forms Lab, выбранные обновления Showcase; все 16 API присутствуют в meaningful flows.
6. **Приёмка:** browser + installed tarball/SSR, руководства/примеры/каталог и полный Stage Checkup.

Эти блоки — порядок внутри одного этапа, а не основание объявить этап завершённым после первого блока.

## Verification Criteria

1. Все 16 exports и native ref types проверены в установленном tarball. Нет новых runtime deps, утечки private API или потери tree-shaking.
2. Все существующие **78** browser-сценариев и **12** примеров остаются зелёными; новые руководства добавляют typechecked TSX-примеры, общий счёт обновляется по факту.
3. DataTable: stable generic sort/nulls/ties; controlled/client/manual состояния; независимый totalRows; page shrink; выбор только доступной текущей страницы; сохранение ID других страниц; columns visibility и return focus после bulk action. Клавиатура вложенного поля/ссылки не активирует строку.
4. Tree: roving/typeahead/IME, selection отдельно от focus, collapse/remove/reorder/disabled subtree, пустой набор и отсутствие dangling ARIA.
5. TokenField: ввод/валидация/duplicates/IME/removal, FormData/required, controlled/default/reset/cancelled reset/external form/Fieldset. SelectPanel: draft/Apply/Cancel, controlled owner, смена applied/options и local overlays.
6. FileDrop: chooser/drop/atomic rejection, type/size/count, native Files/FormData, required/reset/disabled/form owner, dragleave flicker и unmount. Ограничения браузера отражаются в UI; отображение и payload совпадают.
7. Calendar/date inputs: строгие ISO days, високосность 2000/1900, DST/timezone-neutral math, week start, month/year navigation, min/max/disabled/all-disabled, invalid manual draft, popup focus/Escape и 360px/20px. DateRange: partial/required/reversed/preset/clear/reset и два native имени формы.
8. RangeSlider: два focusable thumb, names/FormData, fractional step/global step base, overlap/crossing/Home/End, controlled/reset/Fieldset и доступные labels.
9. Inspectors: safe literal content, deep/cyclic/large data limits, копирование и SSR SVG/text; Editable commit/cancel/error/stale/unmount; LogView append/pause/resume/trim/anchor и RelativeTime clock cleanup. Нет timer на каждую строку и flooding aria-live.
10. Матрица dark/light, rich/minimal, 360px/20px и desktop/13–16px; nested Provider, Drawer/Modal, inert, reduced motion/transparency; console/page errors отсутствуют. Отдельно проверить browser-dependent file/date поведение, честно зафиксировать проверенные движки.
11. `check`, `build:stories`, browser suite, `check:consumer`, live Ladle, API/CSS/docs review завершены; план/todo/memory/каталог/baseline синхронизированы; затем clean и Status: Done.

## Result / Stage Checkup

- Все 16 публичных компонентов реализованы в текущих токенах и native контрактах без новых runtime deps. Data Workspace Lab связывает Tree/фильтры/таблицу/выбор/импорт/Editable/JSON/логи; Extended Forms Lab показывает native FormData/reset/disabled, ISO day и ranges. В Showcase добавлены date/file настройки Drawer.
- `bun run check` и `build:stories` проходят. Browser: **108/108** (78 прежних + 30 новых). Installed tarball проверен на strict types, все exports, Node SSR, browser hydration, формы, optional icons/fonts и tree-shaking; **16 TSX-примеров** (12 прежних + 4 новых).
- Live Ladle проверен на desktop/13px и 360px/20px, dark/rich и light/minimal; отдельный Calendar popup и Showcase Drawer. Исправлены возврат фокуса SelectionBar, async Editable focus и ширина popup. Новые стили не добавляют blur/анимации и используют текущие tokens. Runtime/React console errors отсутствуют в финальной приёмке.
- Проверенный browser engine — Chromium; Firefox/WebKit и нативные picker различия этих движков остаются ограничением стенда. Системный Node требует ремонта среды; локальная приёмка выполнена через временный официальный Node 24.23.0, подробности в memory.
- API/CSS/docs review завершён; DEC-017/rules и guides/catalogue/changelog/baseline синхронизированы. Ревизия: **119 core + 29 optional**, 76 точных релизных совпадений, 87 оставшихся имён. Todo закрыт, memory очищена, clean выполнен; созданный Ladle остановлен. Merge/Release/публикация не выполнялись.

Первоначальная planning-проверка охватывала 103 core / 101 несовпавшее релизное имя; эти исходные цифры сохранены в reference snapshot. При реализации закрыты 14 релизных сценариев и добавлены 2 новых Calendar/DatePicker.
