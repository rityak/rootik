# Plans

Папка для планов этапов и фич.

## Текущий статус

Этапы 0–25 завершены; Rootik 2.0.0 выпущен в GitHub и npm (`latest`), руководство для ИИ-агентов и `llms.txt` оформлены. Нового runtime scope нет. [Оставшиеся audit findings](../reference/component-quality-audit-summary.md) требуют отдельного поручения; A5-02 исправлен этапом 23.

## Завершённые этапы

- [Stage 25 — AI agent documentation](25-ai-agent-documentation.md) — **Done**, краткое consumer-руководство, `llms.txt`, навигация, 59 compiled TSX и проверка состава пакета.

- [Stage 24 — Release 2.0.0](24-release-2.0.0.md) — **Done**, main/PR/CI, GitHub Release, npm latest/provenance и публичная установка подтверждены.

- [Stage 23 — Component composition compatibility](23-component-composition-compatibility.md) — **Done**, карта вложенности, 24 Lab сценария, 406 browser/58 TSX и принятая приёмка.

- [Stage 22 — Catalogue Quality Audit](22-catalogue-quality-audit.md) — **Done**, 235-row ledger, семь волн, 12 confirmed findings и явные evidence gaps.

- [Component completion roadmap](component-completion-roadmap.md) — **Done**, 87/87 строк; детальные планы этапов 1–20 хранятся в этой папке.
- [Stage 21 — Component Quality Skills & Auditor](21-component-quality-skills.md) — **Done**.

Промежуточные счётчики и переходы к следующему этапу внутри Done-планов являются историей их приёмки. Актуальные задачи находятся в [TODO](../todo.md), текущий контекст — в [memory](../memory.md).

## Соглашение по именованию

- `01-backgrounds-and-surfaces.md`
- `02-layout-primitives.md`
- `<номер>-<тема>.md`

Каждый план фиксируется после обсуждения и служит источником задач для `docs/todo.md`. После завершения этапа в шапке плана ставится статус `Status: Done`.
