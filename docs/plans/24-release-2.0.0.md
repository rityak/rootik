# Stage 24 — Release 2.0.0

Status: Active
Date: 2026-12-11

## Goal

Перенести завершённый Rootik 2.0 из `reload` в `main`, выпустить стабильный GitHub Release `v2.0.0` и опубликовать `rootik@2.0.0` с npm dist-tag `latest`. Пользователь явно поручил эти действия.

## Non-Goals

Новые компоненты, изменение принятых API и исправление оставшихся 11 findings этапа 22. Полная совместимость с 1.x и сертификация WCAG не заявляются.

## Technical Approach

1. Проверить ancestry, права, свободные npm version/tag и release trigger. Сохранить историю веток; не использовать force push.
2. Подготовить README/changelog с breaking migration, проверить `check` и содержимое npm tarball. Переиспользовать stage 23 source/visual/browser/installed evidence; remote CI повторяет полные gates на точном candidate.
3. Зафиксировать завершённую работу и release metadata, push `reload`, создать PR в `main`. После успешного CI выполнить merge.
4. Проверить merge SHA и версию; создать `v2.0.0` на этом SHA и опубликовать GitHub Release. Существующий `.github/workflows/publish.yml` публикует пакет через npm Trusted Publishing, без локального npm token.
5. Дождаться успешного workflow, проверить npm `latest`, version, `gitHead`, integrity и provenance. Результаты и внешние ссылки сохранить в release tracking, очистить собственные временные инструменты и build outputs.

## File Structure

- `README.md`, `CHANGELOG.md` — потребительское описание релиза и breaking changes.
- `docs/todo.md`, `docs/memory.md`, `docs/plans/` — план и фактический итог.
- Существующие CI/publish workflows — используемый путь доставки; меняются только при подтверждённой блокирующей проблеме.

## Verification Criteria

- `package.json` 2.0.0, тег `v2.0.0`, GitHub Release и npm version согласованы.
- CI на release candidate/main успешен: types/Biome/build/dist, Ladle, installed consumer и browser suite.
- npm tarball содержит только публичные `dist`, README, LICENSE, CHANGELOG и package metadata; workspace/test fixtures не публикуются.
- npm `latest` указывает на 2.0.0; `gitHead` совпадает с release SHA; integrity и provenance подтверждены.
- Рабочее дерево чистое, временные инструменты/servers/artifacts удалены; TODO и memory отражают действительный результат.

## Results

Локальные `bun run check` и `npm pack --dry-run --json` прошли 2026-12-11. Пакет: 196 файлов, 341439 bytes packed / 966341 unpacked; allowlist dist/README/LICENSE/CHANGELOG/package.json соблюдён. Browser/installed baseline этапа 23 — 406/406 и 58 TSX; CI на release candidate ещё ожидается.

Ожидаются фактические CI/PR/release/npm результаты. Создание релиза само по себе не закрывает публикацию.
