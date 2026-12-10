# Время, длинное содержимое и уведомления

## Timer: elapsed и обратный отсчёт

```tsx
import { useState } from 'react';
import { Button, Timer } from 'rootik';

export function SessionClock({ referenceTime }: { referenceTime: number }) {
  const [running, setRunning] = useState(false);
  const [reset, setReset] = useState(0);
  const [finished, setFinished] = useState(false);
  return <>
    <Timer aria-label="Осталось времени" referenceTime={referenceTime} duration={60_000}
      running={running} resetKey={reset} onEnd={() => setFinished(true)} />
    <Button onClick={() => setRunning(!running)}>{running ? 'Пауза' : 'Старт'}</Button>
    <Button onClick={() => { setReset(n => n + 1); setFinished(false); }}>Сбросить</Button>
    {finished && <span role="status">Время завершено</span>}
  </>;
}
```

`referenceTime` — epoch milliseconds, полученные вместе с `initialElapsed` (по умолчанию 0). Сервер и первый клиентский render должны получить одинаковые числа. `running` по умолчанию false; при первом running=true таймер учитывает время с referenceTime. Если старт происходит после паузы, отсчёт возобновляется с текущего момента. `duration` задаёт countdown в миллисекундах; без него Timer показывает elapsed. Числа должны быть конечными, в пределах Number.MAX_SAFE_INTEGER; duration/initialElapsed неотрицательны. Невалидные данные показывают invalidLabel без запуска часов.

Пауза сохраняет миллисекунды между ticks. Изменение referenceTime/initialElapsed/duration/resetKey начинает новое поколение; reconfigure после mount начинает его сейчас. `onEnd` срабатывает один раз на поколение после фактического запуска, в том числе для нулевой длительности; pause/resume завершённого таймера не запускает callback повторно. Reset/reconfigure/unmount не оставляют отложенных завершений. Транспорт и достоверное бизнес-время остаются приложению.

Один clock на Document используется совместно с RelativeTime. Ticks происходят раз в секунду и приостанавливаются в скрытой вкладке; при возврате учитывается реальное время, затем вызывается актуальный onEnd. После последнего подписчика listeners/interval освобождаются. Это часы отображения с точностью обновления до секунды. По умолчанию aria-live="off": для объявления завершения используйте отдельное сообщение приложения. `format(milliseconds, direction)` меняет отображение. Стандартный elapsed округляется вниз, countdown — вверх; после часа формат включает часы.

Native attrs/ref относятся к output, который не добавляет successful field в FormData.

## Spoiler и Indicator

```tsx
import { Button, Indicator, Input, Spoiler } from 'rootik';

export function ReleaseSummary() {
  return <>
    <Indicator count={137} max={99} label="137 непрочитанных уведомлений" placement="top-end">
      <Button>Уведомления</Button>
    </Indicator>
    <Spoiler maxHeight="6em" showLabel="Читать полностью" hideLabel="Свернуть">
      <p>{'Подробное описание изменений и совместимости. '.repeat(30)}</p>
      <Input aria-label="Заметка к выпуску" />
    </Spoiler>
  </>;
}
```

Spoiler ограничивает визуальную высоту фактического содержимого. `maxHeight` — неотрицательная CSS length, число означает pixels; default 8em масштабируется со шрифтом. Toggle исчезает, когда содержимое помещается. Resize, font loading и изменение содержимого запускают новое измерение. Children остаются в одном DOM экземпляре и сохраняют local state; полный текст доступен screen readers и при visual clamp. Без JavaScript SSR сразу содержит viewport, содержимое и toggle; после hydration уточняется overflow.

`expanded/defaultExpanded/onExpandedChange` управляют предпочтением раскрытия. Фокус внутри временно удерживает фактическое раскрытие, даже если controlled владелец отклонил запрос или свернул область. При выходе фокуса снова применяется предпочтение. Это предотвращает обрезку активного поля и обеспечивает движение Tab/Shift+Tab без ловушки. Local PortalScope удерживает Menu/Modal внутри соответствующей области. Внешние native attrs/ref/className/style относятся к div wrapper.

Indicator размещает Badge или `dot` поверх единственного ребёнка/содержимого, не клонируя и не меняя его focus/click. Обязательная `label` описывает полное значение для AT, даже если видимое число ограничено max (default99). `count` должен быть конечным и неотрицательным, дробь отбрасывается; invalid count скрывает счётчик. Ноль скрыт до showZero. Dot независим от count; `visible={false}` скрывает только marker, native hidden скрывает весь wrapper. `tone` использует текущую палитру; marker не перехватывает pointer и не создаёт tab stop.

Четыре placement — top/bottom со start/end; горизонтальное размещение зеркалится в RTL. `overlap="circle"` смещает marker внутрь круглой геометрии, default rectangle ставит на угол. Wrapper — inline span, ref/native attrs относятся к нему. Для сложного ребёнка допустимо несколько элементов, но anchor вычисляется относительно общей геометрии wrapper. Minimal/reduced modes используют статическую геометрию, без gradient/blur/пульсации.
