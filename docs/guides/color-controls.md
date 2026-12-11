# Цвет и именованные палитры

ColorPicker редактирует `ColorValue`: `{ l, c, h, alpha }`, где L и alpha — от 0 до 1, C — от 0 до 0.37, H — градусы. Конечные числовые props нормализуются в эти пределы; NaN/Infinity остаются ошибкой. `null` означает отсутствие цвета, `alpha: 0` — выбранный полностью прозрачный цвет.

## Поле цвета и native форма

```tsx
import { Button, ColorPicker, Field } from 'rootik';

export function AccentSettings() {
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      const color = new FormData(event.currentTarget).get('accent');
      console.log(color);
    }}>
      <Field label="Цвет акцента" required>
        {(binding) => <ColorPicker {...binding} name="accent" required clearable
          defaultValue={{ l: 0.7, c: 0.1, h: 240, alpha: 0.4 }} />}
      </Field>
      <Button type="submit">Сохранить</Button>
      <Button type="reset">Сбросить</Button>
    </form>
  );
}
```

Форма получает один canonical CSS OKLCH цвет: `oklch(0.7 0.1 240 / 0.4)`. Каналы и текстовый draft не добавляют полей. `ref`, `id`, `className`, `style` и native input events относятся к текстовому input; внешняя форма задаётся через `form`. `required`, disabled Fieldset, исключение первого legend, readOnly и отменённый reset сохраняют native поведение. Reset восстанавливает defaultValue без пользовательского callback; controlled значение остаётся у владельца.

Текст принимает только hex 3/4/6/8 цифр, rgb/rgba (числа или проценты, comma либо space/slash), oklch (L fraction/percent, C число/percent, H degree/turn/radian) и `transparent`. Именованные цвета, переменные CSS и остальные color spaces не поддерживаются. Enter или blur применяет валидный текст; ошибочный ввод остаётся видимым и блокирует отправку без подстановки цвета темы. Escape возвращает принятый цвет до закрытия родительского диалога. Пустой канал или выход за пределы сохраняет локальную ошибку соответствующего NumberInput.

Нативный chooser открывается через preview и использует системный интерфейс браузера. Он редактирует sRGB-проекцию и сохраняет текущую alpha; простое отображение проекции не меняет исходный OKLCH. Вне gamut preview может отличаться от исходных координат. Preview прозрачности использует статическую геометрию и доступен в minimal. Поведение системного окна зависит от браузера/ОС; inline текст/каналы/alpha доступны независимо от него.

## Палитра и controlled редактор

```tsx
import { useState } from 'react';
import { ColorPicker, ColorSwatches, type ColorValue } from 'rootik';

const options = [
  { value: 'blue', label: 'Синий', color: { l: 0.7, c: 0.1, h: 240, alpha: 1 } },
  { value: 'transparent', label: 'Прозрачный', color: { l: 0.7, c: 0.1, h: 240, alpha: 0 } },
] as const;

export function PaletteEditor() {
  const [preset, setPreset] = useState<string | null>('blue');
  const [color, setColor] = useState<ColorValue | null>(options[0].color);
  return <>
    <ColorSwatches name="preset" label="Палитра" options={options} value={preset}
      onValueChange={(id) => { setPreset(id); setColor(options.find((row) => row.value === id)?.color ?? null); }} />
    <ColorPicker aria-label="Свой цвет" value={color}
      onValueChange={(next) => { setPreset(null); setColor(next); }} clearable />
  </>;
}
```

ColorSwatches отправляет ID, а не CSS цвет. Это native RadioGroup: name обязателен, клавиши и checked работают независимо от одинаковых цветов; label обязателен для понятной палитры. Ref относится к fieldset. `renderOption` меняет статическое содержимое, не должен добавлять интерактивные controls внутрь radio label.

IDs должны быть уникальны; при дубликатах группа показывает ошибку вместо неоднозначных options. Некорректный цвет отключает конкретный вариант без fallback. Required требует существующий доступный выбранный вариант; удалённый или disabled выбранный ID не удовлетворяет проверке. Пустая required палитра показывает недоступный для выбора native validation control с сообщением, пока приложение не загрузит варианты. Обычная пустая палитра показывает emptyLabel. Подписи chooser, каналов, ошибок и пустого списка настраиваются props; интерфейс приложения отвечает за перевод.
