# Композиционные рецепты

Все 33 сценария из [roadmap](../plans/component-completion-roadmap.md) собираются из текущих публичных компонентов. Это примеры приложения, а не новые экспорты или совместимость старых props. Каждый блок — самостоятельный TSX-модуль; его функции монтируются внутри `RootikProvider` с подключённым `rootik/styles.css`, как в [quickstart](getting-started.md). Все блоки проверяются против установленного tarball через `check:consumer`.

## Внешний вид и локальная область

<a id="appearance-settings"></a>
### AppearanceSettings

`AppearanceSettingsRecipe` меняет mode, clarity и размер шрифта в настоящем Provider. Выбор сохраняет приложение; в примере он действует до размонтирования.

<a id="scope"></a>
### Scope

`ScopeRecipe` создаёт вложенный светлый minimal Provider в тёмной области. Внутренние токены и режим независимы от внешнего Provider; дополнительный глобальный CSS не требуется.

```tsx
import { useId, useState } from "react";
import { Field, RadioGroup, RootikProvider, Select, Stack, Surface, Switch, Text } from "rootik";

export function AppearanceSettingsRecipe() {
  const name = useId();
  const [mode, setMode] = useState<"dark" | "light">("dark");
  const [minimal, setMinimal] = useState(false);
  const [fontSize, setFontSize] = useState(13);
  return (
    <RootikProvider mode={mode} clarity={minimal ? "minimal" : "rich"} fontSize={fontSize}>
      <Surface padding="md" border>
        <Stack gap={3}>
          <RadioGroup<"dark" | "light">
            name={name}
            label="Цветовая схема"
            value={mode}
            onValueChange={setMode}
            options={[{ value: "dark", label: "Тёмная" }, { value: "light", label: "Светлая" }]}
          />
          <Switch label="Чёткие непрозрачные поверхности" checked={minimal} onCheckedChange={setMinimal} />
          <Field label="Базовый шрифт">
            {(control) => <Select {...control} value={fontSize} onChange={(event) => setFontSize(Number(event.currentTarget.value))}>
              <option value="13">13 px</option><option value="16">16 px</option><option value="20">20 px</option>
            </Select>}
          </Field>
          <Text>Предпросмотр: Москва → Иркутск, 42 ms</Text>
        </Stack>
      </Surface>
    </RootikProvider>
  );
}

export function ScopeRecipe() {
  return <RootikProvider mode="dark" clarity="rich">
    <Surface padding="md">
      <Text as="p">Тёмная внешняя область</Text>
      <RootikProvider mode="light" clarity="minimal" theme="cobaltMonolith">
        <Surface padding="md" border><Text>Светлая область с собственными токенами</Text></Surface>
      </RootikProvider>
    </Surface>
  </RootikProvider>;
}
```

## Контейнеры и показатели

<a id="card"></a>
### Card

`CardRecipe` объединяет одну Surface, заголовок и текст. В смежных областях используются границы, без дополнительных теней и наложенных blur.

<a id="chart-panel"></a>
### ChartPanel

`ChartPanelRecipe` соединяет SectionHeader с LineChart. Кнопка переключает единицы измерения и пересчитывает значения графика; его Legend и доступная таблица остаются частью графика.

<a id="stat"></a>
### Stat

`StatRecipe` использует KeyValue для названия, табличного числа и единицы измерения. Значение передаётся пропом, а не берётся из скрытого таймера.

```tsx
import { useState } from "react";
import { Button, Heading, KeyValue, LineChart, SectionHeader, Stack, Surface, Text } from "rootik";

export function CardRecipe() {
  return <Surface padding="md" border>
    <Stack gap={2}>
      <Heading level={3}>Локальный маршрут</Heading>
      <Text as="p" tone="secondary">Настройки применяются к текущему профилю подключения.</Text>
    </Stack>
  </Surface>;
}

export function ChartPanelRecipe() {
  const [bits, setBits] = useState(false);
  return <Surface border>
    <SectionHeader start={<Heading level={3}>Скорость сети</Heading>}
      end={<Button aria-pressed={bits} onClick={() => setBits(!bits)}>Биты вместо байтов</Button>} />
    <LineChart label="Скорость маршрута" unit={bits ? "Mbit/s" : "MB/s"}
      labels={["10:00", "10:01", "10:02"]}
      series={[{ id: "route", label: "Route", data: [2, 5, 3].map((value) => value * (bits ? 8 : 1)) }]} />
  </Surface>;
}

export function StatRecipe({ latency = 42 }: { readonly latency?: number }) {
  return <KeyValue label="Задержка" value={`${latency} ms`} orientation="vertical" tone="success" />;
}
```

