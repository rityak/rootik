# Формы и выбор

Rootik использует обычный HTML `form` и нативные контролы. `Field` связывает доступное имя и сообщение с одним полем; `Fieldset` объединяет поля, `RadioGroup`/`CheckboxGroup` — варианты выбора. `Combobox` и `MultiSelect` отделяют поисковый текст от выбранных значений.

## Полная форма

```tsx
import { useState } from "react";
import {
  Button, CheckboxGroup, Combobox, Field, Fieldset, Input, MultiSelect,
  NumberInput, RadioGroup, Stack,
} from "rootik";

const profiles = [
  { value: "auto", label: "Автоматический профиль" },
  { value: "backup", label: "Резервный профиль", description: "Запасной сервер" },
];

export function ConnectionForm() {
  const [submitted, setSubmitted] = useState<[string, FormDataEntryValue][]>([]);
  return <form onSubmit={(event) => {
    event.preventDefault();
    setSubmitted([...new FormData(event.currentTarget).entries()]);
  }}>
    <Stack gap={4}>
      <Fieldset legend="Соединение" description="Параметры локального клиента">
        <Field label="Адрес сервера" required description="Имя хоста без протокола">
          {(field) => <Input {...field} name="server" defaultValue="localhost" />}
        </Field>
        <Field label="Порт" required>
          {(field) => <NumberInput {...field} name="port" defaultValue={8080} min={1} max={65535}
            incrementLabel="Увеличить порт" decrementLabel="Уменьшить порт" />}
        </Field>
        <RadioGroup name="route" label="Маршрут" defaultValue="auto" required options={[
          { value: "auto", label: "Автоматически" },
          { value: "direct", label: "Прямое соединение" },
        ]} />
        <CheckboxGroup name="protocol" label="Протоколы" defaultValue={["tcp"]} required options={[
          { value: "tcp", label: "TCP" }, { value: "udp", label: "UDP" },
        ]} />
        <Field label="Профиль" required>
          {(field) => <Combobox {...field} name="profile" options={profiles} defaultValue="auto"
            toggleLabel="Открыть профили" clearLabel="Очистить профиль" optionsLabel="Профили"
            emptyText="Профилей не найдено" requiredMessage="Выберите профиль" />}
        </Field>
        <Field label="Группы маршрутизации">
          {(field) => <MultiSelect {...field} name="group" options={[
            { value: "work", label: "Рабочие" }, { value: "personal", label: "Личные" },
          ]} selectedValuesLabel="Выбранные группы" optionsLabel="Группы"
            removeLabel={(label) => `Убрать ${label}`} clearLabel="Очистить группы" toggleLabel="Открыть группы" />}
        </Field>
      </Fieldset>
      <Stack direction="row" wrap gap={2}>
        <Button type="submit" variant="primary">Сохранить</Button>
        <Button type="reset">Сбросить</Button>
      </Stack>
      <output>{JSON.stringify(submitted)}</output>
    </Stack>
  </form>;
}
```

