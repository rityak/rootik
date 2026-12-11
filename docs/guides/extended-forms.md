# Файлы, даты и диапазоны

Продолжение [форм и выбора](forms-and-selection.md): свободные токены, date-only календарь, период, два числовых порога и native FileList. Все компоненты используют текущие Field/Fieldset, reset/disabled helpers и стили Rootik. Полный пример с FormData, отменой reset и групповым disabled — [Extended Forms Lab](../../src/stories/extended-forms-demo.tsx).

## Нативная форма

```tsx
import { useState } from "react";
import { Button, DatePicker, DateRange, Field, Fieldset, FileDrop, RangeSlider, Stack, TokenField } from "rootik";

export function MaintenanceForm() {
  const [result, setResult] = useState("");
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      setResult([...new FormData(event.currentTarget).entries()].map(([key, value]) =>
        `${key}: ${typeof value === "string" ? value : value.name}`).join("\n"));
    }}>
      <Stack>
        <Fieldset legend="Обслуживание">
          <Field label="Теги">{(binding) => <TokenField {...binding} name="tag" required
            defaultValue={["tcp"]} separators={[","]} duplicateLabel="Тег уже добавлен"
            requiredLabel="Добавьте тег" removeLabel={(tag) => `Удалить ${tag}`} />}</Field>
          <Field label="Дата">{(binding) => <DatePicker {...binding} name="day"
            referenceDate="2026-12-09" defaultValue="2026-12-09" min="2026-01-01" max="2027-12-31"
            locale="ru" openCalendarLabel="Открыть календарь" calendarLabel="Дата обслуживания"
            invalidDateLabel="Введите доступную дату YYYY-MM-DD" clearable clearLabel="Очистить дату" />}</Field>
          <DateRange label="Период" referenceDate="2026-12-09" startName="from" endName="to"
            startLabel="С" endLabel="По" locale="ru" invalidRangeLabel="Укажите полный период по порядку"
            pickerLabels={{ openCalendarLabel: "Календарь", calendarLabel: "Выбор дня" }}
            defaultValue={{ start: "2026-12-01", end: "2026-12-31" }} />
          <RangeSlider label="Порог CPU" lowerLabel="Нижний порог" upperLabel="Верхний порог"
            lowerName="low" upperName="high" min={0} max={100} step={0.5} defaultValue={[10, 80]} />
          <FileDrop name="config" label="Файл конфигурации" accept=".json,application/json"
            maxSize={1000000} rejectedLabel="Файл не подходит" unsupportedLabel="Выберите файл кнопкой" />
        </Fieldset>
        <Button type="submit">Сохранить</Button><Button type="reset">Сбросить</Button>
        <output style={{ whiteSpace: "pre-wrap" }}>{result}</output>
      </Stack>
    </form>
  );
}
```

TokenField принимает свободные строковые tokens: trim, уникальность с учётом регистра, Enter и явные `separators`. `validateToken` возвращает текст отказа; ошибочный query сохраняется. IME composition не завершает токен. Backspace на пустом query переводит фокус к удалению последнего токена; Delete/кнопка удаляют его. FormData содержит повторяющиеся `name` для принятых tokens, query не отправляется. `required` проверяется на фокусируемом input. Controlled value должен передавать нормализованный владельцем список.

DatePicker хранит `string | null` в строгом формате `YYYY-MM-DD`. Это календарный день без времени/таймзоны: год 0001–9999, григорианский календарь, високосность проверяется. `referenceDate` обязателен и задаёт пустой календарь одинаково на сервере и клиенте; implicit today отсутствует. `min`, `max`, `disabledDate` работают для ввода и выбора. `value`/`defaultValue` отделены от редактируемого draft: некорректный/запрещённый ввод остаётся видимым с custom validity, не попадает в hidden form value. Blur/Enter принимают валидный день. Очистка передаёт `null`; required, readOnly и disabled относятся к настоящему input. В controlled режиме принятая value остаётся решением родителя.

DateRange принимает `{ start: string | null, end: string | null }`, отдельные `startName`/`endName` и presets с явными датами. Пустая пара допустима, если required выключен; частичная или обратная пара невалидна. Границы не переставляются автоматически. Каждый валидный день сериализуется независимо; native submit блокируется при ошибке периода. `locale`, `weekStartsOn` и `pickerLabels` настраивают оба календаря. Date-only values не преобразуются в timestamps и не поддерживают open-ended интервалы первой версии.

RangeSlider использует два native range input в fieldset. `[lower, upper]` всегда упорядочен, min/max/step нормализуются, движение одного thumb останавливается у второго. Обе границы используют общий step base; динамические ARIA bounds отражают соседний thumb. Native keyboard и form names сохраняются; равные/обратные/nonfinite bounds дают конечное представление без NaN в CSS. Это числовой интервал, а не календарный диапазон.

Все составные form controls поддерживают native/external form ownership и reset после default action. `preventDefault()` на reset отменяет восстановление. Uncontrolled возвращаются к defaults; controlled сохраняют значение владельца, reset не выдаёт пользовательский change. Native disabled fieldset, включая исключение первого legend, отключает взаимодействие и сериализацию.

## Отдельный календарь

```tsx
import { useState } from "react";
import { Calendar } from "rootik";

export function MaintenanceCalendar() {
  const [day, setDay] = useState<string | null>(null);
  return <Calendar referenceDate="2026-12-09" value={day} onValueChange={setDay}
    locale="ru" weekStartsOn={1} label="Выберите день" previousLabel="Предыдущий месяц"
    nextLabel="Следующий месяц" invalidDataLabel="Проверьте границы календаря"
    min="2026-01-01" max="2027-12-31" />;
}
```

Calendar — доступная сетка с одним tab stop и native кнопками. Arrow перемещают день/неделю, Home/End — границу недели, PageUp/Down — месяц, Shift+PageUp/Down — год, Enter/Space выбирают. Недоступные дни пропускаются с ограниченным поиском; полностью закрытый месяц сохраняет доступ к навигации. `month`/`defaultMonth` принимают `YYYY-MM`, `onMonthChange` запрашивает смену независимо от selected value. Controlled отказ не переводит фокус в несуществующий месяц. Popover DatePicker закрывается по Escape и возвращает фокус в поле.

## Файлы и владение данными

FileDrop сохраняет настоящий `<input type="file">`: ref/`name`/`form`/`required`/`multiple`/`accept` относятся к нему. `onFilesChange` сообщает принятые File; controlled File[] нет, браузерный picker остаётся источником FileList. Файл не читается и не отправляется библиотекой.

Chooser и drop проходят одинаковую проверку `accept`, `maxSize` на файл и `maxFiles`; неподходящая партия отклоняется целиком с `onReject` (`type`, `size`, `count`, `unsupported`) и сохраняет прежний FileList. При drop поддерживаемый браузер назначает input.files через DataTransfer до callback; без этой возможности остаётся обычный picker. UI и FormData не расходятся. Reset очищает выбор. Проверка расширения/MIME удобна для UX; приложение само проверяет содержимое при чтении/обработке.

Пример app-owned импорта JSON с защитой от устаревшего File.text результата есть в [Data Workspace demo](../../src/stories/data-workspace-demo.tsx). Временные object URLs компонент не создаёт. Time/datetime-local по-прежнему доступны через Input; timezone/recurrence и upload manager не входят в этот этап.