## Шапка и тело страницы

<a id="action-bar"></a>
### ActionBar

`ActionBarRecipe` группирует обычные кнопки через Stack. Export создаёт загружаемый JSON через Blob и освобождает object URL; это действие приложения без сетевого запроса.

<a id="page-header"></a>
### PageHeader

`PageHeaderRecipe` показывает заголовок страницы и управляемую приложением ревизию документа. Фон и разделитель предоставляет SectionHeader.

<a id="page-body"></a>
### PageBody

`PageBodyRecipe` задаёт отступы и ограниченную область прокрутки; контент остаётся обычным HTML без вложенного landmark `main` внутри AppShell.

<a id="spacer"></a>
### Spacer

`SpacerRecipe` заполняет свободное место в flex-ряду через Box. Для переноса на узком экране у текста остаётся `minWidth: 0`.

<a id="section-label"></a>
### SectionLabel

`SectionLabelRecipe` задаёт настоящий заголовок раздела; визуальный моноширинный label не подменяет структуру документа.

```tsx
import { useState } from "react";
import { Box, Button, Heading, ScrollArea, SectionHeader, Stack, Text } from "rootik";

export function ActionBarRecipe() {
  const [enabled, setEnabled] = useState(false);
  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ enabled }, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "rootik-settings.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };
  return <Stack direction="row" wrap gap={2} role="group" aria-label="Действия профиля">
    <Button aria-pressed={enabled} onClick={() => setEnabled(!enabled)}>{enabled ? "Отключить" : "Включить"}</Button>
    <Button onClick={download}>Экспортировать настройки</Button>
  </Stack>;
}

export function PageHeaderRecipe() {
  const [revision, setRevision] = useState(0);
  return <SectionHeader start={<Heading level={2}>Подключения</Heading>}
    end={<Stack direction="row" gap={2} align="center">
      <output aria-label="Ревизия списка">{revision}</output>
      <Button onClick={() => setRevision((value) => value + 1)}>Новая ревизия</Button>
    </Stack>} />;
}

export function PageBodyRecipe() {
  return <Box padding="md" style={{ minWidth: 0 }}>
    <ScrollArea style={{ maxHeight: "18em" }} tabIndex={0} role="region" aria-label="Описание маршрутов">
      {Array.from({ length: 12 }, (_, index) => <Text as="p" key={index}>Маршрут {index + 1}: локальная сеть</Text>)}
    </ScrollArea>
  </Box>;
}

export function SpacerRecipe() {
  return <Stack direction="row" gap={2} align="center">
    <Text style={{ minWidth: 0 }}>Сеанс подключения</Text>
    <Box aria-hidden="true" style={{ flex: "1 1 0", minWidth: 0 }} />
    <Text mono>42 ms</Text>
  </Stack>;
}

export function SectionLabelRecipe() {
  return <Heading level={3} mono tone="secondary">СЕТЕВЫЕ ПРАВИЛА</Heading>;
}
```

## Прокрутка и оболочка

<a id="scroller"></a>
### Scroller

`ScrollerRecipe` ограничивает высоту ScrollArea и даёт ей имя/фокус для клавиатурной прокрутки. Контент не виртуализируется.

<a id="sidebar"></a>
### Sidebar

`SidebarRecipe` использует NavRail/NavGroup и настоящие ссылки на существующие разделы. Для router-навигации приложение может дополнительно передать `active` текущей странице.

<a id="top-nav"></a>
### TopNav

`TopNavRecipe` — верхний `nav` внутри TopBar с реальными fragment href. Модифицированный click сохраняет нативное поведение ссылки.

<a id="shell-menu-button"></a>
### ShellMenuButton

`ShellMenuButtonRecipe` открывает Drawer с навигацией, закрывает его после выбора и показывает выбранный раздел. Глобальный hotkey не регистрируется.

<a id="title-bar"></a>
### TitleBar

