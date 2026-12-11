# Темы, композиция и формы

## Локальная тема

```tsx
import { RootikProvider, Surface, Text, createTheme } from "rootik";

const theme = createTheme({ primary: "oklch(0.75 0.12 240)" }, { mode: "dark" });

export function Workspace() {
  return (
    <RootikProvider theme={theme} clarity="minimal" density="compact" fontSize={16}>
      <Surface material="workspace" padding="md">
        <Text>Локальная тема и масштаб интерфейса</Text>
      </Surface>
    </RootikProvider>
  );
}
```

Встроенные темы: `oneDarkNight` (по умолчанию), `cobaltMonolith`, `obsidianAmber`. `mode="dark" | "light"` переключает схему; `pureBlack` включает OLED-чёрный в dark. `accent` меняет основной акцент с сохранением базового seed. `extractThemeFromImage()` вызывается только в браузере/WebView и требует доступного для canvas изображения.

`clarity="minimal"` отключает атмосферу, градиенты и полупрозрачные поверхности. Системные `prefers-reduced-motion` и `prefers-reduced-transparency` учитываются независимо от явно выбранного rich-режима. `density` принимает `compact`, `default`, `comfortable`. `fontSize={16}` масштабирует интерфейс относительно базовых 13px, значение преобразуется в rem для учёта браузерного масштаба.

Публичные CSS-токены используют префикс `--rk-`: например, `--rk-bg-surface`, `--rk-fg-primary`, `--rk-primary`, `--rk-hairline`. Переопределяйте их через класс/обычный CSS. Все стили библиотеки находятся в `@layer rootik`, поэтому нелayered стили приложения имеют преимущество в каскаде. Для согласованной смены всей палитры используйте Provider; одиночный override не пересчитывает связанные семантические роли.

## Каркас framed и flush

```tsx
import { AppShell, Backdrop, RootikProvider, Stack, Text, TopBar } from "rootik";

export function Shell() {
  return (
    <RootikProvider style={{ height: "100dvh" }}>
      <AppShell
        chrome="framed"
        backdrop={<Backdrop mode="baked" />}
        topBar={<TopBar start={<Text>Rootik workspace</Text>} />}
      >
        <Stack gap={3} style={{ padding: "1em" }}><Text>Рабочая область</Text></Stack>
      </AppShell>
    </RootikProvider>
  );
}
```

`chrome="framed"` создаёт плотный скруглённый монолит внутри оболочки; `flush` стыкует панели от края до края. Навигация (`NavRail`, `BottomBar`) и статус-бар задаются слотами. `TopBar dragRegion` и `WindowControls` подключаются явно для desktop WebView; приложение самостоятельно реализует команды окна.

`Backdrop` поддерживает `animated`, `baked`, `static`, `image`, `off`; для картинки передайте `imageSrc`. Вложенные `Surface` меняют материал по непрозрачной шкале. Правило одного blur сохраняется: blur располагается на оболочке, не на каждой панели.

## Управляемая форма

```tsx
import { useState } from "react";
import { Button, Field, Input, Stack, Switch } from "rootik";

export function ConnectionForm() {
  const [server, setServer] = useState("");
  const [enabled, setEnabled] = useState(false);
  const error = server.length > 0 && !server.includes(".") ? "Укажите домен" : undefined;
  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <Stack gap={3}>
        <Field label="Сервер" htmlFor="server" error={error}>
          <Input id="server" name="server" value={server}
            onChange={(event) => setServer(event.currentTarget.value)}
            invalid={Boolean(error)} aria-describedby={error ? "server-error" : undefined} />
          {error ? <span id="server-error" className="rk-sr-only">{error}</span> : null}
        </Field>
        <Switch name="enabled" label="Подключаться автоматически" checked={enabled} onCheckedChange={setEnabled} />
        <Button type="submit" variant="primary">Сохранить</Button>
      </Stack>
    </form>
  );
}
```

`Field` отвечает за расположение label/description/error; `htmlFor`, `id` и связи описаний задаёт приложение. `Input`, `Textarea`, `Select` используют нативные элементы. `Switch`/`Checkbox` поддерживают управляемое и начальное состояние, `name` для форм. `Button` по умолчанию имеет `type="button"`; для отправки формы укажите `submit`.

`Tabs` можно управлять через `value/onValueChange` или `defaultValue`; без начального значения выбирается первая доступная объявленная вкладка, в том числе при SSR. Если вкладки создаёт отдельный компонент, непрозрачный для дерева `Tabs`, регистрация происходит после mount: для определённой начальной панели передавайте `defaultValue`, а пользовательские ARIA-связи при необходимости задавайте явно. `Accordion` использует массив значений и `type="single" | "multiple"`. Не переключайте один экземпляр с controlled на uncontrolled во время его жизни.
