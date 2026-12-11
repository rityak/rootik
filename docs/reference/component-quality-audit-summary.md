# Stage 22 — Итог аудита каталога

**Дата:** 2026-12-11. **Status:** Done — аудит завершён, исправления компонентов не выполнялись.

Проверено текущее рабочее дерево `reload` при HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`, включая исходные 87 dirty/untracked путей. Это аудит состояния, а не сравнение с выбранной старой ревизией. [Ledger](component-quality-audit-ledger.md) содержит **235 уникальных строк**: 173 core + 29 optional adapters + 33 recipes. Compound parts и каждый adapter учтены отдельно; 16 core non-component API и optional `withRootikIcon` рассмотрены в [API report](component-quality-audit-api.md).

## Подтверждённые findings и дальнейшие задачи

Всего **12 Medium findings**. High/Low в проверенной области не подтверждены. Повторы общей причины объединены: native hidden — один finding с 37 подтверждёнными HTML consumers; reset — один finding с тремя controls. Отсутствие других findings не является доказательством отсутствия дефектов.

| ID | Подтверждённое поведение | Scoped follow-up |
| --- | --- | --- |
| [A1-01](component-quality-audit-wave-1.md#a1-01) | Muted/Label normal text: 36 из 192 измеренных opaque пар ниже 4.5:1; default dark surface 3.7893:1 | Исправить guarantee/назначение информационной текстовой роли; повторить presets × modes × surfaces |
| [A1-02](component-quality-audit-wave-1.md#a1-02) | Initial reduced transparency меняет client дерево Backdrop, вызывая hydration recovery | Детерминировать initial SSR snapshot и проверить preference sync |
| [A2-01](component-quality-audit-wave-2.md#a2-01) | Native reset не возвращает Switch/SlashFilter; Slider value сбрасывается, fill остаётся старым | Подключить post-default-action reset, текущий owner и controlled guards |
| [A2-02](component-quality-audit-wave-2.md#a2-02) | `Switch form="external"` связывает кнопку с формой, но не successful hidden input | Передать form owner сериализуемому полю и проверить смену владельца |
| [A2-03](component-quality-audit-wave-2.md#a2-03) | Input/NumberInput clear и SlashFilter Escape обходят readOnly | Согласовать author edit paths с readOnly |
| [A3-01](component-quality-audit-wave-3.md#a3-01) | FloatingWindow имеет drag/keyboard move и resize, но нет click/tap alternative | Добавить достижимую single-pointer non-drag операцию |
| [A4-01](component-quality-audit-wave-4.md#a4-01) | SplitPane и композиции не имеют click/tap resize без drag | Спроектировать non-drag resize; покрыть MasterDetail и splitter/resizable-panel |
| [A5-01](component-quality-audit-wave-5.md#a5-01) | SortableList не меняет порядок обычными кликами, клавиатура работает | Добавить non-drag reorder с accepted-order semantics |
| [A5-02](component-quality-audit-wave-5.md#a5-02) | Popup из `TabPanel keepMounted` остаётся видимым и фокусируемым после переключения вкладки | Согласовать retained panel/portal ownership и native Modal pin/focus |
| [A6-01](component-quality-audit-wave-6.md#a6-01) | Скрытый huge root Treemap обнуляет tiny visible leaf при нормализации до фильтрации | Нормализовать видимый набор без потери finite positive weights |
| [A7-01](component-quality-audit-wave-7.md#a7-01) | Accessor placeholders JsonView обходят maxNodes: budget 2 даёт 101 treeitem | Учитывать placeholders в общем node budget, не вызывая getters |
| [A7-02](component-quality-audit-wave-7.md#a7-02) | Author display перекрывает native hidden у 37 подтверждённых HTML компонентов | Защитить поддерживаемый native hidden и проверить focus/retained children |

У каждого finding в wave report есть source location, consumer/state, invariant, actual result, минимальное воспроизведение, причина и контракт. Drag findings относятся к трём разным реализациям; их можно планировать одной группой работ, но keyboard pass не закрывает single-pointer требование [SC 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html). Informative normal text в A1 измерялся с учётом применимости [SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

Follow-ups выше — задачи отдельной реализации после её авторизации; аудит не исправляет библиотеку. QrCode/SvgArtwork исключены из hidden finding: SVGAttributes не поддерживает HTML hidden, а SVG root не имеет native `.hidden`. Это уточнение границы harness, а не ещё два дефекта. Гипотеза Progress track/hidden и прочие непроверенные вопросы остаются отдельно в A7.

## Evidence и ограничения

Свежий [baseline](component-quality-audit-baseline.md) прошёл: `check`, `build:stories`, **379/379 browser**, installed `check:consumer` с **56 TSX**, 6 contrast helper tests. Все **202 components** и **33 точных recipe exports** действительно source SSR-rendered. Installed snippets проверены типами; выполнение exact installed recipes не следует из typecheck. Дополнительные Chromium probes воспроизвели findings, live Ladle Typography/Surfaces просмотрен. API/declaration/package pass не подтвердил новых отдельных API дефектов.

Все 235 строк имеют явные Source/Browser/SSR/Installed/Visual/AT/Zoom-Preferences результаты и evidence/причину пробела. Общий тест или helper не делает неисполненный элемент автоматически Verified. В частности, весь реальный AT, browser zoom/text-only resize 200%, Firefox/WebKit/WebView и полная rendered-contrast матрица остаются **Not verified**. Ни зелёный baseline, ни завершённый ledger не означают WCAG conformance.

| Wave | Scope | Report |
| --- | --- | --- |
| A1 | 24 core + 29 optional + 7 recipes | [Foundation/typography/icons](component-quality-audit-wave-1.md) |
| A2 | 40 core + 8 recipes | [Controls/editors](component-quality-audit-wave-2.md) |
| A3 | 22 core + 4 recipes | [Overlays/FloatingWindow](component-quality-audit-wave-3.md) |
| A4 | 16 core + 9 recipes | [Layout/navigation](component-quality-audit-wave-4.md) |
| A5 | 20 core + 4 recipes | [Data](component-quality-audit-wave-5.md) |
| A6 | 16 core + 1 recipe | [Telemetry](component-quality-audit-wave-6.md) |
| A7 | 35 core | [Content/feedback/media/decor](component-quality-audit-wave-7.md) |

## Stage checkup

- Валидация 16 новых/обновлённых документов: все локальные file links и Markdown anchors разрешаются; ledger содержит ровно 235 уникальных имён и семь явных evidence осей. Все 143 сопоставленных browser test titles найдены в фактическом fresh run output. В активном scope TODO нет незакрытых audit tasks.
- Итоговая Biome проверка: 328 files, pass. Полный code/browser/consumer baseline повторно не запускался после только документационных изменений; исходники и fixtures остались прежними, поэтому использовано уже полученное evidence.
- SHA256 сверка всех 439 исходных файлов: **434 без изменений**, изменены только пять разрешённых документов (TODO, memory, plan 22 и два indexes); ни один исходный файл не удалён. Созданы только 11 audit Markdown reports. Исходные пользовательские dirty/untracked изменения сохранены; `src/`, fixtures, skills, package и lockfile не менялись.
- `bun run clean` выполнен: собственные dist, Ladle build и test-results удалены. Ladle/Vite/Chromium остановлены; порты 61000–61004 свободны на IPv4 и IPv6. Owned OS-temp probes/logs/screenshots, tarball fixtures и временные Node/Chromium tools удалены; пользовательский cached Chromium сохранён.
- `docs-steward` профиль применён отдельным read-only проходом; уточнены source SSR evidence восьми recipes A2 и четырёх A3 после общего 33/33 probe.
- DEC/rules не менялись. План 22 отмечен Done, TODO/memory/plan/reference indexes синхронизированы; findings сохранены как отдельный implementation scope.

## Последующие исправления

2026-12-11 [этап 23](component-compatibility-results.md) исправил **A5-02** (retained TabPanel local portals/native Modal/focus); scoped regressions и real installed consumer прошли. Исходные 12 findings выше сохраняются как результат аудита до исправлений. Из этого списка остаются 11 незакрытых findings; они не входили автоматически в scope этапа 23.