`TitleBarRecipe` демонстрирует работающие локальные состояния свернуть/развернуть/закрыть. В Tauri/Electron вместо локальных callbacks передаются адаптеры оконного API приложения; браузерный пример управляет только своим preview.

```tsx
import { useId, useState } from "react";
import { Box, Button, Drawer, Heading, Link, NavGroup, NavItem, NavRail, ScrollArea, Stack, Surface, Text, TopBar, WindowControls } from "rootik";

export function ScrollerRecipe() {
  return <ScrollArea style={{ maxHeight: "12em" }} role="region" aria-label="Журнал маршрутов" tabIndex={0}>
    {Array.from({ length: 40 }, (_, index) => <Text as="p" mono key={index}>route-{index + 1}: connected</Text>)}
  </ScrollArea>;
}

export function SidebarRecipe() {
  const routes = useId(), settings = useId();
  return <Stack direction="row">
    <NavRail aria-label="Разделы приложения">
      <NavGroup title="Workspace">
        <NavItem href={`#${routes}`} label="Маршруты" />
        <NavItem href={`#${settings}`} label="Настройки" />
      </NavGroup>
    </NavRail>
    <Box padding="md" style={{ minWidth: 0 }}>
      <Heading level={3} id={routes}>Маршруты</Heading><Text as="p">Локальная сеть</Text>
      <Heading level={3} id={settings}>Настройки</Heading><Text as="p">Автоматическое подключение</Text>
    </Box>
  </Stack>;
}

export function TopNavRecipe() {
  const overview = useId(), activity = useId();
  return <>
    <TopBar start={<Text weight="semibold">Rootik</Text>} end={<nav aria-label="Верхняя навигация">
      <Stack direction="row" gap={3} wrap><Link href={`#${overview}`}>Обзор</Link><Link href={`#${activity}`}>Активность</Link></Stack>
    </nav>} />
    <Heading level={3} id={overview}>Обзор</Heading><Text as="p">42 активных маршрута</Text>
    <Heading level={3} id={activity}>Активность</Heading><Text as="p">Последнее соединение принято</Text>
  </>;
}

export function ShellMenuButtonRecipe() {
  const [open, setOpen] = useState(false), [page, setPage] = useState("Маршруты");
  return <>
    <Button aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Открыть навигацию</Button>
    <Drawer side="left" title="Навигация" open={open} onOpenChange={setOpen}>
      <Stack gap={2}>{["Маршруты", "Настройки"].map((label) => <Button key={label}
        aria-pressed={page === label} onClick={() => { setPage(label); setOpen(false); }}>{label}</Button>)}</Stack>
    </Drawer>
    <Heading level={3}>{page}</Heading>
  </>;
}

export function TitleBarRecipe() {
  const [closed, setClosed] = useState(false), [minimized, setMinimized] = useState(false), [maximized, setMaximized] = useState(false);
  if (closed) return <Button onClick={() => setClosed(false)}>Открыть preview окна</Button>;
  return <Surface border style={{ width: maximized ? "100%" : "min(36em, 100%)" }}>
    <TopBar dragRegion start={<Text>Клиент маршрутов</Text>} end={<WindowControls variant="minimal" maximized={maximized}
      labels={{ minimize: minimized ? "Восстановить содержимое" : "Свернуть содержимое", close: "Закрыть preview" }}
      onMinimize={() => setMinimized(!minimized)} onMaximize={() => setMaximized(!maximized)} onClose={() => setClosed(true)} />} />
    <Box padding="md" hidden={minimized}><Text>Содержимое окна; размером и состоянием владеет приложение.</Text></Box>
  </Surface>;
}
```

## Реальное изменение размера

<a id="splitter"></a>
### Splitter

`SplitterRecipe` использует resizable SplitPane, а не декоративный Divider. Разделитель фокусируется; ArrowLeft/ArrowRight меняют размер на 12 px, Shift — на 32 px. Pointer drag использует настоящий handle; `minSize`/`maxSize` ограничивают изменение.

<a id="resizable-panel"></a>
### ResizablePanel

`ResizablePanelRecipe` владеет size явно и сохраняет его между сворачиванием настроек. В примере `stackOnCompact={false}` удерживает две панели для проверки handle; в обычном AppShell можно оставить автоматическую компактную раскладку.

```tsx
import { useState } from "react";
import { Box, Button, Input, SplitPane, Stack, Text } from "rootik";

