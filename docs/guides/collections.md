# Иерархический выбор, порядок и overflow

TreeSelect, SortableList и OverflowList добавлены в core этапом 10. Они используют существующие формы, Tree, Popover/Menu и локальные Provider/Modal portals. Полный пример и переключатели граничных состояний — [Collections Lab](../../src/stories/collections.stories.tsx).

## Рабочая коллекция

```tsx
import { useState } from "react";
import { Button, Menu, MenuItem, OverflowList, SortableList, Stack, TreeSelect } from "rootik";

const items = [
  { id: "alpha", label: "Основной маршрут", priority: 10 },
  { id: "beta", label: "Резервный маршрут", priority: 0 },
  { id: "gamma", label: "Локальная сеть", priority: 0 },
];
const regions = [{ id: "east", label: "Восток", children: [
  { id: "node-1", label: "Узел 1" }, { id: "node-2", label: "Узел 2" },
] }];
export function CollectionWorkspace() {
  const [node, setNode] = useState<string | null>(null);
  const [order, setOrder] = useState<readonly string[]>(items.map((item) => item.id));
  const [action, setAction] = useState("");
  return <Stack>
    <TreeSelect items={regions} aria-label="Ресурс" value={node} onValueChange={setNode}
      selectBranches={false} clearable treeLabel="Выбор узла" openLabel="Открыть дерево"
      clearLabel="Очистить" emptyLabel="Совпадений нет" requiredLabel="Выберите узел" />
    <SortableList items={items} getKey={(item) => item.id} order={order} onOrderChange={setOrder}
      label="Порядок маршрутов" renderItem={(item) => item.label}
      getHandleLabel={(item) => `Переместить ${item.label}`}
      instructions="Пробел — взять, стрелки — переместить, Enter — применить, Escape — отменить."
      cancelledLabel="Перестановка отменена"
      formatAnnouncement={({ action, item, index, count }) =>
        `${action}: ${item.label}, позиция ${index + 1} из ${count}`} />
    <div style={{ maxWidth: "100%", width: "25em" }}>
      <OverflowList items={items} getKey={(item) => item.id} getPriority={(item) => item.priority}
        label="Действия маршрутов" renderItem={(item) =>
          <Button onClick={() => setAction(item.id)}>{item.label}</Button>}
        renderOverflow={(hidden) => <Menu trigger={(props) =>
          <Button {...props} aria-label={`Другие действия: ${hidden.length}`}>Ещё {hidden.length}</Button>}>
          {hidden.map((item) => <MenuItem key={item.id} onSelect={() => setAction(item.id)}>{item.label}</MenuItem>)}
        </Menu>} />
    </div>
    <output>{action}</output>
  </Stack>;
}
```

TreeSelect принимает строковые уникальные ID и labels с children/disabled; валидация использует существующую bounded Tree модель (до 5000 узлов, 100 уровней). Query отделён от принятой `value: string | null`; `value/defaultValue/onValueChange`, `query/defaultQuery/onQueryChange`, `open/defaultOpen/onOpenChange` и expansion имеют независимое владение. Набор options и transport остаются приложению.

Ввод фильтрует дерево, сохраняя ancestors совпадений; во время поиска подходящие ветки раскрыты. Branch match сохраняет дочернюю структуру. `selectBranches={false}` разрешает только leaves: activation ветки меняет раскрытие. Disabled распространяется на потомков. Неизвестный ID не создаёт option и не отправляется; известный disabled/недопустимый branch может сохранять видимую подпись, но не попадает в form value. Исчезновение options не выдаёт пользовательский change.

Combobox открывает `dialog` с настоящим Tree. Ввод сохраняет native editing keys; ArrowDown/Up входят в дерево, Enter/Space на treeitem выбирают, стрелки навигируют/раскрывают. Повторный выбор закрывает popup без лишнего value change. Escape возвращает фокус в input, Tab выходит к следующему control; IDREF существует вместе с portal. `searchable={false}` задаёт выбор без редактирования query. Такой dialog popup разрешён [APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/); фокус перемещается в настоящий Tree, поэтому ложный плоский listbox и aria-activedescendant не используются.

## Native form и внешний владелец

