# Навыки и агент качества компонентов

Рабочий набор состоит из четырёх прикладных навыков и одного общего аудиторского профиля. Bootstrap/planning/checkup сохраняют процесс этапов; эти навыки добавляют методы проверки самого UI и его реализации.

| Задача | Навык / профиль |
| --- | --- |
| React 19 composition, state ownership, effects/SSR/performance и strict TypeScript | [rootik-component-architecture](../../.agents/skills/rootik-component-architecture/SKILL.md) |
| Довести типографику, цвет, layout, поверхности или CSS motion | [ui-surface-craft](../../.agents/skills/ui-surface-craft/SKILL.md) |
| Проверить semantics, keyboard/focus, forms, portals, announcements и WCAG evidence | [rootik-component-a11y](../../.agents/skills/rootik-component-a11y/SKILL.md) |
| Подобрать достижимые состояния и проверить компоненты в настоящих композициях | [rootik-component-stress](../../.agents/skills/rootik-component-stress/SKILL.md) |
| Получить единый компонентный review с причинами, приоритетами и coverage | [component-auditor](../../.agents/plugins/rootik-agents/agents/component-auditor.md) |

Навыки живут в `.agents/skills/`, профиль — в существующем `rootik-agents` plugin. Host с поддержкой workspace agents может его загрузить. В обычной сессии, где профиль не зарегистрирован как отдельный инструмент, агент читает этот Markdown и применяет его напрямую либо использует как инструкцию поддерживаемого subagent. Наличие файла само по себе не создаёт новый tool, slash-command, scheduler или автоматический аудит в фоне.

Примеры запросов:

```text
Используй $rootik-component-architecture для Editable: проверь controlled
ownership, stale async commit, effects и типы. Публичный API не меняй.

Используй $rootik-component-a11y для TreeSelect: проверь required, reset,
disabled fieldset, keyboard и открытие в Modal. Пока только отчёт.

Используй $rootik-component-stress для Heatmap: существующий Lab, sparse/zero,
удаление сфокусированной ячейки, RTL и narrow container. Сохрани регрессию.

Проведи component-auditor review FloatingWindow и его desktop fixture.
Не меняй компоненты. Отдельно укажи непроверенные contrast/AT/zoom.
```

При компонентном milestone reviewer проверяет указанную область и реальные потребители. API/CSS специалисты подключаются по конкретному вопросу; не нужен обязательный параллельный прогон всех профилей. Для правки только docs/skills валидируются сами инструкции/metadata/ссылки/helper, а библиотечные проверки описываются отдельно.

Review по умолчанию read-only. Исправления, уже разрешённые задачей, главный агент выполняет по подтверждённым findings и перепроверяет их; повторное разрешение на каждый безопасный локальный fix не требуется. Непроверенное не превращается в дефект или формальную сертификацию. [Каталог компонентов](../component-audit.md) отвечает за охват API, а не за отсутствие accessibility проблем. Полная проверка каталога разбита на волны в [плане этапа 22](../plans/22-catalogue-quality-audit.md).

Contrast helper — небольшой калькулятор для известных sRGB пар, не автоматический обход интерфейса. Запуск и ограничения находятся в [criteria reference](../../.agents/skills/rootik-component-a11y/references/criteria-and-evidence.md). Тесты:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s .agents/skills/rootik-component-a11y/scripts -p 'test_*.py'
```

Выбор upstream, несовместимые рекомендации и MIT notice: [источники](../reference/component-quality-skill-sources.md).