export function SplitterRecipe() {
  return <SplitPane resizable stackOnCompact={false} minSize={120} maxSize={420} defaultSize={200}
    handleLabel="Ширина списка маршрутов" style={{ minHeight: "12em", maxWidth: "100%" }}
    primary={<Box padding="sm"><Text>Список маршрутов</Text></Box>}
    secondary={<Box padding="sm"><Text>Подробности выбранного маршрута</Text></Box>} />;
}

export function ResizablePanelRecipe() {
  const [size, setSize] = useState(180), [shown, setShown] = useState(true);
  return <Stack gap={2}>
    <Button aria-pressed={shown} onClick={() => setShown(!shown)}>Панель настроек</Button>
    <output aria-label="Ширина панели">{size}</output>
    {shown && <SplitPane size={size} onSizeChange={setSize} resizable stackOnCompact={false}
      minSize={100} maxSize={360} handleLabel="Изменить ширину настроек" style={{ minHeight: "10em" }}
      primary={<Box padding="sm"><Input aria-label="Фильтр настроек" placeholder="Поиск" /></Box>}
      secondary={<Box padding="sm"><Text>Рабочая область</Text></Box>} />}
  </Stack>;
}
```

Размеры SplitPane — px по его текущему контракту. Если приложение выбирает очень узкий контейнер, оно должно назначить подходящий `minSize` или включить компактную раскладку, а не прятать overflow.

## Раскрытие и строки

<a id="disclosure"></a>
### Disclosure

`DisclosureRecipe` задаёт управляемое раскрытие Accordion. Связь trigger/panel предоставляет существующий компонент; локальное состояние отмечает открытые ID.

<a id="item"></a>
### Item

`ItemRecipe` — интерактивный ListRow с реальным изменением активности. В строку-кнопку не вкладываются другие кнопки.

<a id="item-group"></a>
### ItemGroup

`ItemGroupRecipe` использует именованный раздел, список и обёртки `listitem`. ListRow остаётся кнопкой с pressed state; метка группы не заменяет семантику каждой строки.

<a id="nest"></a>
### Nest

`NestRecipe` показывает настоящую иерархию через Tree: раскрытие ветки, клавиатура и выбор узла. Это поведение вложенных ресурсов, а не только визуальный отступ.

```tsx
import { useId, useState } from "react";
import { Accordion, AccordionItem, Heading, List, ListRow, Stack, Text, Tree } from "rootik";

export function DisclosureRecipe() {
  const [open, setOpen] = useState<readonly string[]>([]);
  return <Accordion value={open} onValueChange={setOpen} type="single">
    <AccordionItem value="advanced" title="Дополнительные параметры"><Text>Системный DNS включён.</Text></AccordionItem>
  </Accordion>;
}

export function ItemRecipe() {
  const [active, setActive] = useState(false);
  return <ListRow title="Резервный маршрут" description="Нажмите, чтобы включить или отключить"
    active={active} meta={active ? "Включён" : "Отключён"} onClick={() => setActive(!active)} />;
}

export function ItemGroupRecipe() {
  const title = useId(), [selected, setSelected] = useState("local");
  return <section aria-labelledby={title}>
    <Heading level={3} id={title}>Выбор маршрута</Heading>
    <List role="list" bordered>
      {[{ id: "local", label: "Локальный" }, { id: "backup", label: "Резервный" }].map((item) =>
        <div role="listitem" key={item.id}><ListRow title={item.label} active={selected === item.id}
          onClick={() => setSelected(item.id)} /></div>)}
    </List>
    <output aria-label="Выбранный маршрут">{selected}</output>
  </section>;
}

