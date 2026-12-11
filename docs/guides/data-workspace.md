# Данные и инспекторы

Этап 8 добавляет рабочие данные поверх существующих Table, Menu, Popover, Field и поверхностей. Все компоненты импортируются из `rootik`; стили — из `rootik/styles.css`. Провайдер и базовое подключение описаны в [getting started](getting-started.md), полный экран — [Data Workspace Lab](../../src/stories/data-workspace.stories.tsx).

## Таблица, дерево и фильтры

```tsx
import { useRef, useState } from "react";
import {
  Button, ColumnsMenu, DataTable, SelectionBar, SelectPanel, Stack, Tree,
  type DataColumn,
} from "rootik";

type Resource = { id: string; name: string; region: string; cpu: number | null };
const initial: readonly Resource[] = [
  { id: "a", name: "Gateway", region: "east", cpu: 8 },
  { id: "b", name: "Proxy", region: "west", cpu: null },
];
const columns: readonly DataColumn<Resource>[] = [
  { id: "name", header: "Ресурс", accessor: (row) => row.name, sortable: true, hideable: false },
  { id: "cpu", header: "CPU", accessor: (row) => row.cpu, sortable: true, numeric: true },
];
export function ResourceWorkspace() {
  const [rows, setRows] = useState(initial);
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [hidden, setHidden] = useState<readonly string[]>([]);
  const [regions, setRegions] = useState<readonly string[]>([]);
  const [region, setRegion] = useState<string | null>(null);
  const table = useRef<HTMLTableElement>(null);
  const visible = rows.filter((row) =>
    (!region || row.region === region) && (!regions.length || regions.includes(row.region)));
  return (
    <Stack>
      <Tree label="Области" items={[
        { id: "east", label: "Восток" }, { id: "west", label: "Запад" },
      ]} selectedId={region} onSelectionChange={setRegion} />
      <Button onClick={() => setRegion(null)}>Все области</Button>
      <SelectPanel label="Фильтр" searchLabel="Найти область"
        applyLabel="Применить" cancelLabel="Отмена"
        options={[{ value: "east", label: "Восток" }, { value: "west", label: "Запад" }]}
        value={regions} onValueChange={setRegions} />
      <ColumnsMenu label="Колонки" columns={columns.map((column) => ({
        id: column.id, label: column.id === "name" ? "Ресурс" : "CPU", hideable: column.hideable,
      }))} hidden={hidden} onHiddenChange={setHidden} />
      <DataTable ref={table} rows={visible} columns={columns} rowKey={(row) => row.id}
        locale="ru" selection selectedIds={selected} onSelectedIdsChange={setSelected}
        hiddenColumnIds={hidden} paginationMode="client" pageSize={10}
        selectPageLabel="Выбрать страницу" getRowSelectLabel={(row) => `Выбрать ${row.name}`} />
      <SelectionBar count={selected.length} returnFocusRef={table}
        clearLabel="Очистить" onClear={() => setSelected([])}>
        <Button onClick={() => {
          setRows(rows.filter((row) => !selected.includes(row.id)));
          setSelected([]);
        }}>Удалить выбранное</Button>
      </SelectionBar>
    </Stack>
  );
}
```

`DataColumn<T>` задаёт `id`, `header`, строковый `label` для внешних меню, `accessor` для данных/сортировки и необязательный `cell(row, index)` для JSX. Числа сортируются численно, строки — `Intl.Collator(locale)`; порядок равных значений стабилен. `null`, `undefined` и нечисловые числа остаются в конце обоих направлений. Повторяющиеся ID строк/колонок или пустой columns дают локализуемую диагностику вместо конфликтующих keys.

`sortingMode="client"` сортирует переданные rows; `manual` оставляет их порядок приложению. `sort`/`defaultSort` и `onSortChange` задают владение состоянием независимо от режима. Цикл заголовка — asc → desc → none. Фильтрация всегда выполняется до передачи rows.

`paginationMode` — `none` по умолчанию, `client` режет локальный массив, `manual` получает готовую страницу и отдельный `totalRowCount`. `page` начинается с 1; отображаемая страница ограничивается текущим числом страниц без callback во время render. В controlled режиме приложение принимает запрос через `onPageChange` и при необходимости само корректирует сохранённую страницу после фильтрации. Controlled sort/page сами по себе не включают server mode.

Выбор хранит ID: заголовок меняет только доступные строки текущей страницы, сохраняет ID с других страниц и показывает indeterminate. Удаление недоступных/удалённых ID — решение владельца данных. Строка не получает неявное действие по клику. Native table ref/props относятся к `<table>`; scroll viewport и sticky header принадлежат существующей обёртке Table. При удалении сфокусированной строки DataTable ищет ближайшую живую строку; SelectionBar получает явную опору `returnFocusRef` для восстановления фокуса после скрытия панели.

