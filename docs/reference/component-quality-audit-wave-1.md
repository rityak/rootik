# Stage 22 / A1 — Foundation, typography и icons

**Дата:** 2026-12-11. **Scope:**24 core +29 optional adapters +7 recipes. Рабочее дерево `reload`, HEAD `61ad0f580599549366e5bc8e6f88ae03293f044d`; сравнение происхождения дефектов не выполнялось. Профили component-auditor и visual-auditor применены напрямую основным агентом; architecture/a11y/stress/visual skills прочитаны. Исходники и fixtures не изменялись.

## Confirmed findings

<a id="a1-01"></a>

### A1-01 — Medium: muted role используется для обычного текста с недостаточным контрастом

**Source:** [presets.ts:198](../../src/theme/presets.ts#L198) (`fgMuted` и target3.0), [typography.css:40](../../src/typography/typography.css#L40) (`Text tone=muted`), [typography.css:106](../../src/typography/typography.css#L106) (`Label` default). **Affected:**RootikProvider/createTheme tokens, Text, Label; остальные consumers muted — кандидаты для проверки конкретной rendered пары, не автоматически confirmed.

**State/repro:** `<RootikProvider theme="oneDarkNight" mode="dark" clarity="rich"><Surface><Label>Сервер</Label><Text tone="muted">Обязательное описание</Text></Surface></RootikProvider>`. Chromium159,13px provider; Text13px/400, Label11.0006px/500. Оба несут информацию; inactive/decoration/large-text исключения не применяются.

**Expected:**4.5:1 для этого обычного текста по [SC1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). **Observed:**computed foreground, преобразованный canvas в sRGB, `[111,117,125,255]`, фактическая непрозрачная поверхность `[22,25,30,255]`; ratio **3.7893250040491315**. На elevated того же preset — примерно 3.27. Контраст считался по цветам дизайна без antialias pixels; opacity, ancestor filter и изображения в probe отсутствуют.

**Measurement matrix:**3presets ×dark/light ×rich/minimal ×4opaque materials ×4roles(Text primary/secondary/muted,Label)=192pairs;36failed, все rich muted/Label. Ниже ratio muted и Label совпадает; значения округлены только для таблицы, решения принимались по полному значению.

| Preset / rich mode | surface | raised | recessed | elevated |
| --- | ---: | ---: | ---: | ---: |
| oneDarkNight/dark | 3.7893 | 3.4802 | 3.9749 | 3.2690 |
| oneDarkNight/light | 4.7668 | 4.4000 | 4.1973 | 4.9708 |
| cobaltMonolith/dark | 4.1256 | 3.8986 | 4.2771 | 3.7168 |
| cobaltMonolith/light | 4.7500 | 4.4136 | 4.1833 | 4.9559 |
| obsidianAmber/dark | 4.0637 | 3.8213 | 4.2281 | 3.6261 |
| obsidianAmber/light | 4.7607 | 4.3942 | 4.1917 | 4.9676 |

**Source cause:**тема гарантирует muted всего3.0 против workspace, но normal text11–13px использует этот токен, также на более светлых dark elevated surfaces. **Follow-up:**поднять гарантию информационного muted по всем разрешённым opaque surfaces либо выбрать полноценную текстовую роль для labels/descriptions; сохранить hue и перепроверить dark/light всех presets. Это один root cause; не размножать finding по каждому label.

<a id="a1-02"></a>

### A1-02 — Medium: reduced transparency меняет первый client tree Backdrop при hydration

**Source:** [backdrop.tsx:134](../../src/backdrop/backdrop.tsx#L134), state initializer `typeof window !== "undefined" ? matchMedia(...).matches : false`; usesCanvas и decorative children зависят от него. **State:**SSR RootikProvider rich с default/baked Backdrop и client preference `prefers-reduced-transparency:reduce`.

**Minimal repro:**получить server `renderToString(<RootikProvider><Backdrop mode="baked"/><Text>Backdrop hydration</Text></RootikProvider>)` без window/document; установить CDP `Emulation.setEmulatedMedia` feature reduced-transparency=reduce **до** `hydrateRoot` с тем же JSX. Передать `onRecoverableError` в hydrateRoot.

**Expected:**первый client render совпадает с server snapshot, preference применяется без hydration recovery (SSR rule). **Observed:**ровно1recoverable hydration mismatch; diff удаляет `<canvas className="rk-backdrop-canvas" width="320" height="200">` и grain node, React регенерирует дерево. После recovery canvas0, preference=true. Это проверка recovery callback, не только разница static HTML. **Cause:**server initializer false, browser initializer true. **Follow-up:**детерминировать initial snapshot и синхронизировать preference после mount/через подходящий SSR snapshot; повторить rich default/baked/animated и initial reduced transparency без suppressHydrationWarning.

### Общая причина A7-02 — native hidden перекрывается display

Дополнительно реально проверены Stack, Grid, Icon, Label, CodeBlock, Callout с `hidden=true`. Computed display соответственно flex/grid/inline-flex/inline-flex/flex/flex; у всех rects1. Кнопка внутри скрытого Stack остаётся видимой в getByRole. Единственный общий finding и полный confirmed список — [A7-02](component-quality-audit-wave-7.md#a7-02). Source locations: [layout-blocks.css:72](../../src/primitives/layout-blocks.css#L72), [icon.css:3](../../src/icons/icon.css#L3), [typography.css](../../src/typography/typography.css). Не учитывать эту причину повторно как A1-defect.

## Coverage и исполненные evidence

Прочитаны все24core implementations и props, все29aliases и общий Tabler adapter, theme/color/extractor/context и CSS foundation/typography/icons/fonts; recipes appearance-settings,scope,card,chart-panel,spacer,section-label,scroller прочитаны как конкретные функции из guide. Public API отдельным проходом — [API report](component-quality-audit-api.md).

- `bun /tmp/rootik-stage22-a1-ssr.ts`:24/24core exports реально вызваны через renderToString с корректными props, повторный render совпадает. Это sourceSSR, не per-row hydration. Семь EXACT guide recipe functions извлечены в OS-temp modules с source imports, каждая SSR-rendered; StatRecipe дополнительно передан A6.
- `bun /tmp/rootik-stage22-a1.ts`:Chromium159.0.8154.6 revision1255, viewport1280×900, default density/LTR, provider13px; full recursively expanded real CSS. Все29optional adapters реально SSR-rendered и вставлены в browser DOM:29role=img wrappers с собственным label, один innerSVG с aria-hidden=true каждый. Это named render/name smoke; не взаимодействия/AT и не29installed package executions.
- 192opaque rendered color pairs и6hidden consumers измерены как описано выше. Screenshot открыта и просмотрена. Статический DOM probe не использовал app reimplementation. Recovery probe bundle использовал исходные компоненты с React development, тот же markup server/client.
- Live Ladle `http://localhost:61000/?story=typography-lab--typography-lab` и `?story=surfaces-lab--surfaces-lab`:1440×1000,13px,rich/dark,system reduced-motion. Обе screenshots открыты; видимая кириллица/латиница, headings/prose/code/mono и поверхность просмотрены. Computed font-family Golos Text/IBM Plex Mono; это не полный glyph/font-fallback audit. Внешний shell blur22px, nested shell внутри workspace blur:none, background opaque oklch(0.213 0.01 255). Console/page errors0. Существующий regression nested rich Provider внутри minimal и independent reduced preferences повторён в fresh379-suite.
- CSS dedicated pass:shipped CSS @layer rootik; режимные descendant rules используют scoped Provider, blur встречается в shell/chrome и разрешённом modal backdrop; live animated SVG filters/will-change не найдены. feTurbulence только в статическом dataSVG grain; Backdrop320×200,cap36ms,hidden/reduced RAF stop и cleanup прослежены source. Это bounded source review, не GPU profiling.

## Not verified

AT отсутствует; Firefox/WebKit/целевые WebView не исполнялись. Browser zoom200%, text-only resize200%, text spacing, все glyph/fallback/platform fonts и contrast на image/blur/translucent gradients не проверены. Измеренные opaque пары и отдельные Ladle regions не дают visual pass всем exported элементам. Narrow360px/20px tests покрывают свои fixtures; это не200%zoom. Decorative unnamed icons проверены source contract; own browser29-case probe использовал named state.

## Cleanup

Собственные Chromium закрыты finally. Ladle остановлен, все audit OS-temp probes/logs/screenshots удалены основным агентом после итоговой сверки; сохранённые результаты находятся в этом отчёте, [baseline](component-quality-audit-baseline.md) и [ledger](component-quality-audit-ledger.md).
