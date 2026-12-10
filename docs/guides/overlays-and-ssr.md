# Оверлеи, доступность и SSR

## Управляемая модалка и вложенные действия

```tsx
import { useState } from "react";
import { Button, Menu, MenuItem, Modal, Tooltip } from "rootik";

export function Settings() {
  const [open, setOpen] = useState(false);
  return <>
    <Button onClick={() => setOpen(true)}>Настройки</Button>
    <Modal open={open} onOpenChange={setOpen} title="Настройки">
      <Menu trigger={(props) => <Button {...props}>Действия</Button>}>
        <MenuItem onSelect={() => setOpen(false)}>Применить</MenuItem>
      </Menu>
      <Tooltip content="Подробности настройки"><Button>Справка</Button></Tooltip>
    </Modal>
  </>;
}
```

`Modal` и `CommandPalette` используют нативный `<dialog>` через `showModal()`. Передавайте доступное имя (`title` или `aria-label`); `open/onOpenChange` задают управляемое состояние. Поддерживаются закрытие по Escape, нажатие на backdrop и возврат фокуса. Не задавайте CSS, скрывающий открытый диалог вместо изменения `open`.

`Menu` и `Popover` передают trigger props через render-функцию. Применяйте весь объект к поддерживающей `ref` кнопке. Нативные атрибуты панели, в том числе `aria-label`, передаются самому `Popover`. `Tooltip` связывает описание с вложенным фокусируемым элементом; используйте одну понятную кнопку/ссылку, поддерживающую фокус.

Сначала Escape закрывает верхний активный popup/tooltip, затем родительскую модалку. Вложенные оверлеи монтируются внутри активного диалога, сохраняя native top-layer и доступность; общий портал ближайшего Provider остаётся базовой целью. У каждого Provider свои токены и контейнер.

`Portal` — публичный низкоуровневый выход для собственных оверлеев. Без `container` он использует текущую область оверлея и Provider; вне Provider — `document.body`. Явный `container` перекладывает выбор DOM-области, темы, focus и top-layer на приложение. На сервере портал возвращает `null`; не рассчитывайте на HTML портального содержимого в server output.

`CommandPalette hotkey="mod+k"` и `SlashFilter hotkey="/"` включаются явно. По умолчанию глобальных хоткеев нет. Не назначайте несколько конкурирующих команд одной области приложения без определённого владельца.

## Уведомления

Разместите `ToastProvider` внутри нужного `RootikProvider`, вызовите `useToast()` в его потомке. `toast({ title, tone, action, duration })` создаёт уведомление; `dismiss(id)` и `dismissAll()` удаляют его. `duration: 0` оставляет уведомление до закрытия. Таймер приостанавливается при наведении и фокусе внутри; action и закрытие доступны с клавиатуры. Статусы объявляются через live-region роли; не дублируйте одно сообщение отдельным глобальным announcer.

## SSR и клиентская граница

Импорт и server render пакета проверяются без `window`/`document`. Portals монтируются после клиентской готовности; `open=true` синхронизируется с появлением DOM диалога. У сервера и клиента должны совпадать тема и начальное состояние. Не вычисляйте их на сервере из недоступных browser API.

В приложении с React Server Components создайте явную клиентскую границу:

```tsx
"use client";
import type { ReactNode } from "react";
import { RootikProvider } from "rootik";

export function UiProvider({ children }: { children: ReactNode }) {
  return <RootikProvider>{children}</RootikProvider>;
}
```

Интерактивные экраны импортируют Rootik внутри этой границы. CSS подключается из разрешённой вашим framework точки входа. Прямой импорт интерактивного Rootik в Server Component не заявляется; отдельная framework-сборка Next не входит в текущую smoke-проверку. Проверяется React SSR → браузерная hydration фактически упакованного tarball.

## Браузерные требования и границы проверки

Нужны современные browser/WebView с нативным `dialog.showModal`, CSS cascade layers, OKLCH/`color-mix`/relative colors, container queries и CSS `@scope`. Границы [`@scope`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40scope) изолируют правила режимов вложенных Provider. `ResizeObserver` используется для позиционирования и графиков; SVG и Canvas 2D — для телеметрии и атмосферного фона. `text-box` — прогрессивное улучшение с fallback. Темизация из картинки требует canvas и разрешённого чтения пикселей.

На этом этапе автоматизированная матрица запускается в Chromium версии из закреплённого Playwright. Покрываются клавиатура, focus, начальные/вложенные overlays, несколько провайдеров, dark/light, rich/minimal, reduced preferences, крупный шрифт и узкий контейнер. Safari/Firefox, реальные iOS/Android, Tauri/Electron и screen reader на устройстве отдельно не сертифицированы. Для целевого WebView проверяйте его фактическую версию и приложение.

Контракт доступности требует подписей полей/кнопок/диалогов со стороны приложения. Клавиатурные проверки не заменяют полный аудит продукта со screen reader и его контентом.
