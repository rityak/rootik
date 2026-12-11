# Категории, линии и состояния

## LineChart, AreaChart и общий Legend

```tsx
import { useState } from 'react';
import { Legend, LineChart } from 'rootik';

const series = [
  { id: 'incoming', label: 'Входящие', data: [2, 0, -1, 5], tone: 'accent' as const },
  { id: 'outgoing', label: 'Исходящие', data: [1, null, 3], tone: 'secondary' as const },
];
export function TrafficLines() {
  const [hidden, setHidden] = useState<readonly string[]>([]);
  return <>
    <Legend label="Ряды" items={series} interactive hiddenSeries={hidden} onHiddenSeriesChange={setHidden} />
    <LineChart label="Изменение трафика" series={series} labels={['00:00', '00:01', '00:02', '00:03']}
      hiddenSeries={hidden} showLegend={false} curve="linear" unit="МБ/с" />
  </>;
}
```

LineChart использует отдельный режим общего Cartesian renderer: default linear, auto Y bounds, без area paths и gradient defs. `curve="smooth"` задаёт горизонтально-касательную cubic curve без overshoot, `step` удерживает предыдущее значение до следующего sample. AreaChart сохраняет прежний default smooth/fill/min=0; он также принимает curve/visibility/data-table extensions. Sparkline остаётся отдельной компактной геометрией.

Индексы общие для всех рядов и labels, domain X — максимальная длина. Короткий массив заканчивается на последнем реальном sample. LineChart принимает null/nonfinite как missing; AreaChart сохраняет number[] и использует nonfinite gaps. Пропуски не превращаются в0 и не соединяются линией. Sparse/isolated samples остаются видимыми; одна точка не растягивается в выдуманный ряд. Не скрывайте наличие gaps в данных: поясните их пользователю.

`hiddenSeries/defaultHiddenSeries/onHiddenSeriesChange` управляют видимостью, `legendInteractive` включает кнопки внутри графика. Пустой hidden список показывает все ряды; скрыть все разрешено, восстановить можно через Legend. Цвет назначается до фильтрации, а domain X при скрытии не сдвигается; для стабильного цвета при перестановке input series задавайте tone явно. Дубликаты series IDs показывают invalidDataLabel, пустые данные — emptyLabel. Min/max и formatter работают с конечными числами; extreme и reversed bounds не создают Infinity/NaN geometry.

Legend — native fieldset с list/button rows. Ref/native attrs относятся к fieldset, disabled использует native group semantics; toggles type=button не отправляют форму. Items имеют id/label/value/tone/dashed/marker и optional disabled; value — статическое React-содержимое, не вкладывайте controls в button. Значения NaN/Infinity отображаются как «—». `interactive` по умолчанию false, active button означает видимый ряд (aria-pressed=true); неизвестные hidden IDs визуально не влияют и сохраняются в callback. Пустой Legend не рендерится. Marker line/square/dot позволяет использовать легенду вне графика.

Ref/native attrs LineChart/AreaChart относятся к outer div; `label` именует focusable plot. Pointer и Left/Right/Home/End показывают текущие значения, Escape/blur очищают crosshair. `interactive=false` убирает plot Tab stop и обработку данных. `height` — plot pixels при default font scale; масштаб темы учитывается. Resize/font observers привязаны к реальному DOM и освобождаются при unmount.

LineChart по умолчанию добавляет полную native data table для AT (`showDataTable`); AreaChart включает её только opt-in. Она визуально скрыта внешним контейнером и не расширяет страницу. Caption меняется через dataTableLabel; все labels/values остаются доступны. На SSR используются детерминированные initial geometry/IDs, после hydration измеряется viewport. SVG titles передают одну строку для React19.

## BarChart и BarsList