Оборачивайте экран в RootikProvider и подключайте CSS, как в [quickstart](../../README.md#consumer). Для native radio keyboard-группировки `RadioGroup` требует общий `name`. `CheckboxGroup` отправляет повторяющиеся name/value. Недоступные поля/варианты исключаются из FormData; выбранные disabled-значения сохраняются в состоянии и не меняются select-all рецептом.

## Подписи, сообщения и группы

У `Field` два способа использования:

- Обычные `children` и `htmlFor` сохраняют явную ручную связь, как в предыдущих версиях reload.
- Функция в `children` получает `FieldControlProps`. Передайте весь объект в Input, Textarea, Select, NumberInput, Combobox или MultiSelect. Дополнительные ID описаний можно передать в `controlDescribedBy`; повторяющиеся ID объединяются.

`error` заменяет `description`, включает `aria-invalid` и связывает поле с видимым сообщением. Когда ошибка исчезает, описание возвращается. Field генерирует стабильные ID через `useId`; `htmlFor` задаёт собственный ID control. Если вы меняете возвращённые `id`/ARIA props, согласуйте соответствующие связи самостоятельно.

HTML label связывается с реальным labelable input, а не с внешним div picker. Группы именуются через `RadioGroup label`, `CheckboxGroup label` либо `Fieldset legend`; не оборачивайте целую группу в Field с htmlFor на fieldset. `Fieldset disabled` сохраняет нативное исключение для первого legend и отключает остальные поля, popup, очистку и удаление меток.

`Radio` можно использовать отдельно как нативный input type=radio с `name`, `value`, `checked/defaultChecked`, label/description. Для полного группового контракта используйте RadioGroup. `required` у CheckboxGroup означает хотя бы один доступный выбранный вариант. Если все варианты отключены, группа не блокирует форму.

## Числовой ввод

`NumberInput` принимает `number | null` в value/defaultValue и сообщает число/null через onValueChange. Очистка даёт null. Во время незавершённого native badInput, например «-», новое числовое значение не отправляется; текст/ошибка сохраняются и после blur. NaN и Infinity не отправляются.

Min/max/step/required используют native validity. Ручной ввод 11 при max=10 остаётся видимой ошибкой; автоматического clamp на каждой клавише нет. Кнопки шага используют native stepUp/stepDown. Единица задаётся `unit`; `hideStepper` скрывает дополнительные кнопки. Native onChange/onBlur/ref доступны отдельно. Произвольный locale-format и собственный парсер денежных значений не входят в контракт.

## Выбор и запрос — разные состояния

`SelectionOption<T>` имеет строковые value и label, необязательные description/icon/disabled. `renderOption` позволяет оформить статическое содержимое строки; фокус и действия остаются у picker. У Combobox `value` — T/null, у MultiSelect — массив уникальных T. Событие выбора — `onValueChange`.

`query/onQueryChange` управляют текстом поиска, `open/onOpenChange` — popup. Каждая пара может быть controlled или uncontrolled независимо. Фокус в input открывает список; выбранное значение сохраняется во время поиска. Escape закрывает список и сбрасывает запрос, не очищая выбор. После закрытия Combobox показывает label выбранного значения. В controlled-режиме приложение принимает или отклоняет изменения.

ArrowUp/Down перемещают active option, Enter выбирает его (либо первый совпавший вариант при непустом запросе). Tab продолжает обход формы. Клавиши редактирования и IME сохраняют нативное поведение. В MultiSelect Backspace/ArrowLeft при пустом query переводит фокус на последнюю доступную метку, Delete/Backspace удаляет её; стрелки обходят метки, Escape возвращает фокус в input и закрывает список.

MultiSelect применяет выбор сразу и держит список открытым. Свободные теги и отложенные Apply/Cancel-фильтры — отдельные сценарии. Временно отсутствующее в options выбранное value сохраняется; `getValueLabel` задаёт его отображение. По умолчанию fallback — само value.

## Данные приложения и async options

Компоненты принимают options/loading/error и не выполняют сетевые запросы. `filter={false}` отключает внутреннюю фильтрацию для уже отфильтрованных сервером результатов. Приложение отменяет старые запросы и хранит выбранные значения независимо от текущей выдачи.

```tsx
import { useEffect, useState } from "react";
import { Combobox, Field, type SelectionOption } from "rootik";

type LoadProfiles = (query: string, signal: AbortSignal) => Promise<readonly SelectionOption[]>;

export function ProfileSearch({ loadProfiles }: { loadProfiles: LoadProfiles }) {
  const [value, setValue] = useState<string | null>(null);
  const [selectedLabel, setSelectedLabel] = useState("");
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<readonly SelectionOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void loadProfiles(query, controller.signal).then((next) => {
      if (!controller.signal.aborted) setOptions(next);
    }).catch(() => {
      if (!controller.signal.aborted) setError("Не удалось загрузить профили");
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [loadProfiles, query]);
  return <Field label="Профиль" description="Поиск в справочнике">
    {(field) => <Combobox {...field} name="profile" value={value} onValueChange={(next) => {
      setValue(next);
      setSelectedLabel(options.find((option) => option.value === next)?.label ?? next ?? "");
    }} query={query} onQueryChange={setQuery} options={options} filter={false}
      getValueLabel={() => selectedLabel} loading={loading} error={error}
      optionsLabel="Профили" loadingText="Загрузка профилей" emptyText="Ничего не найдено"
      toggleLabel="Открыть профили" clearLabel="Очистить профиль"
      resultsLabel={(count) => `Доступно профилей: ${count}`} />}
  </Field>;
}
```

Передавайте стабильную функцию loadProfiles, например через useCallback. Native reset восстанавливает defaults у uncontrolled-полей и закрывает их popup. Controlled values/query/open принадлежат приложению; если их нужно сбросить, обновите состояние в onReset самой формы. Отменённый через preventDefault reset не меняет значения.

## Формы, SSR и Modal

Combo/MultiSelect сериализуют выбранные ID через hidden inputs; query не имеет name и не подменяет значение формы. Required проверяется через реальный фокусируемый input. `form` связывает control с внешней формой; RadioGroup/CheckboxGroup передают его нативным участникам группы.

SSR выдаёт поля и выбранные значения без browser globals. Portals появляются после клиентской готовности; IDREF на список и статус добавляются вместе с DOM popup. Новые поля проходят установленный tarball SSR → hydration, включая initially open Combobox и вложенные Provider.

Внутри Modal picker сохраняет top-layer, локальную тему и фокус в input. Escape/outside сначала закрывает picker, затем modal. Правила и ограничения браузеров — в [overlays-and-ssr](overlays-and-ssr.md). Интерактивные примеры и submit/reset — [Forms & Selection Lab](../../src/stories/forms-selection-lab.stories.tsx).
