# Rootik для ИИ-агентов

Краткая инструкция по разработке приложений на Rootik 2.x: React 19, строгий TypeScript, нативный CSS. Rootik предоставляет UI; данные, маршруты и бизнес-логика принадлежат приложению.

## Перед написанием кода

- Проверь установленную версию и её TypeScript-декларации. Документация `main` развивается; для фиксированной версии читай соответствующий release tag. API 1.x не переносится автоматически.
- Импортируй компоненты и типы из `rootik`. Сверяй props с [публичными экспортами](../../src/index.ts) и [каталогом](getting-started.md); не придумывай API по аналогии с другими китами. `src/*` и `dist/*` не являются путями импорта приложения.
- Сначала ищи готовый компонент или [рецепт композиции](composition-recipes.md), затем добавляй только логику своего приложения.

## Подключение

```sh
npm install rootik@^2 react@^19 react-dom@^19
```

Подключи `rootik/styles.css` один раз в разрешённой фреймворком точке входа. Оберни UI в `RootikProvider`: он задаёт локальную тему и область порталов.

```tsx
import "rootik/styles.css";
import { AppShell, Field, Input, RootikProvider, Stack, Surface, Text, TopBar } from "rootik";

export function SettingsScreen() {
  return (
    <RootikProvider theme="oneDarkNight" mode="dark" style={{ height: "100dvh" }}>
      <AppShell
        chrome="flush"
        topBar={<TopBar start={<Text>Настройки</Text>} />}
      >
        <Surface material="workspace" padding="md">
          <Stack gap={3}>
            <Field label="Сервер" required>
              {(field) => <Input {...field} name="server" defaultValue="localhost" />}
            </Field>
          </Stack>
        </Surface>
      </AppShell>
    </RootikProvider>
  );
}
```

Шрифты Golos Text / IBM Plex Mono подключаются отдельно через `rootik/fonts.css`. Адаптеры из `rootik/icons` требуют `@tabler/icons-react >=3`; ядро работает без него.

## Принципы сборки интерфейса

1. **Строй снизу вверх:** тема и фон → поверхности → каркас и layout → контент и контролы. Для цельного окна используй `AppShell` (`chrome="unified"` для спокойных десктопных клиентов и современных веб-панелей с `<Backdrop placement="top" />` и `BottomBar`, `chrome="framed"` для внешней оболочки, `chrome="flush"` для ops-консолей), `HeroBand`, `PageHeader`, `SettingsGroup`/`SettingsRow`, `SplitPane`, `Stack`, `Grid`, `HairlineGrid`. `AppShell` уже содержит `<main>`.
2. **Сохраняй геометрию Rootik:** избегай карточного супа и двойных рамок. Используй `geometry="soft"` (по умолчанию) для спокойных интерфейсов и `geometry="sharp"` для плотных консолей; `List variant="inset"` с `ListRow onSelect` и `trailingReveal="hover"`, `Chip`/`ChipGroup`, `Badge variant="plain"`, `SegmentedControl variant="soft"`, `Select variant="soft" fitContent` и `TabList bordered={false} end={...}`. Внешний цвет/состояние можно смешивать с градиентом темы или картинки через `RootikProvider ambient={...}` или `composeAmbientGradient`.
3. **Стилизуй семантически:** используй `--rk-bg-surface`, `--rk-fg-primary`, `--rk-primary`, `--rk-hairline` и масштабируемые размеры `em`/`rem`. Общую палитру меняй через Provider, локальный layout — через `className`/`style`. Обычный CSS приложения без слоя имеет приоритет над `@layer rootik`; не привязывайся к внутренней DOM-структуре.
4. **Учитывай режимы и контейнер:** поддерживай dark/light, `clarity="minimal"`, reduced motion/transparency и увеличение шрифта через `fontSize`. Длинный контент переноси или прокручивай локально; проверяй доступную ширину панели, а не только viewport.
5. **Явно владей состоянием:** сеть, кэш, фильтрация, persistence и действия остаются приложению. Для controlled props передавай актуальное значение и обработчик изменения; не переключай экземпляр между controlled/uncontrolled. У picker выбранное значение, поисковый query и открытие независимы. В коллекциях используй стабильные ID и immutable данные.
6. **Сохраняй HTML-семантику:** формы собирай через `<form>`, `Field` с binding, `name` и нативную валидацию. У `Input` — `onChange(event)`, у составных полей проверяй сигнатуру callback. `Button` по умолчанию имеет `type="button"`; для отправки укажи `type="submit"`. Не вкладывай интерактивные элементы в кнопку/ссылку; compound parts размещай внутри их владельца.
7. **Используй готовые оверлеи:** у `Menu`/`Popover` передавай trigger весь объект props, включая `ref`. Диалогам и icon-only кнопкам задавай доступное имя. Сохраняй Provider/Modal portal scope для темы, фокуса и native top-layer. Глобальные хоткеи включай явно.
8. **Делай SSR предсказуемым:** тема, начальное состояние и reference date/time должны совпадать на сервере и клиенте. Browser API вызывай после mount; портального HTML на сервере нет. В RSC-приложении создай явную клиентскую границу для Provider и интерактивного UI.

## Проверка готового экрана

Проверь узкую панель, крупный текст, клавиатуру и видимый focus, подписи полей/действий, submit/reset, loading/error/empty и перечисленные режимы. Проверяй итоговое приложение в целевом браузере/WebView; проверки библиотеки не заменяют проверку доступности продукта.

## Подробности по задаче

| Задача | Документ |
| --- | --- |
| Выбрать компонент и найти API | [Подключение и каталог](getting-started.md) |
| Тема, токены, каркас | [Темизация и композиция](theming-and-composition.md) |
| Поля, выбор, валидация | [Формы и выбор](forms-and-selection.md) |
| Допустимые hosts/children и готовые экраны | [Совместимость](component-compatibility.md), [рецепты](composition-recipes.md) |
| Порталы, focus, SSR, browser requirements | [Оверлеи и SSR](overlays-and-ssr.md) |

Машиночитаемая точка входа: [llms.txt](../../llms.txt).