```tsx
import { BarChart, BarsList } from 'rootik';

const categories = [{ id: 'direct', label: 'Прямой' }, { id: 'proxy', label: 'Прокси' }, { id: 'tunnel', label: 'Туннель' }];
export function RouteComparison() {
  return <>
    <BarChart label="Изменение пропускной способности" categories={categories} orientation="horizontal"
      series={[{ id: 'change', label: 'Изменение', data: [8, -4, 0] }]} unit="МБ/с" />
    <BarsList label="Маршруты по изменению" sort="descending" unit="МБ/с" items={[
      { id: 'direct', label: 'Прямой', value: 8 }, { id: 'proxy', label: 'Прокси', value: -4 },
      { id: 'tunnel', label: 'Туннель', value: null },
    ]} />
  </>;
}
```

BarChart получает stable category IDs/labels и positional series data. Один category slot содержит группу видимых рядов; data после конца categories не учитывается, короткие/пустые slots — missing. Auto bounds включают0; положительные и отрицательные bars идут от общего zero baseline. Ноль рисуется отдельной hairline mark, missing не рисуется. Explicit bounds ограничивают геометрию, фактическое значение сохраняется в HUD/table. Reversed bounds нормализуются. Orientation vertical по умолчанию, horizontal использует numeric X и category Y.

`activeId/defaultActiveId/onActiveIdChange` задают категорию для highlight/HUD. Pointer сопоставляется stable ID; vertical использует Left/Right, horizontal — Up/Down, обе поддерживают Home/End/Escape. Controlled отказ сохраняет принятое состояние. Без active ID легенда показывает последнюю категорию. Visibility/legend props аналогичны LineChart; цвета рядов совпадают. Native data table включена по умолчанию и содержит полные category labels/values. У невидимых/пустых slots нет подставленных нулей. `interactive=false` сохраняет заданную категорию, не отправляет pointer/blur changes и убирает Tab stop.

BarsList — native ul с текстом и proportional tracks. Ref/attrs относятся к ul. Auto signed domain включает0, explicit min/max ограничивают tracks. Sort none/ascending/descending создаёт отдельный view, не меняет input arrays; equal values сохраняют входной порядок, missing располагаются в конце. Виден реальный0, unavailable value — «—» без fill. Optional onItemActivate делает строки native buttons, disabled item выключает действие; иначе строки статичны. Labels/descriptions/values могут переноситься и не полагаются только на длину/цвет полосы.

## Tracker: app-owned история

```tsx
import { Legend, Tracker } from 'rootik';

export function AvailabilityHistory() {
  return <>
    <Legend label="Состояния" items={[
      { id: 'ok', label: 'Доступен', tone: 'success', marker: 'square' },
      { id: 'bad', label: 'Ошибка', tone: 'danger', marker: 'square' },
    ]} />
    <Tracker label="Доступность по дням" items={[
      { id: 'mon', label: 'Понедельник', status: 'Доступен', tone: 'success' },
      { id: 'tue', label: 'Вторник', status: 'Технические работы', tone: 'warning' },
      { id: 'wed', label: 'Среда', status: 'Нет измерения', tone: 'muted' },
      { id: 'thu', label: 'Четверг', status: 'Ошибка', tone: 'danger' },
    ]} />
  </>;
}
```

Tracker показывает named intervals с обязательным status text и optional tone/marker/disabled. Нативные кнопки нужны для inspection; onItemActivate добавляет действие приложения. Default glyph различает success/warning/danger/muted, status остаётся полным accessible name/HUD. Цвет не является единственным носителем смысла. Длинный custom marker ограничен размером ячейки; полный status доступен отдельно.

Используется существующий Toolbar roving: один Tab stop, Left/Right/Home/End, RTL и disabled/removal repair. Keyboard focus обновляет HUD независимо от старого hover. Ref/native attrs относятся к toolbar div; orientation/loop можно задать как в Toolbar. Все интервалы остаются app-owned данными, компонент не запускает clock/transport. Empty/duplicate IDs имеют явные сообщения.

Все новые визуализации статичны в minimal/reduced modes, используют текущие semantic tones и rootik CSS без нового blur или runtime dependencies. Следующие семейства уже реализованы: [состав и цели](composition-and-targets.md), [распределения и матрицы](distributions-and-matrices.md).
