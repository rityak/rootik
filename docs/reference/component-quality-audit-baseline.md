# Stage 22 — A0 baseline и границы evidence

Дата: 2026-12-11. Аудируется фактическое рабочее дерево `reload`, **HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`**, включая tracked dirty и untracked файлы. Сравнение с main/HEAD~1 или прежним релизом не выполнялось. Исходный `git status --porcelain=v1`: 87 путей; перед запуском сохранены SHA256 всех 439 существовавших tracked/untracked файлов.

## Свежие команды и результаты

| Команда | Фактический результат |
| --- | --- |
| `bun run check` | Pass: typecheck исходников и verification, Biome 328 files, library build 175 modules, dist layout: 2 reachable core JS modules |
| `bun run build:stories` | Pass: Ladle production 2.20 MiB, meta.json generated |
| `bun run check:browser` | **379/379 passed**, один worker, 3.3 min; StrictMode source fixtures на 127.0.0.1:61001; Chromium 159.0.8154.6 / revision 1255 |
| `bun run check:consumer` | Pass: реальный tarball, isolated core без Tabler, strict types, Node SSR, Chromium hydration/native flows, optional icons/fonts/assets и tree-shaking; **56 TSX** скомпилировано |
| `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s .agents/skills/rootik-component-a11y/scripts -p 'test_*.py'` | **6/6 passed**, contrast helper |
| `bun /tmp/rootik-stage22-a1.ts` | 192 opaque computed-color pairs, 29 named optional adapters, 6 HTML hidden consumers, actual reduced-transparency hydration recovery; подробности A1 |
| `bun /tmp/rootik-stage22-recipes-ssr.ts` | **33/33 EXACT guide recipe exports** independently source SSR-rendered под RootikProvider; imports заменены на source только во временных копиях, документ не менялся |
| Wave SSR/probes | Все **202 component exports** реально source SSR-rendered: 53 A1, 62 A2/A3, 36 A4/A5, 51 A6/A7; compound parts в корректной композиции. Повторный deterministic SSR указан только там, где сравнивали outputs |
| `bun run dev` и live Ladle | Typography Lab / Surfaces Lab, 1440×1000 / 13px / dark rich, system reduced-motion; screenshots открыты, console/page errors 0; внешнее shell blur 22px, nested none |

Первый запуск `check` до восстановления среды завершился 127 на системном Node из-за отсутствующей system library. После добавления официального Node в PATH полный check прошёл. Первая попытка Ladle по 127.0.0.1 не подключилась (bind localhost); адрес исправлен. Обычная Playwright screenshot ожидала compositor 30s; фактические Ladle снимки получены через CDP captureScreenshot и открыты. Эти попытки не засчитываются как отдельное evidence.

## Package evidence

`check:consumer` завершился `consumer ok: tarball, isolated core, types, SSR, hydration, optional icons/fonts, tree-shaking`. Optional fixture действительно вызывает **CheckIcon**, а не все 29 adapters. Core без шрифтов, optional фаза выпустила 10 woff2 и обе OFL лицензии. Text-only bundle: 991 raw / 485 gzip bytes против whole core 426889 raw / 108599 gzip bytes; это snapshot, не фиксированный budget. Дополнительный [API pass](component-quality-audit-api.md) выполнил emitted ESM probe 189 core runtime exports: 173 components + 16 non-components; optional factory отдельно.

**Граница recipes:** извлечение 56 TSX в `check:consumer` выполняет typecheck и само не вызывает экспортированные функции. Все 33 EXACT recipes дополнительно source SSR-rendered в этом этапе. Installed SSR/native flows относятся к representative `ConsumerCompositionRecipes`, перечисленным в fixture, а не автоматически ко всем 33 guide exports. [Ledger](component-quality-audit-ledger.md) сохраняет эту разницу.

## Среда, размеры и непроверенное

- Bun 1.4.5; официальный Node 24.24.0 и npm 11.21.3 во временном `/tmp/rootik-stage22-tools/node-v24.24.0-linux-x64/bin`. Системный Node не запускается: нет `libsimdjson.so.37`. Lockfile/deps/config не менялись.
- Canonical Playwright Chromium 1255 скачан во временный `/tmp/rootik-stage22-tools/browsers`; version 159.0.8154.6. Supplemental A6/A7 hidden probe использовал уже существующий cached Chromium 153.0.8010.12 / revision 1243. Это две Chromium версии, а не cross-engine coverage.
- Перед командами: `export PATH=/tmp/rootik-stage22-tools/node-v24.24.0-linux-x64/bin:$PATH` и `export PLAYWRIGHT_BROWSERS_PATH=/tmp/rootik-stage22-tools/browsers`. Owned tools удалены при cleanup; для повтора восстановить официальные tools или использовать исправную CI среду. Проект ради системной библиотеки не менялся.
- Browser baseline использует default 1280×720 и named narrow 360px / font 20px scenarios (высоты 640–900px по тесту), dark/light rich/minimal. Independent reduced-motion/reduced-transparency/forced-colors assertions действуют только для своих fixture compositions. Дополнительные probes: 1280×900 (A1, A2/A3, A6/A7), 1280×800 (A4/A5), 1440×1000 Ladle.
- **Not verified:** реальный AT (NVDA/VoiceOver/Linux screen reader), Firefox/WebKit/целевые WebView, 200% browser zoom/text-only resize, полная text-spacing матрица, rendered contrast всего каталога над image/blur/translucent фонами. DOM/role locators не AT; 360px/20px не 200% zoom. N/A не используется вместо отсутствующей проверки.

## Исходный status

```text
 M .agents/plugins/rootik-agents/plugin.json
 M .agents/skills/stage-checkup/SKILL.md
 M .agents/skills/ui-surface-craft/SKILL.md
 M AGENTS.md
 M CHANGELOG.md
 M README.md
 M docs/component-audit.md
 M docs/decisions.md
 M docs/guides/categorical-and-line-charts.md
 M docs/guides/composition-recipes.md
 M docs/guides/getting-started.md
 M docs/memory.md
 M docs/plans/05-stabilization-and-consumer-readiness.md
 M docs/plans/16-distributions-and-matrices.md
 M docs/plans/README.md
 M docs/plans/component-completion-roadmap.md
 M docs/reference/README.md
 M docs/reference/component-gap-analysis.md
 M docs/rules.md
 M docs/scripts/consumer-smoke/README.md
 M docs/scripts/consumer-smoke/app.tsx
 M docs/scripts/consumer-smoke/server.tsx
 M docs/scripts/verification/README.md
 M docs/scripts/verification/distribution-charts-fixture.tsx
 M docs/scripts/verification/distribution-charts.spec.ts
 M docs/scripts/verification/fixture.tsx
 M docs/todo.md
 M scripts/check-consumer.ts
 M src/controls/form-control.ts
 M src/index.ts
 M src/stories/distribution-charts-demo.tsx
 M src/styles/styles.css
 M src/telemetry/histogram-model.ts
 M src/telemetry/histogram.tsx
 M src/telemetry/numeric-chart.tsx
 M src/telemetry/scatter-chart.tsx
 M src/telemetry/treemap-model.ts
 M src/telemetry/treemap.tsx