ColumnsMenu получает controlled hidden IDs, защищает обязательные колонки и последнюю видимую. Tree имеет один tab stop, отдельные selection/focus и клавиши Arrow/Home/End/typeahead; Enter/Space выбирают. `expandedIds`/`defaultExpandedIds` управляют раскрытием, `renderLabel` допускает статическую декорацию. Действия/редактор размещайте в detail panel вне treeitem. Валидация Tree ограничена 5000 узлами и 100 уровнями; lazy loading, checkbox cascade и виртуализация не включены.

SelectPanel редактирует локальный draft, `onValueChange` меняет applied values только на Apply; `onApply`/`onCancel` позволяют закрыть внешний Popover. Options могут обновляться без применения draft. Это панель фильтра, а не native form control: сериализацией applied state владеет приложение. Для немедленного выбора известных values есть MultiSelect; для свободных строк — [TokenField](extended-forms.md).

## JSON, редактирование и поток

```tsx
import { useRef, useState } from "react";
import { Button, Editable, JsonView, LogView, RelativeTime, Stack, StickToBottom, type LogEntry } from "rootik";

const referenceNow = Date.UTC(2026, 11, 9, 12);
export function Inspectors() {
  const [name, setName] = useState("Gateway");
  const sequence = useRef(0);
  const [entries, setEntries] = useState<readonly LogEntry[]>([
    { id: "initial", message: "Подключено", level: "info", time: referenceNow },
  ]);
  return (
    <Stack>
      <Editable value={name} onValueChange={setName} label="Название"
        editLabel="Изменить" saveLabel="Сохранить" cancelLabel="Отмена"
        validate={(draft) => draft.trim() ? null : "Введите название"} />
      <JsonView label="Ресурс JSON" value={{ name, enabled: true }}
        copyValueLabel="Копировать значение" copyPathLabel="Копировать путь" />
      <RelativeTime date={referenceNow - 60000} now={referenceNow} locale="ru" />
      <Button onClick={() => {
        const entry: LogEntry = { id: `entry-${++sequence.current}`,
          message: "Проверка завершена", level: "info", time: referenceNow };
        setEntries((current) => [...current, entry].slice(-100));
      }}>Добавить событие</Button>
      <LogView entries={entries} referenceNow={referenceNow} locale="ru" maxEntries={100}
        label="Журнал" resumeLabel="К новым событиям" historyRemovedLabel="Старая история удалена" />
      <StickToBottom maxHeight="10em" aria-label="Вывод задачи" resumeLabel="К концу">
        {entries.map((entry) => <p key={entry.id} data-rk-scroll-anchor={entry.id}>{entry.message}</p>)}
      </StickToBottom>
    </Stack>
  );
}
```

Editable хранит draft до Enter/Save, Escape/Cancel возвращают принятое значение. Blur вне редактора отменяет обычный draft; pending commit сохраняется. `validate` возвращает текст ошибки, `onCommit` принимает `false` или rejected promise для отказа; ошибка сохраняет draft. Смена внешнего value/unmount инвалидируют устаревший результат. После асинхронного завершения фокус остаётся в другом контроле, если пользователь уже перешёл туда. Компонент не отправляет сетевой запрос сам.

JsonView отображает plain JSON через Tree; раскрытие ленивое, поиск подсвечивает literal text без HTML. `defaultExpandedPaths` принимает JSON Pointer (`""` — корень; `~0`/`~1` экранируют `~`/`/`). Accessor descriptors не вызываются; циклы, unsupported values и пределы показаны текстовыми маркерами. `maxDepth` по умолчанию 12 (потолок 50), `maxNodes` — 1000 (потолок 2000). Это ограниченный inspector, не редактор и не sandbox для Proxy.

Копирование выбранной ветки сериализует значение только по пользовательскому действию. Циклы, getters, unsupported/sparse values или превышение лимита вызывают copy error; усечённый фрагмент не выдаётся за полный JSON. CopyButton теперь принимает также ленивую `value: () => string | Promise<string>`; замена источника или unmount отменяют запись устаревшего результата.

RelativeTime требует явный `now` в миллисекундах и `date` как конечное число либо ISO instant с `Z`/offset. SSR и первая hydration используют один reference; `title` даёт абсолютное UTC-время. `autoUpdate` выключен по умолчанию. При включении один clock на Document обслуживает все строки, останавливается в скрытом документе и освобождается с последним подписчиком. Locale, length и invalidLabel настраиваются.

LogView принимает app-owned entries с уникальными ID, `referenceNow`, необязательные query/levels и bounded tail (`maxEntries=500`). Он не выполняет запросы и не парсит HTML. `aria-live="off"` предотвращает поток озвучивания; можно задать `formatNewEntries` для статуса новых подходящих записей при паузе. `invalidTimeLabel` передаётся вложенным часам.

StickToBottom следует за концом, пока пользователь не прокрутил вверх. При паузе сохраняет видимый элемент по `data-rk-scroll-anchor`; после append/trim восстанавливает его смещение. Если anchor удалён, объявляет потерю истории. Кнопка возобновления и controlled `following` не меняют фокус и не обходят решение владельца. ResizeObserver/listeners освобождаются при unmount. Транспорт, удержание истории и частота пакетных обновлений остаются приложению.
