# Stage 24 — Release 2.0.0

Status: Done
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

- Candidate `1bd729b628d9db56d28d6bd101d684def155ae99`: [PR CI](https://github.com/rityak/rootik/actions/runs/48710380106) и [push CI](https://github.com/rityak/rootik/actions/runs/48710339272) успешны. 406 browser tests passed (5.4m), installed consumer passed; Ladle/types/Biome/build/dist зелёные.
- [PR #75](https://github.com/rityak/rootik/pull/75) слит в `main` 2026-12-11. Merge/release SHA: `b0808b3c776c484f6b0e9a4877a91e3f71e1c47f`; `git diff` подтверждает полное совпадение дерева с проверенным candidate.
- Тег `v2.0.0` и [стабильный GitHub Release](https://github.com/rityak/rootik/releases/tag/v2.0.0) опубликованы на release SHA. [Publish workflow](https://github.com/rityak/rootik/actions/runs/48711325554) успешен; `npm publish` принял пакет в 04:11:37 UTC. Registry сделал версию доступной в 2026-12-11T04:13:13.283Z. Задержка доступности после successful publish учтена в docs/rules.md.
- Публичный [npm rootik@2.0.0](https://www.npmjs.com/package/rootik/v/2.0.0): `latest=2.0.0`, `gitHead=b0808b3c776c484f6b0e9a4877a91e3f71e1c47f`. Tarball — 196 файлов; все 192 файла `dist` побайтно совпали с локально проверенной сборкой (SHA-256 каждого файла). Workspace/test/stories отсутствуют.
- Registry integrity: `sha512-3yM3BIXgQy5+6Ztx6civfgJuMoJnUI9UGZ0gRllSk9IYkE5qtU6Ev9Yi7epcM7QpsiD5a8mdnlI+rs02aiqFXQ==`; SHA-512 скачанного tarball совпал. [SLSA provenance statement](https://registry.npmjs.org/-/npm/v1/attestations/rootik@2.0.0) содержит expected commit/repository/publish.yml и совпадающий subject digest. Проверены metadata/statement/digests; отдельная криптографическая верификация Sigstore trust chain не выполнялась.
- [CI на merge SHA в main](https://github.com/rityak/rootik/actions/runs/48711264701) также успешен: полный browser/installed/types/Biome/build/dist/Ladle набор.
- В чистый временный проект выполнен обычный `npm install rootik@2.0.0 react@19.3.1 react-dom@19.3.1 --ignore-scripts --no-audit --no-fund`. React 19 SSR и экспорт `rootik/styles.css` прошли; package version 2.0.0 и отсутствие mandatory dependencies подтверждены.
- Stage checkup: docs links/whitespace проверены, TODO/memory/index синхронизированы; `bun run clean` удалил build/test outputs, собственные временные Node/tools/fixture очищены. Серверы на этом этапе не запускались. Знание о задержке npm promoted в docs/rules.md; ADR/runtime API не менялись.
- Финальный docs-only коммит фиксирует фактический итог после тега; тег и опубликованный пакет остаются на указанном release SHA. Повторный запуск полного CI для одного release tracking не требуется; используются успешные candidate и main runs.