?? .agents/plugins/rootik-agents/agents/component-auditor.md
?? .agents/skills/rootik-component-a11y/
?? .agents/skills/rootik-component-architecture/
?? .agents/skills/rootik-component-stress/
?? .agents/skills/ui-surface-craft/references/
?? docs/guides/artwork-and-motion.md
?? docs/guides/component-quality-workflow.md
?? docs/guides/desktop-environment-and-guidance.md
?? docs/guides/editors-and-schema-forms.md
?? docs/guides/media-and-code-entry.md
?? docs/plans/17-media-profiles-and-code-entry.md
?? docs/plans/18-editors-and-schema-forms.md
?? docs/plans/19-desktop-environment-and-guidance.md
?? docs/plans/20-static-artwork-and-motion.md
?? docs/plans/21-component-quality-skills.md
?? docs/plans/22-catalogue-quality-audit.md
?? docs/reference/component-quality-skill-sources.md
?? docs/reference/jakubkrehel-skills-LICENSE.txt
?? docs/reference/ofershap-typescript-best-practices-LICENSE.txt
?? docs/reference/vercel-web-interface-guidelines-LICENSE.txt
?? docs/scripts/consumer-smoke/artwork-motion.tsx
?? docs/scripts/consumer-smoke/desktop-environment.tsx
?? docs/scripts/consumer-smoke/editors.tsx
?? docs/scripts/consumer-smoke/media.tsx
?? docs/scripts/verification/artwork-motion.spec.ts
?? docs/scripts/verification/catalogue.spec.ts
?? docs/scripts/verification/desktop-environment.spec.ts
?? docs/scripts/verification/editors.spec.ts
?? docs/scripts/verification/media.spec.ts
?? docs/scripts/verification/qr-independent.py
?? docs/scripts/verification/qr-model.spec.ts
?? docs/scripts/verification/qr-vectors.json
?? src/controls/pin-input.tsx
?? src/controls/power-button.tsx
?? src/decor/
?? src/desktop/
?? src/editors/
?? src/media/
?? src/navigation/dock.tsx
?? src/overlays/hover-card.tsx
?? src/overlays/tour.tsx
?? src/stories/artwork-motion-demo.tsx
?? src/stories/artwork-motion.stories.tsx
?? src/stories/desktop-environment-demo.tsx
?? src/stories/desktop-environment.stories.tsx
?? src/stories/editors-demo.tsx
?? src/stories/editors.stories.tsx
?? src/stories/media-demo.tsx
?? src/stories/media.stories.tsx
```

## Checkup и сохранность

Финальная SHA256 сверка: 434 исходных файла неизменны, изменены только пять разрешённых документов; ни один исходный файл не удалён. Все 11 новых файлов — audit Markdown. Итоговые ссылки, cleanup, свободные порты и ограничения — [summary](component-quality-audit-summary.md#stage-checkup).
