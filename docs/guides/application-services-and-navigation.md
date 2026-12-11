# Сервисы приложения и навигация

## MasterDetail: список и детали

```tsx
import { useState } from 'react';
import { Button, Input, MasterDetail } from 'rootik';

export function ResourceWorkspace() {
  const [detailOpen, setDetailOpen] = useState(false);
  const [name, setName] = useState('Alpha');
  return <div style={{ height: '24em', display: 'flex', minWidth: 0 }}>
    <MasterDetail masterLabel="Ресурсы" detailLabel="Параметры ресурса"
      detailOpen={detailOpen} onDetailOpenChange={setDetailOpen} backLabel="К списку" resizable
      master={<>{['Alpha', 'Beta'].map(item => <Button key={item} onClick={() => {
        setName(item); setDetailOpen(true);
      }}>{item}</Button>)}</>}
      detail={<><h3>{name}</h3><Input aria-label="Заметка" /></>} />
  </div>;
}
```

Desktop использует SplitPane со всеми size/min/max/resizable контрактами. При ширине контейнера ≤ compactAt (default680px) показывается master или detail по detailOpen/defaultDetailOpen. Back вызывает onDetailOpenChange(false), controlled владелец может отклонить переход. Desktop показывает обе панели; приложение само задаёт содержимое без выбора.

Обе панели остаются смонтированными: draft и локальные состояния сохраняются. Скрытая панель исключена через hidden/inert, а PortalScope удерживает её popup ownership. При переходе фокус возвращается к последнему доступному control нужной панели, иначе к самой именованной section. Если пользователь уже переместил фокус вне workspace, внешний переход его не перехватывает. Открытый или монтирующийся native Modal удерживает свою панель до закрытия, затем применяется текущий выбор владельца. Одновременный mount Modal и переход панели восстанавливает native начальный focus после показа.

Ref/native attrs/className/style относятся к корневому div SplitPane. Compact breakpoint измеряется после mount; SSR и первый hydration render детерминированно содержат обе панели. Детали не размонтируются при Back; задавайте React key внутри detail только если приложение хочет сбросить их при смене ресурса.

## ConfirmHost и useConfirm

```tsx
import { useEffect, useRef, useState } from 'react';
import { Button, ConfirmHost, useConfirm } from 'rootik';

function RenameProfile() {
  const service = useConfirm();
  const owner = useRef<AbortController | null>(null);
  const [name, setName] = useState('Рабочий');
  useEffect(() => {
    const controller = new AbortController(); owner.current = controller;
    return () => controller.abort();
  }, []);
  return <Button onClick={async () => {
    const controller = owner.current;
    if (!controller) return;
    const next = await service.prompt({ title: 'Переименовать профиль', label: 'Имя',
      defaultValue: name, required: true, signal: controller.signal,
      validate: value => value.trim() ? null : 'Введите имя',
    });
    if (!controller.signal.aborted && next !== null) setName(next);
  }}>{name}</Button>;
}
export function ProfileActions() {
  return <ConfirmHost confirmLabel="Применить" cancelLabel="Отмена" promptLabel="Значение">
    <RenameProfile />
  </ConfirmHost>;
}
```

`useConfirm` работает внутри ближайшего ConfirmHost. `confirm(options)` возвращает boolean; `prompt(options)` — string или null. Пустая строка является принятым значением optional prompt, null означает отмену. Вызовы образуют локальную FIFO очередь; разные hosts не делят её. Нет глобального singleton и fallback на window.confirm/prompt. Host ставьте внутри нужного RootikProvider/Modal, чтобы очередь наследовала его оформление и портал.

Confirm показывает alertdialog; `tone: 'danger'` первоначально фокусирует Cancel, обычный confirm — принятие. Escape/backdrop/Cancel возвращают false/null. `cancelAll()` отменяет активный и ожидающие запросы. `signal` отменяет отдельный запрос, в том числе ещё не показанный. Unmount host завершает очередь отменой после проверки StrictMode replay. Вызов сохранённого service после окончательного удаления host также возвращает отмену. На SSR новые requests не показываются и отменяются; существующие DOM порталы отсутствуют.

Prompt использует настоящую форму, Field/Input и required. `validate(value, signal)` возвращает сообщение, null/undefined или Promise с таким результатом. Pending submit не дублирует принятие; Cancel и редактирование остаются доступны. Изменение ввода, закрытие/abort инвалидируют старую validation и abort её signal; late result не меняет следующий диалог. Ошибка Promise показывает validationErrorLabel host. Отмена внешней операции остаётся ответственностью validate: signal является запросом на остановку, а stale guard работает даже при его игнорировании. Продолжение после await и бизнес-действие принадлежат вызывающему приложению.

## Справка и оглавление

```tsx
import { useState } from 'react';
import { Button, Heading, ShortcutsSheet, TableOfContents } from 'rootik';

export function DocumentWorkspace() {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [help, setHelp] = useState(false);
  return <>
    <Button onClick={() => setHelp(true)}>Клавиатура</Button>
    <ShortcutsSheet title="Сочетания" open={help} onOpenChange={setHelp} groups={[
      { id: 'editor', label: 'Редактор', items: [{ id: 'save', label: 'Сохранить', keys: ['Ctrl', 'S'] }] },
    ]} />
    <TableOfContents label="Разделы" scrollContainer={root} offset={12} items={[
      { id: 'guide-start', label: 'Начало' }, { id: 'guide-settings', label: 'Настройки', level: 2 },
    ]} />
    <article ref={setRoot} style={{ maxHeight: '20em', overflow: 'auto' }}>
      <section style={{ minHeight: '24em' }}><Heading id="guide-start" level={2}>Начало</Heading></section>
      <section style={{ minHeight: '24em' }}><Heading id="guide-settings" level={2}>Настройки</Heading></section>
    </article>
  </>;
}
```

ShortcutsSheet — управляемый Modal с группами и статическими Kbd. Он показывает справку, регистрацию shortcuts выполняет приложение. IDs групп уникальны, IDs items уникальны по всему sheet. Literal поиск учитывает group/label/description/keys; searchable=false убирает его. Close очищает query для следующего открытия. Empty и invalid labels настраиваются. Native attrs/ref относятся к dialog, остальные Modal props сохраняются. Не вкладывайте интерактивный content в labels: контракт строковый.

TableOfContents получает явные IDs реальных заголовков; они должны быть уникальны во всём документе. Links содержат настоящие encoded fragment href, включая Unicode/пробелы. Plain click на найденный target фокусирует его, выравнивает offset и обновляет fragment/history. Ctrl/Meta/Shift/Alt/middle clicks сохраняют поведение native ссылки; onNavigate может отменить собственную обработку через preventDefault. Отсутствующий target оставляет native href, дублирующиеся item IDs показывают ошибку вместо неоднозначных links.

Без scrollContainer используется document. Scroll-spy по умолчанию true; scroll/resize/content changes объединяются одним RAF, observers/listeners освобождаются при unmount. level1–6 задаёт визуальный отступ. `activeId/defaultActiveId/onActiveIdChange` управляют принятой active location; controlled rejection сохраняет aria-current владельца, хотя переход уже произошёл. Прямой hash и history back/forward учитываются. Существующий heading tabindex сохраняется; временный tabindex=-1 удаляется при blur/unmount TOC. Ref/native attrs относятся к nav. SSR active начинается с defaultActiveId или первого item; после mount уточняется по реальным target positions.
