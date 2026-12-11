# Stage 21 — Component Quality Skills & Auditor

**Status:** Done

**Phase:** Checkup complete

**Authorized:** пользователь поручил дистиллировать внешние рекомендации в несколько навыков Rootik и агента аудита компонентов. Первоначальный набор jakubkrehel/skills дополнен четырьмя явно указанными источниками: Vercel composition-patterns, react-best-practices, web-design-guidelines и ofershap/typescript-best-practices.

## Goal

Сделать поддерживаемый инструментарий качества для React 19 UI kit: доступность, визуальная доводка, реальные состояния/композиции и единый доказательный аудит. Каталог 173 core + 29 optional и контракты DEC-001–DEC-029 не меняются.

## Design / Technical Approach

- Добавить `rootik-component-architecture`: композиция без boolean-prop proliferation, явное владение состоянием, React 19 refs/effects/SSR/io lifecycle, проверяемая производительность и строгий TypeScript. Не переносить Next.js/SWR/router workflows и не переписывать стабильные API под общие шаблоны.
- Усилить существующий `ui-surface-craft` Rootik-specific методами typography/color/layout/writing/motion; не создавать параллельный конкурирующий визуальный навык.
- Добавить `rootik-component-a11y`: native semantics, keyboard/focus, forms/portals/announcements, WCAG 2.2 thresholds с исключениями; маленький dependency-free калькулятор контраста для уже измеренных sRGB пар.
- Добавить `rootik-component-stress`: достижимые состояния и переходы, Ladle/StrictMode/native browser fixtures, узкие контейнеры, размер текста, reduced preferences, вложенные Provider и installed SSR/hydration по риску.
- Добавить read-only профиль `component-auditor` в существующий workspace plugin. Один scope/evidence/report, отдельно подтверждённые дефекты, предположения и непроверенное. Не дублировать API/CSS специалистов и не запускать их автоматически всем составом.
- Обновить AGENTS routing, stage-checkup integration и краткую документацию использования. Сохранить commit-pinned provenance и MIT notice исходного материала.

## Non-Goals

Не устанавливать весь upstream пакет/его зависимости; не переносить Tailwind/Motion, новые палитры/шрифты/тени, router/CMS/account workflows, AFK/session mining и автоматические исправления при review. Не менять компоненты библиотеки или ранее незакоммиченные изменения; обнаруженные дефекты фиксировать отдельным результатом аудита.

## Verification Criteria

- Skills проходят skill-creator validation; ссылки/metadata/profile/plugin согласованы, ссылки upstream закреплены на commit.
- Contrast helper проверен на известных парах, alpha, near-threshold precision и invalid input без выдуманной оценки OKLCH/blur/image backgrounds.
- Поведенческая проверка инструкций на ограниченном примере отличает WCAG AA от предпочтений, keyboard от single-pointer альтернативы, DOM checks от screen reader и 20px/dpr от 200% zoom; audit остаётся read-only.
- Project checks соответствуют документационному изменению, baseline библиотечных проверок явно отделён от текущих запусков. Checkup обновляет todo/memory/plan, очищает созданные артефакты и сохраняет исходное dirty tree.

## Verification Outcome

- `quick_validate.py`: все четыре прикладных навыка и обновлённый stage-checkup валидны. Дополнительно проверены metadata/default prompts, agent/plugin и локальные ссылки в 17 Markdown-файлах.
- Contrast helper: 6 unittest-сценариев проходят; команда из reference исполнена отдельно, near-threshold пара не округляется до проходного результата.
- Independent forward-test: профиль применён отдельным subagent к изолированному MovablePanel source fixture. Найдены отсутствие single-pointer non-drag альтернативы и доступного имени кнопки; 13px/24px не объявлены дефектами по чужим предпочтениям. DPR/20px не выданы за zoom, source checks — за browser/AT/contrast. Review сохранил read-only границу; fixture удалён после проверки.
- В этом этапе заново прошли `bun run check` и `bun run build:stories`; использован Node из воспроизводимой среды. Полные 379 browser/format/catalogue и 56 TSX/installed consumer остаются baseline предыдущего этапа, а не новым accessibility-аудитом.
- Checkup: routing/правила/источники/лицензии обновлены, todo закрыт, активный контекст очищен; build outputs удалены через `bun run clean`. Изменения библиотеки, существовавшие до этого этапа, сохранены.

## Verification result

- Четыре skill definition (`architecture`, `a11y`, `stress`, `visual craft`), 16 связанных Markdown profiles/references, metadata, agent routing и все локальные links проверены локальным validator; TODO-заглушек нет.
- Contrast helper: 6/6 unittest, включая CLI/JSON, alpha composition, black/white, near-threshold 4.478 без округления до pass и invalid/translucent input.
- Проверены guardrails на реальных примерах Button/MenuList: deliberate variants/booleans и `useContext` не считаются дефектами; keyboard ≠ single-pointer alternative, DOM tree ≠ screen reader, 20px/dpr ≠ 200% zoom. Профиль остаётся read-only.
- Первый `bun run check` остановлен системным Node из-за отсутствующей `libsimdjson.so.37`. Повтор с документированным `/tmp/rootik-node24` прошёл полностью: typecheck, Biome, Vite/declarations и check-dist. Это текущий запуск, не ссылка на прежний baseline.
- Whole-kit accessibility/AT audit не запускался и не заявляется. Компоненты и публичный API не изменялись; существующие unrelated dirty files сохранены.
