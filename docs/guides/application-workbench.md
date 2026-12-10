# Рабочие области приложения

Этап 7 добавляет 20 компонентов в ядро. Они используют текущие темы, масштаб шрифта и поверхности; новых runtime-зависимостей нет. Все подписи служебных действий можно локализовать через props. Полная интерактивная композиция — [Application Workbench Lab](../../src/stories/application-workbench.stories.tsx).

## Состояния данных и загрузка

`Spinner` без `label` декоративный; именованный объявляет статус. `Progress` — native progress, `ProgressRing` — SVG с progressbar semantics. `value={undefined}` / `null` / нечисловое значение означают неопределённый прогресс; конечное значение ограничивается диапазоном `0…max`. Некорректный max заменяется на 100. Задайте имя через label, ARIA или HTML label для native Progress.

`Meter` использует native meter для квоты, уровня или температуры. Он принимает min/max/low/high/optimum, нормализует конечные границы и значение. Это измерение, а не ход выполнения задачи. `Skeleton` — декоративные строки, можно задать lines/width/height. Движение Spinner/Progress/Skeleton отключено в minimal и при reduced motion/transparency; смысл загрузки остаётся доступен.

`DataState` принимает явный status: loading/error/empty/ready. Запросами и кэшем владеет приложение; onRetry только сообщает о повторной попытке. Children-функция вычисляется исключительно в ready. loadingContent и emptyContent позволяют заменить стандартные Skeleton/EmptyState; errorTitle/error/retryLabel настраивают Callout.

```tsx
import { BusyOverlay, DataState, Meter, Progress, Spinner, Text } from "rootik";
import type { DataStatus } from "rootik";

export function Jobs({ status, busy, retry }: {
  status: DataStatus; busy: boolean; retry: () => void;
}) {
  return <>
    <Spinner label="Подключение" />
    <Progress label="Обработано" value={64} max={100} />
    <Meter label="Квота" value={38} min={0} max={100} tone="success" />
    <BusyOverlay busy={busy} label="Обновление заданий">
      <DataState status={status} error="Узел недоступен" onRetry={retry}
        loadingLabel="Загрузка заданий" errorTitle="Ошибка загрузки"
        emptyTitle="Нет заданий" retryLabel="Повторить">
        {() => <Text>Результаты запроса</Text>}
      </DataState>
    </BusyOverlay>
  </>;
}
```

`BusyOverlay` сохраняет дочерний DOM и данные полей при обновлении, выставляет aria-busy и native inert. Кнопку отмены/повторного запуска размещайте снаружи блокируемой области. Локальный PortalScope удерживает floating overlays в этой области; их обработчики Escape/hotkeys игнорируют inert-слои. Native modal dialog сохраняет браузерное исключение из ancestor inert. Явный `Portal container` выбирает другую DOM-область по решению приложения и выходит за локальную блокировку. BusyOverlay не приостанавливает запросы и таймеры приложения.

## Навигация и боковая панель

`Breadcrumbs` — nav/ol, items имеют стабильные id, label и опциональный href. Последний пункт получает aria-current=page; separator декоративный. `Pagination` управляется page/onPageChange, использует страницы от 1 до pageCount и ограниченное число соседних кнопок. pageCount=0 скрывает навигацию. getPageHref включает реальные ссылки: callback перехватывает обычный primary click, modified/middle clicks сохраняют поведение браузера. Без callback ссылки работают как обычная навигация.

`Stepper` — ol шагов с id/label/description/disabled/status. activeStep — индекс от 0. Без onStepChange это статический список; с callback — нативные кнопки с обычным Tab/Enter/Space. В узком контейнере горизонтальная цепочка переходит в вертикальную. Он не валидирует форму и не переключает содержимое самостоятельно. Status complete/error/pending и текущий шаг объявляются текстом; completedLabel/currentLabel/pendingLabel/errorLabel доступны для перевода.

`Drawer` наследует контракт Modal: open/onOpenChange, title/description/footer, ref на native dialog, closeLabel и backdrop behavior. side задаёт left/right/top/bottom. Для боковых панелей size — sm/md/lg; верхняя/нижняя занимают ширину viewport. Body прокручивается отдельно, footer остаётся доступен. Порталы вложенных Menu/Combobox сохраняют dialog top-layer и тему; SSR не выводит portal DOM, initial open монтируется после hydration.