export function NestRecipe() {
  const [selected, setSelected] = useState<string | null>(null);
  return <Stack gap={2}>
    <Tree label="Вложенные ресурсы" selectedId={selected} onSelectionChange={setSelected} defaultExpandedIds={["network"]}
      items={[{ id: "network", label: "Сеть", children: [{ id: "dns", label: "DNS" }, { id: "routes", label: "Маршруты" }] }]} />
    <output aria-label="Выбранный ресурс">{selected ?? "Не выбран"}</output>
  </Stack>;
}
```

## Подтверждение, диалог и уведомления

<a id="confirm-button"></a>
### ConfirmButton

`ConfirmButtonRecipe` помещает действие под локальный ConfirmHost. Подтверждение удаляет профиль в состоянии приложения, отмена сохраняет его; AbortSignal отменяет ожидание при unmount. Во время запроса кнопка недоступна.

<a id="dialog"></a>
### Dialog

`DialogRecipe` открывает Modal с нативной формой. Submit подтверждает новый текст только после browser validation; Cancel/Escape не меняют сохранённое значение. Provider владеет порталом и возвратом фокуса.

<a id="toaster"></a>
### Toaster

`ToasterRecipe` создаёт локальный ToastProvider. Действие отключает маршрут, а кнопка toast отменяет это изменение. `duration={0}` удерживает сообщение до явного действия/закрытия.

```tsx
import { useEffect, useRef, useState } from "react";
import { Button, ConfirmHost, Field, Input, Modal, Stack, ToastProvider, useConfirm, useToast } from "rootik";

function ConfirmProfileAction() {
  const { confirm } = useConfirm();
  const pending = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false), [deleted, setDeleted] = useState(false);
  useEffect(() => () => pending.current?.abort(), []);
  return <Stack gap={2}>
    <Button disabled={busy || deleted} onClick={async () => {
      const controller = new AbortController();
      pending.current = controller;
      setBusy(true);
      const accepted = await confirm({ title: "Удалить профиль?", description: "Это действие изменит текущий список.",
        confirmLabel: "Удалить", cancelLabel: "Сохранить профиль", tone: "danger", signal: controller.signal });
      if (controller.signal.aborted) return;
      setBusy(false);
      if (accepted) setDeleted(true);
    }}>Удалить профиль</Button>
    <output aria-label="Состояние профиля">{deleted ? "Удалён" : "Сохранён"}</output>
  </Stack>;
}

export function ConfirmButtonRecipe() {
  return <ConfirmHost><ConfirmProfileAction /></ConfirmHost>;
}

export function DialogRecipe() {
  const [open, setOpen] = useState(false), [name, setName] = useState("Основной профиль");
  return <>
    <Button onClick={() => setOpen(true)}>Переименовать профиль</Button>
    <output aria-label="Имя профиля">{name}</output>
    <Modal title="Имя профиля" open={open} onOpenChange={setOpen}>
      <form onSubmit={(event) => { event.preventDefault(); setName(String(new FormData(event.currentTarget).get("name"))); setOpen(false); }}>
        <Stack gap={3}>
          <Field label="Новое имя" required>{(control) => <Input {...control} name="name" defaultValue={name} />}</Field>
          <Stack direction="row" gap={2}><Button type="submit">Сохранить имя</Button><Button onClick={() => setOpen(false)}>Отмена</Button></Stack>
        </Stack>
      </form>
    </Modal>
  </>;
}

function ToastRouteAction() {
  const { toast } = useToast();
  const [connected, setConnected] = useState(true);
  return <Stack gap={2}>
    <Button disabled={!connected} onClick={() => { setConnected(false); toast({ id: "recipe-route", title: "Маршрут отключён", duration: 0,
      action: { label: "Вернуть маршрут", onClick: () => setConnected(true) } }); }}>Отключить маршрут</Button>
    <output aria-label="Состояние маршрута">{connected ? "Подключён" : "Отключён"}</output>
  </Stack>;
}

export function ToasterRecipe() {
  return <ToastProvider regionLabel="Уведомления рецепта"><ToastRouteAction /></ToastProvider>;
}
```

## Нативный выбор, поиск и форма

<a id="native-select"></a>
### NativeSelect

`NativeSelectRecipe` использует Select поверх настоящего `<select>`. Выбранный строковый ID отправляется через native FormData; кнопка reset восстанавливает defaultValue.

<a id="search-input"></a>
### SearchInput

`SearchInputRecipe` использует Input `type="search"` с label, controlled query и явным clear. Поиск фильтрует данные приложения без глобального `/` hotkey; пустой результат показан текстом.

<a id="form"></a>
### Form

`FormRecipe` — настоящий `<form>` с Field binding, native required и именованным Input. React не отменяет validation; обработчик submit получает только корректную форму и показывает её данные локально.

```tsx
import { useState } from "react";
import { Button, Field, Input, Select, Stack, Text } from "rootik";

