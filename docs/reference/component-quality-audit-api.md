# Stage 22 / A0 — Public API, declarations и package graph

**Дата:** 2026-12-11. Dedicated `api-architect` profile применён непосредственно поддерживаемым subagent. Read-only проход фактического dirty/untracked дерева `reload`, HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`; историческая совместимость с v1 и происхождение изменений не оценивались. Компонентные findings остаются в [wave reports](component-quality-audit-summary.md), без повторного счёта в API.

## Breaking / Contract Risk

**Новых confirmed findings в проверенных exports/declarations/package boundaries не обнаружено.** Это bounded conclusion, не обещание корректности каждой комбинации props.

- [src/index.ts](../../src/index.ts) содержит 173 component runtime exports и **16 non-component exports**; runtime ESM import подтвердил **189** имён. [rootik/icons](../../src/icons/index.ts) добавляет 29 component adapters и `withRootikIcon`; повторно экспортируемые Icon/IconProvider/useRootikIcons/defaults не создают новую идентичность или отдельный core-счёт.
- Private `useControllableState`, PortalScope, pixel extractor и color helpers (`clamp`, `normalizeHue`) отсутствуют в runtime public barrel. Наличие private `.d.ts` файлов, необходимых импортам деклараций, не делает эти модули публичными subpaths: [package exports](../../package.json) перечислены явно.
- `exports` types/import/default, ESM-only output, `module`/`types`, files и `sideEffects: ["**/*.css"]` соответствуют [Vite library build](../../vite.lib.config.ts) и фактическому `dist/`. Core import graph содержит только React/React DOM externals и private JS chunks; Tabler остаётся optional external entry, шрифты — optional CSS/assets. Библиотека не имеет `dependencies`; optional Tabler peer отделён от обязательных React peers.
- Цветовые функции/экстрактор не дают общего доказательства rendered contrast. Подтверждённый finding A1-01 по реальным парам и A1-02 по hydration принадлежат [A1](component-quality-audit-wave-1.md), а не новому API finding.

## Type Safety

Проверены emitted `dist/index.d.ts`, `dist/icons/index.d.ts`, declaration contracts для theme/color/extractor/hooks, `DataTable<T>`, `SortableList<T>`, Combobox/MultiSelect generics и discriminated SchemaField. Strict settings включают noUncheckedIndexedAccess/verbatimModuleSyntax/noUnused; React19 refs сохраняются обычными props. Не обнаружен public `any` или dependency на Ladle/Vite ambient types в рассмотренных декларациях. Внутренние типы, на которые ссылаются public declarations, поставляются в `dist/` и не требуют consumer deep import.

Свежий parent baseline выполнил `typecheck`, `lint`, library build и `check:dist`; installed consumer проверил строгие типы реального tarball и **56 TSX snippets** из README/guides. Эти snippets **только typechecked**: их нельзя автоматически называть independently SSR-rendered recipes. SSR/hydration подтверждены для выполняемой installed fixture и названных в ней сцен, отдельно от examples compilation. Команды и fresh результаты: [baseline](component-quality-audit-baseline.md).

## Non-component API вне 235 строк

| API | Фактический проход / evidence |
| --- | --- |
| `useConfirm` | Source [confirm.tsx:65](../../src/overlays/confirm.tsx#L65), scoped FIFO/AbortSignal/generation reviewed в A3; дополнительный emitted ESM/Node SSR probe получил service внутри Host, confirm → false / prompt → null на сервере. Outside-host throw — явный контракт. |
| `useToast` | Source [toast.tsx:51](../../src/overlays/toast.tsx#L51), scoped callbacks, duration/focus pause reviewed в A3; SSR scoped service shape подтверждён, server toast DOM не создавался. Outside-host default no-op не классифицирован как дефект без требования throw. |
| `useRootikTheme` | Source [rootik-provider.tsx:36](../../src/theme/rootik-provider.tsx#L36), scoped context, local portal readiness и custom theme mode/seed preservation reviewed; emitted ESM SSR probe внутри light/minimal Provider получил mode=light/hasProvider=true. |
| `useRootikIcons` | Source [icon.tsx:29](../../src/icons/icon.tsx#L29); SSR probe внутри IconProvider получил size24; core и optional exports имеют одинаковую function identity. |
| `useNavRail` | Source [nav-rail.tsx:10](../../src/layout/nav-rail.tsx#L10); scoped SSR probe получил collapsed=true; outside-provider default false соответствует source. |
| `ROOTIK_ICON_DEFAULTS` | Source [icon.tsx:22](../../src/icons/icon.tsx#L22); readonly public shape size/strokeWidth, общий core/optional chunk. Runtime freeze не заявлен и не требовался. |
| `createTheme`, `getPresetTheme`, `themePresets`, `themeToCssVars` | Source [presets.ts](../../src/theme/presets.ts); emitted ESM Node probe выполнил 3 presets × dark/light: по 52 `--rk-*` переменных, без NaN/Infinity в результатах. Source trace seed/mode/pureBlack/default mapping; это finite normal-input coverage, не произвольное fuzzing и не contrast certification. |
| `srgbToOklch`, `oklchToSrgb`, `parseColorToOklch`, `formatOklch`, `contrastRatio` | Source [color.ts](../../src/theme/color.ts); проверены clamp/conversion/alpha formatting/safe fallback и contrast arithmetic. Emitted ESM probe проверил `[100,150,200]` roundtrip и opaque black/white ratio21. Theme parser — ограниченный permissive parser с fallback, отдельно от строгого accepted ColorPicker parser (DEC-020); не заявляется полноценная CSS Color grammar. |
| `extractThemeFromImage` | Source [extract.ts:174](../../src/theme/extract.ts#L174), declarations string/Blob/HTMLImageElement/ImageBitmap → Promise; browser guard до DOM, Blob objectURL cleanup и error/finally paths reviewed. Emitted ESM Node probe подтвердил отклонение с явным `requires a browser/WebView DOM environment`. Browser pixel/CORS/source variants не исполнялись в этом API probe. |
| `withRootikIcon` (optional) | Source [tabler.tsx:79](../../src/icons/tabler.tsx#L79), declaration factory принимает существующий Tabler function/forwardRef type, возвращает React FunctionComponent с обычным ref prop. Pure annotated curated calls и shared Icon context проверены source/ESM. Фабрика доступна только в optional entry; identity core Icon/hooks совпадает. |

Итого: 16 core non-component API + 1 новая optional factory, отдельно от 235 component/recipe строк. Type-only API не включены в runtime counts; их прослеживаемость обеспечивается public barrels и declaration graph.

## Ergonomics и границы

Новых подтверждённых ergonomics defects, требующих public redesign, нет. Native props/className/style forwarding и controlled callbacks рассматриваются в соответствующих waves; подтверждённые reset/form/readOnly проблемы A2 не переименованы в повторные API issues. Нельзя исправлять их массовыми breaking renames или новой зависимостью ради удобства reviewer.

Не проверены: все TS inference edge cases/все bundlers, Next/RSC integration beyond documented client boundary, все React19 minor versions, arbitrary malformed mathematical/theme inputs, runtime image loading/CORS/tainted canvas на всех четырёх видах source, AT/browser engines вне parent Chromium matrix. Родительский installed smoke подтверждает package isolation, реальную SSR/hydration, optional icons/fonts/assets и Text-only tree-shaking именно в своей fixture, а не для каждого экспортируемого контракта.

Дополнительный probe запускался официальным Node24.24 через `node /tmp/rootik-audit-a23/api-probe.mjs` против уже собранного ESM; результат:189 exports, private exports absent, shared icon identity,6 theme combinations, color roundtrip, scoped SSR hooks и ожидаемый server extractor rejection — pass. Полные baseline команды не повторялись без причины. Временный probe удаляется после передачи evidence; library/fixtures/package/lockfile не менялись.