```tsx
import { useState } from "react";
import { Button, Field, Fieldset, Stack, TreeSelect } from "rootik";

const locations = [{ id: "region", label: "Регион", children: [
  { id: "office", label: "Офис" }, { id: "home", label: "Дом" },
] }];
export function ExternalTreeForm() {
  const [disabled, setDisabled] = useState(false);
  const [result, setResult] = useState("");
  return <Stack>
    <form id="location-form" onSubmit={(event) => {
      event.preventDefault();
      setResult(JSON.stringify([...new FormData(event.currentTarget).entries()]));
    }}>
      <Button type="submit">Применить</Button>
      <Button type="reset">Сбросить</Button>
    </form>
    <Fieldset legend="Расположение" disabled={disabled}>
      <Field label="Узел">{(binding) => <TreeSelect {...binding} form="location-form" name="location"
        items={locations} defaultValue="office" selectBranches={false} required clearable
        treeLabel="Расположения" openLabel="Открыть расположения" clearLabel="Очистить узел"
        requiredLabel="Выберите доступный узел" />}</Field>
    </Fieldset>
    <Button onClick={() => setDisabled(!disabled)}>Переключить доступность</Button>
    <output>{result}</output>
  </Stack>;
}
```

TreeSelect ref/HTML attributes относятся к настоящему input. FormData содержит принятый известный ID через hidden input, без query и label. Required проверяет принятую доступную запись через custom validity на фокусируемом input. Native reset восстанавливает uncontrolled defaults после default action; отменённый reset ничего не меняет, controlled state остаётся владельцу. Внешний `form`, disabled Fieldset и исключение первого legend сохраняют native семантику. Отключение блокирует portal activation синхронно через настоящий input; readOnly сохраняет native поведение input. API `Tree.onItemActivate` сообщает даже повторную активацию, отдельно от `onSelectionChange`.

## Перестановка

SortableList получает immutable items, `getKey`, `renderItem(item, index)` и отдельный `order/defaultOrder/onOrderChange`. ID данных и order должны быть уникальны; неизвестные order IDs отбрасываются для отображения, новые items добавляются после известных. `items` не мутируются. Ref/HTML attrs относятся к `<ol>`.

У каждого li есть отдельная native handle. Space/Enter начинает keyboard draft; стрелки по orientation и RTL, Home/End перемещают, Enter/Space применяет, Escape отменяет. Tab отменяет draft и сохраняет обычную навигацию. Вложенные поля не запускают drag. Disabled items не поднимаются и сохраняют свои slots, остальные переставляются вокруг них. Pointer использует capture и touch-action только на handle; pointercancel/lost capture возвращают accepted order.

Во время pointer draft меняется CSS order без переноса captured DOM; после drop порядок DOM совпадает с принятым. Во время keyboard draft перенос DOM сохраняет focus handle и состояние дочерних полей. Callback выдаётся один раз только для изменённого порядка. Controlled родитель может отвергнуть запрос; отображение и drop announcement отражают принятый порядок. Замена keys/order/disabled во время drag отменяет stale draft, unmount освобождает capture без commit. `formatAnnouncement` получает action, item, zero-based index и count; `cancelledLabel` покрывает исчезнувший item.

## Измеряемое размещение

OverflowList ref/HTML attrs относятся к `<ul>`. Родитель задаёт реальную доступную ширину; компонент резервирует ширину overflow trigger, затем выбирает items по убывающему `getPriority` и исходному порядку при равенстве. Видимые items сохраняют исходный порядок. Если помещается всё — More скрыт; если ничего — все действия доступны через `renderOverflow`.

Каждый renderItem монтируется один раз. Скрытые wrappers сохраняют внутреннее состояние, измеряются как max-content, исключены из focus/ARIA через native inert/aria-hidden/visibility. Локальный PortalScope также скрывает popup невидимого действия. `renderOverflow(hiddenItems)` должен возвращать компактный доступный trigger с реальными скрытыми действиями, например Menu из примера; он вызывается и с пустым пулом для замера. Представление в меню должно использовать самостоятельные ID, а не копировать ID исходного интерактивного узла.

ResizeObserver, обновление данных и загрузка шрифтов пересчитывают ширины. SSR сначала показывает детерминированный исходный список; измерение происходит после hydration. `onVisibleIdsChange` сообщает новое измеренное множество, не владеет им. Скрытие/удаление сфокусированного действия переводит фокус к живому More, исчезновение More — к видимому действию; внешний фокус не перехватывается. Владелец открытого или монтирующегося Rootik Modal временно остаётся в раскладке, чтобы resize не скрывал native top-layer и редактирование; после закрытия расчёт возвращается к приоритетам и чинит фокус. Observers/frame/font listeners освобождаются при unmount. Компонент рассчитан на обычные action sets, не на виртуализованный список тысяч строк.