export function NativeSelectRecipe() {
  const [submitted, setSubmitted] = useState("");
  return <form onSubmit={(event) => { event.preventDefault(); setSubmitted(String(new FormData(event.currentTarget).get("route"))); }}>
    <Stack gap={2}>
      <Field label="Маршрут подключения" required>{(control) => <Select {...control} name="route" defaultValue="local">
        <option value="local">Локальный</option><option value="backup">Резервный</option>
      </Select>}</Field>
      <Stack direction="row" gap={2}><Button type="submit">Применить маршрут</Button><Button type="reset">Сбросить выбор</Button></Stack>
      <output aria-label="Отправленный маршрут">{submitted}</output>
    </Stack>
  </form>;
}

export function SearchInputRecipe() {
  const [query, setQuery] = useState("");
  const rows = ["Москва", "Иркутск", "Казань"].filter((label) => label.toLocaleLowerCase("ru").includes(query.toLocaleLowerCase("ru")));
  return <Stack gap={2}>
    <Field label="Найти регион">{(control) => <Input {...control} type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)}
      clearable onClear={() => setQuery("")} clearLabel="Очистить поиск регионов" />}</Field>
    {rows.length ? <ul aria-label="Найденные регионы">{rows.map((row) => <li key={row}>{row}</li>)}</ul> : <Text>Регионы не найдены</Text>}
  </Stack>;
}

export function FormRecipe() {
  const [saved, setSaved] = useState("");
  return <form onSubmit={(event) => { event.preventDefault(); setSaved(String(new FormData(event.currentTarget).get("profile"))); }}>
    <Stack gap={2}>
      <Field label="Название профиля" description="Имя для локального списка." required>
        {(control) => <Input {...control} name="profile" minLength={2} />}
      </Field>
      <Stack direction="row" gap={2}><Button type="submit">Сохранить профиль</Button><Button type="reset">Очистить форму</Button></Stack>
      <output aria-label="Сохранённый профиль">{saved}</output>
    </Stack>
  </form>;
}
```

## Группы настроек

<a id="settings-group"></a>
### SettingsGroup

`SettingsGroupRecipe` использует Fieldset/legend и native checkbox. Значение disabled исключается из FormData, а обычный reset восстанавливает начальное состояние.

<a id="settings-row"></a>
### SettingsRow

`SettingsRowRecipe` — статическая ListRow с именованным Checkbox в trailing. Строка не становится внешней кнопкой, поэтому вложенный control сохраняет собственную форму, label и клавиатуру.

```tsx
import { useState } from "react";
import { Button, Checkbox, Fieldset, ListRow, Stack } from "rootik";

export function SettingsGroupRecipe() {
  const [saved, setSaved] = useState("");
  return <form onSubmit={(event) => { event.preventDefault(); setSaved(JSON.stringify([...new FormData(event.currentTarget)])); }}>
    <Stack gap={2}>
      <Fieldset legend="Сеть" description="Настройки текущего профиля">
        <Checkbox name="auto" value="enabled" label="Подключаться автоматически" defaultChecked />
        <Checkbox name="managed" value="enabled" label="Управляемая политика" disabled defaultChecked />
      </Fieldset>
      <Stack direction="row" gap={2}><Button type="submit">Применить сеть</Button><Button type="reset">Сбросить сеть</Button></Stack>
      <output aria-label="Сохранённая сеть">{saved}</output>
    </Stack>
  </form>;
}

export function SettingsRowRecipe() {
  return <ListRow title="Автозапуск" description="Запускать подключение после входа в систему" wrap
    trailing={<Checkbox name="autostart" value="enabled" label="Включить автозапуск" defaultChecked />} />;
}
```

## Варианты выбора и чипы

<a id="choice-cards"></a>
### ChoiceCards

`ChoiceCardsRecipe` сохраняет нативную radio-группу с одним именем. Surface задаёт прямоугольное представление каждой опции, Radio — label/description/required; submit и reset остаются браузерными.

<a id="checkbox-cards"></a>
### CheckboxCards

`CheckboxCardsRecipe` — Fieldset с независимыми checkbox и общим именем для повторяющихся значений FormData. Обязательность «хотя бы один» при необходимости предоставляет CheckboxGroup; этот пример разрешает пустой выбор.

<a id="chip-group"></a>
### ChipGroup

`ChipGroupRecipe` — именованная группа toggle-кнопок для фильтра списка. `aria-pressed` сообщает выбор; повторный click снимает фильтр, данные остаются в приложении.

```tsx
import { useId, useState } from "react";
import { Button, Checkbox, Fieldset, Grid, Radio, Stack, Surface } from "rootik";

