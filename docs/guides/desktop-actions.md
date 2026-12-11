# Desktop-меню и панель действий

ContextMenu, MenuSub, MenuRadioGroup/Item, Menubar/Menu и Toolbar входят в core Rootik. Они используют текущие MenuItem/Popover/Portal, native Modal scope и семантические токены. Полный flow и переключатели режима — [Desktop Actions Lab](../../src/stories/desktop-actions.stories.tsx).

```tsx
import { useState } from "react";
import { Button, ContextMenu, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSub, Menubar, MenubarMenu, Stack, Toolbar } from "rootik";

export function DesktopWorkspace() {
  const [order, setOrder] = useState("name");
  const [action, setAction] = useState("Готово");
  return <Stack>
    <Menubar label="Меню приложения">
      <MenubarMenu value="file" label="Файл">
        <MenuItem onSelect={() => setAction("Открыто")}>Открыть</MenuItem>
        <MenuSub label="Экспорт">
          <MenuItem onSelect={() => setAction("Экспорт JSON")}>JSON</MenuItem>
          <MenuItem onSelect={() => setAction("Экспорт CSV")}>CSV</MenuItem>
        </MenuSub>
      </MenubarMenu>
      <MenubarMenu value="view" label="Вид">
        <MenuRadioGroup label="Порядок" value={order} onValueChange={setOrder}>
          <MenuRadioItem value="name" closeOnSelect={false}>По имени</MenuRadioItem>
          <MenuRadioItem value="load" closeOnSelect={false}>По нагрузке</MenuRadioItem>
        </MenuRadioGroup>
      </MenubarMenu>
    </Menubar>
    <Toolbar label="Действия над ресурсом">
      <Button onClick={() => setAction("Обновлено")}>Обновить</Button>
      <Button onClick={() => setAction("Закреплено")}>Закрепить</Button>
      <Button onClick={() => setAction("Открыты сведения")}>Сведения</Button>
    </Toolbar>
    <ContextMenu<HTMLElement> label="Действия файла" trigger={(props) =>
      <section {...props} aria-label="Выбранный файл">config.json</section>}>
      <MenuItem onSelect={() => setAction("Скопирован путь")}>Копировать путь</MenuItem>
      <MenuSub label="Переместить">
        <MenuItem onSelect={() => setAction("Перемещено в архив")}>Архив</MenuItem>
      </MenuSub>
    </ContextMenu>
    <output>{action}</output>
  </Stack>;
}
```

## Клавиатура и владение состоянием

Menu сохраняет render-prop trigger API и добавляет `onKeyDown` в MenuTriggerProps: передавайте props целиком на настоящую кнопку. ArrowDown/Up открывают первый/последний доступный пункт. MenuList навигирует только свой уровень: ArrowUp/Down, Home/End, typeahead с IME guard и очисткой timer. Native disabled пункты пропускаются. Radio items используют `menuitemradio`, а существующий `MenuItem selected` — `menuitemcheckbox`. MenuRadioGroup принимает `value`/`defaultValue`/`onValueChange`; это выбор команды меню, а не native form radio group. Повторный выбор того же значения не выдаёт новый value change.

MenuSub принимает статический `label`, `icon`, native button attrs/ref и children. Trigger использует `menuitem`/`aria-haspopup`; ArrowRight или Enter/Space раскрывают дочернее меню (в RTL направление зеркально). ArrowLeft/Escape возвращают к trigger, выбор обычного пункта закрывает всю ветку. `closeOnSelect={false}` сохраняет меню открытым для checkbox/radio. Переход указателя между trigger и popup имеет задержку закрытия; смена sibling закрывает прежнюю ветку. Cleanup отменяет hover/typeahead timers. В подменю не следует помещать произвольные поля/формы: для них есть Popover.

Menubar управляет одной открытой строковой `value` (либо null), `defaultValue` и `onValueChange`; MenubarMenu требует уникальную value и label. Стрелки переключают верхние пункты и открытые меню, disabled пропускаются, Escape закрывает текущий уровень, Tab выходит из всей группы. Pointer hover переключает меню, когда одно уже открыто. Ref/HTML attrs Menubar относятся к bar div, MenubarMenu — к popup div, MenuSub — к native trigger button. Глобальные Alt/F10/OS hotkeys не устанавливаются.

ContextMenu открывается правым кликом или Shift+F10/ContextMenu key. Render-prop trigger получает ref/handlers/tabIndex/ARIA; по умолчанию target — div, generic `ContextMenu<HTMLElement>` позволяет section. Ref самого ContextMenu относится к popup div. Keyboard opening использует границы фокусируемого контекста, pointer opening — viewport coordinates с flip/clamp. Escape/выбор возвращают фокус к живому origin; outside click закрывает меню, сохраняя новое место фокуса. Disabled/inert context не подавляет browser menu. `open`/`defaultOpen`/`onOpenChange` поддерживают controlled отказ. IDREF context trigger появляется после portal mount; на сервере menu portal отсутствует.

Toolbar создаёт один tab stop среди доступных descendant controls, поддерживает horizontal/vertical, RTL, Home/End и `loop`. Native input/textarea/select/contenteditable сохраняют собственные клавиши; вложенные menu/toolbar не перехватываются внешней панелью. Изменение disabled/удаление контролов чинит tab stop и потерянный фокус. Observer отключается и исходные tabIndex восстанавливаются при unmount. Размещайте текстовое поле последним: из него Tab выходит из панели. Toolbar не заменяет layout Stack для двух обычных кнопок.

Поведение опирается на [APG Menu/Menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) и [APG Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/), с сохранением native disabled поведения текущего Menu. Menus наследуют ближайший Provider и Modal/Drawer portal scope; дополнительные focus traps и blur-слои не вводятся.