```tsx
import { useState } from "react";
import { Breadcrumbs, Button, Drawer, Field, Input, Pagination, Stepper } from "rootik";

export function WorkspaceNavigation() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  return <>
    <Breadcrumbs label="Разделы" items={[
      { id: "home", label: "Rootik", href: "/" }, { id: "jobs", label: "Задания" },
    ]} />
    <Pagination label="Страницы" page={page} pageCount={10} onPageChange={setPage}
      getPageHref={(next) => `?page=${next}`} previousLabel="Назад" nextLabel="Далее"
      getPageLabel={(next) => `Страница ${next}`} />
    <Button onClick={() => setOpen(true)}>Настройки</Button>
    <Drawer open={open} onOpenChange={setOpen} side="right" title="Настройки" closeLabel="Закрыть">
      <Stepper label="Шаги" activeStep={step} onStepChange={setStep} steps={[
        { id: "address", label: "Адрес" }, { id: "access", label: "Доступ" },
      ]} />
      <Field label="Адрес">{(field) => <Input {...field} name="host" />}</Field>
    </Drawer>
  </>;
}
```

## Действия, поля и текст

`ButtonGroup` и `InputGroup` объединяют смежные границы, принимают native div props/ref и доступное имя. ButtonGroup поддерживает orientation; порядок Tab остаётся обычным. InputAddon — декоративный span, он не создаёт label и не сериализуется. У каждого настоящего поля сохраняются собственные label/name/value/validation; для группы формы с legend/disabled используйте Fieldset.

`SplitButton` сохраняет props/ref основного Button и получает menu/menuLabel/groupLabel. Дополнительная кнопка открывает существующий Menu, поддерживает его клавиатуру/Escape. disabled/loading и native disabled Fieldset блокируют оба действия. Основной type по умолчанию button; для отправки формы явно задайте submit.

`CopyButton` копирует value через Clipboard API по клику. Реальный успех вызывает onCopied(value), ошибка — onCopyError(error); copiedLabel/errorLabel/copyingLabel и resetDelay управляют обратной связью. Native onCopy остаётся DOM-событием. Pending отключает кнопку, status объявляет результат. Смена value/unmount отменяет влияние старых promise/timer на UI и callbacks; уже начатая операция Clipboard не отменяется. Clipboard API требует поддержки и разрешения браузера, ошибки показываются в кнопке.

`PasswordInput` — обычный Input с reveal-кнопкой. name/value/defaultValue/autocomplete/ref относятся к реальному input; пароль не дублируется в отдельном состоянии. revealed/defaultRevealed/onRevealedChange управляют видимостью, showLabel/hideLabel — подписью. Переключение сохраняет выделение и фокус. Native reset восстанавливает uncontrolled reveal/defaultValue, controlled значения остаются у владельца; отменённый reset ничего не меняет.

`Highlight` принимает text и literal query или массив query, выделяет нечувствительные к регистру совпадения. Metacharacters экранированы, совпадения длинных строк имеют приоритет; результат — безопасные React text/mark. `Truncate` оставляет полную строку в DOM, добавляет ellipsis и включает Tooltip/keyboard focus только при измеренном overflow. Изменения размера, текста и загрузки шрифтов учитываются; сервер отдаёт полный текст без измерений. `Timeline` — ol/li событий с id/title/description/time/dateTime, опциональными current/tone/statusLabel. Даты и текстовые статусы задаёт приложение, цвет не заменяет смысл.

```tsx
import {
  Button, ButtonGroup, CopyButton, Field, Highlight, Input, InputAddon, InputGroup,
  MenuItem, PasswordInput, ProgressRing, SplitButton, Timeline, Truncate,
} from "rootik";

export function ConnectionTools() {
  return <>
    <ButtonGroup aria-label="Действия">
      <Button>Проверить</Button><Button>Обновить</Button>
    </ButtonGroup>
    <SplitButton menuLabel="Другие действия" groupLabel="Подключение"
      menu={<MenuItem>Дублировать</MenuItem>}>Подключить</SplitButton>
    <CopyButton value="rootik://east" copiedLabel="Скопировано" errorLabel="Ошибка копирования">
      Копировать адрес
    </CopyButton>
    <Field label="Сервер" htmlFor="tools-host">
      <InputGroup aria-label="Адрес сервера"><InputAddon>https://</InputAddon><Input id="tools-host" name="host" /></InputGroup>
    </Field>
    <Field label="Пароль">{(field) => <PasswordInput {...field} name="password" showLabel="Показать" hideLabel="Скрыть" />}</Field>
    <ProgressRing label="Прогресс" value={64}>64%</ProgressRing>
    <Highlight text="Маршрут через East" query="East" />
    <div style={{ maxWidth: "18em" }}><Truncate text="Длинный путь конфигурации /var/lib/rootik/workspaces/east/routes.json" /></div>
    <Timeline aria-label="История" items={[
      { id: "created", title: "Создано", time: "Вчера", dateTime: "2026-12-08", statusLabel: "Завершено", tone: "success" },
      { id: "sync", title: "Синхронизация", current: true, description: "Передача маршрутов", statusLabel: "Выполняется" },
    ]} />
  </>;
}
```