export function ChoiceCardsRecipe() {
  const name = useId(), [saved, setSaved] = useState("");
  return <form onSubmit={(event) => { event.preventDefault(); setSaved(String(new FormData(event.currentTarget).get(name))); }}>
    <Stack gap={2}>
      <Fieldset legend="Режим соединения">
        <Grid minColWidth="12em">
          <Surface border padding="sm"><Radio name={name} value="auto" label="Автоматический" description="Выбирать доступный маршрут" required defaultChecked /></Surface>
          <Surface border padding="sm"><Radio name={name} value="manual" label="Ручной" description="Использовать выбранный маршрут" required /></Surface>
        </Grid>
      </Fieldset>
      <Stack direction="row" gap={2}><Button type="submit">Применить режим</Button><Button type="reset">Сбросить режим</Button></Stack>
      <output aria-label="Сохранённый режим">{saved}</output>
    </Stack>
  </form>;
}

export function CheckboxCardsRecipe() {
  const [saved, setSaved] = useState("");
  return <form onSubmit={(event) => { event.preventDefault(); setSaved(new FormData(event.currentTarget).getAll("protocol").join(",")); }}>
    <Stack gap={2}>
      <Fieldset legend="Разрешённые протоколы"><Grid minColWidth="10em">
        <Surface border padding="sm"><Checkbox name="protocol" value="tcp" label="TCP" defaultChecked /></Surface>
        <Surface border padding="sm"><Checkbox name="protocol" value="udp" label="UDP" /></Surface>
      </Grid></Fieldset>
      <Stack direction="row" gap={2}><Button type="submit">Применить протоколы</Button><Button type="reset">Сбросить протоколы</Button></Stack>
      <output aria-label="Сохранённые протоколы">{saved}</output>
    </Stack>
  </form>;
}

export function ChipGroupRecipe() {
  const [active, setActive] = useState<readonly string[]>([]);
  const items = [{ id: "online", label: "В сети" }, { id: "local", label: "Локальные" }];
  return <Stack gap={2}>
    <Stack direction="row" wrap gap={2} role="group" aria-label="Фильтры маршрутов">
      {items.map((item) => <Button key={item.id} variant="bracket" aria-pressed={active.includes(item.id)}
        onClick={() => setActive((previous) => previous.includes(item.id) ? previous.filter((id) => id !== item.id) : [...previous, item.id])}>{item.label}</Button>)}
    </Stack>
    <output aria-label="Активные фильтры">{active.length ? active.join(",") : "Все маршруты"}</output>
  </Stack>;
}
```

## Checkbox внутри меню

<a id="menu-checkbox-item"></a>
### MenuCheckboxItem

`MenuCheckboxItemRecipe` использует публичный MenuItem `selected`; это native button с `role="menuitemcheckbox"` и `aria-checked`. `closeOnSelect={false}` позволяет переключить несколько настроек за одно открытие. Форма здесь не отправляется; состояние принадлежит приложению.

```tsx
import { useState } from "react";
import { Button, Menu, MenuItem, Stack } from "rootik";

export function MenuCheckboxItemRecipe() {
  const [latency, setLatency] = useState(true), [traffic, setTraffic] = useState(false);
  return <Stack gap={2}>
    <Menu aria-label="Поля таблицы" trigger={(props) => <Button {...props}>Показать колонки</Button>}>
      <MenuItem selected={latency} closeOnSelect={false} onSelect={() => setLatency(!latency)}>Задержка</MenuItem>
      <MenuItem selected={traffic} closeOnSelect={false} onSelect={() => setTraffic(!traffic)}>Трафик</MenuItem>
    </Menu>
    <output aria-label="Видимые колонки">{[latency && "latency", traffic && "traffic"].filter(Boolean).join(",") || "Нет дополнительных колонок"}</output>
  </Stack>;
}
```

Группы 9–20 roadmap завершены. Эти рецепты используют текущие публичные API, но их наличие и прежняя приёмка не заменяют отдельную проверку качества и доступности каждого компонента; она запланирована в [этапе 22](../plans/22-catalogue-quality-audit.md).
