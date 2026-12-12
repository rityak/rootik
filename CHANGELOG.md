# Changelog

## [2.2.2] - 2026-12-12

- Allow dragging from empty TopBar slots in Tauri when `dragRegion` is enabled (#95, #96).

## [2.2.1] - 2026-12-12

- Fix `WindowControls variant="macos"` under `clarity="minimal"` so traffic-light glyphs remain hidden at rest and reveal on `:hover` / `:focus-within`, matching native macOS (#93).

## [2.2.0] - 2026-12-12

- Add custom themed popup mode for `Select` via `RootikProvider` `selectPopup="native" | "custom"` and per-component `Select` `popup="native" | "custom"` (`SelectPopupMode`), backed by Rootik's `Popover` + `MenuList` with keyboard navigation, typeahead, top-layer `<dialog>` Modal support, animated chevron, trailing SVG checkmark, and native form `name` submission (#88).
- Polish `.rk-menu-popover` and `.rk-menu-item` dropdown aesthetics with soft item radius, neutral hover fill, and crisp primary container selection state.

## [2.1.2] - 2026-12-12

- Fix `ChipGroup scrollable` clipping `.rk-chip:focus-visible` outward outline at vertical/leading edges into broken curved brackets (`padding: 4px; margin: -4px;`, matching `ButtonGroup`) (#90).

## [2.1.1] - 2026-12-12

- Fix `FileDrop` radius to respect `geometry="soft"` (`--rk-radius-md`) and hide the native `<input type="file">` with an accessible visually-hidden overlay instead of rendering unlocalized browser `Choose File / No file chosen` chrome (#84).
- Fix `NumberInput` to suppress duplicate native browser spin arrows and center the numeric value cleanly (#85).
- Fix `List variant="inset"` active `ListRow` styling under `clarity="minimal"` and `prefers-reduced-transparency` so it renders a clean container fill without a curved left bracket artifact (#86).
- Refine light mode default surface to a softer neutral gray (`#f2f2f2` range) and add symmetric `highContrastBg` prop on `RootikProvider` (pure `#ffffff` in light mode, pure `#000000` in dark mode; `pureBlack` remains as a backwards-compatible alias) (#87).

## [2.1.0] - 2026-12-12

- Add unified single-window desktop & calm web-panel chrome: `AppShell chrome="unified"`, seamless `TopBar bordered={false}`, desktop-first `BottomBar` (`layout="inline" | "stacked"`, `align`, `variant="bar" | "dock"`, roving keyboard navigation, and #77 fix), `SectionHeader variant="plain"`, `HeroBand`, `PageHeader`, `SettingsGroup`, `SettingsRow`, and `StatStrip`.
- Add OKLCH ambient gradient composition with external color/state influence: `blendOklch`, `composeAmbientGradient(theme, ambient, influence)`, `extractThemeFromPixels` with optional `influenceColor`/`influenceWeight`, `RootikProvider` `geometry="soft" | "sharp"`, `ambient`, `ambientInfluence`, and `Backdrop` `placement="full" | "top" | "edges"`.
- Add `Chip` and `ChipGroup`, `PowerButton` tactile `variant="tile" | "circle"` and `onTone="success"`, plus quiet/borderless variants for `Badge` (`plain`), `SegmentedControl` (`soft`, sans default), `Switch` (`pill`/`square` shape), `Tabs` (`pill`, `TabList` `bordered`/`end`), `SlashFilter` (`subtle`, `expandOnFocus`), `Select` (`soft`/`ghost`, `fitContent`), `Input` (`soft`), `CopyButton` (`inline`), and `Surface` (`radius="full"`, `tint`).
- Upgrade `List` (`variant="inset" | "divided" | "plain"`) and `ListRow` (`onSelect` stretched primary action with valid interactive leading/trailing slots, `trailingReveal="hover"`, inline `subtitle`), and modernize `LogView` (optional `referenceNow`, borderless aligned level grid, `sources` filter, `collapseLength`).
- Fix all open issues: Modal non-blurred scrim & WebKitGTK-safe `--rk-overlay-shadow` (#76), `BottomBar` horizontal active indicator (#77), `Prose` list markers under CSS resets (#78), `>= 4.5:1` contrast for `fgMuted`/`fgSecondary` on all surfaces (#79), `RootikProvider` theme-swap transition suppression (#80), and surface-agnostic `Stepper` inside `Modal` (#81). Harmonize Stage 4+ styles (`Tour`, `TokenField`, `Tree`, `SelectionBar`, `Pagination`, `SortableList`).

## [2.0.0] - 2026-12-11

- Verify 24 real component compositions and document host/child compatibility. Fix responsive bars and button groups, static ListRow content, table fields, floating-window surfaces and wrapped overlay/code actions. Keep retained TabPanel portals and native Modal focus attached to their owning panel. Add 27 browser regressions and installed-package composition checks; the complete suite passes 406 browser tests and 58 consumer TSX examples.

- Complete the remaining catalogue with static SvgArtwork, baked SvgBackdrop/SvgSurface, native MotionLayer, exact-text RollingNumber and CSS TextShimmer. Preserve Provider/reduced/forced-color fallbacks and verify public/historical catalogue accounting.

- Add viewport-bounded nonmodal FloatingWindow, Toolbar Dock/semantic separator, application-owned PowerButton, gap-safe interactive HoverCard and keyed target Tour. Include desktop lab, native pointer/focus/cleanup/browser/installed checks and three compiled examples.

- Add native CodeEditor with bounded text gutter, opt-in indentation/Tab escape and form/reset ownership; typed flat SchemaForm with current native controls, scalar projection, validity/errors and canonical submission. Include Editors Lab, browser/installed coverage and two compiled recipes.

- Add Avatar/AvatarGroup, source-keyed Thumbnail and ImageGrid, Modal Lightbox, native PinInput with OTP/paste/reset/completion ownership, and dependency-free UTF-8 QrCode with independent ZXing verification. Include Media Lab, installed SSR/hydration and three compiled examples.

- Add Histogram numeric bins and sample evidence, independent XY ScatterChart, readable sparse Heatmap and bounded hierarchical Treemap. Include static finite geometry, native tables/visibility/inspection, Distribution Charts Lab, 41 browser scenarios and installed SSR/hydration coverage.

- Document all 33 composition recipes with strict installed-package examples, SSR coverage and combined native form/reset, confirm, menu checkbox, navigation, dialog, toast undo and resize flows.
- Add signed absolute/percent StackedBarChart, nonnegative DonutChart and bounded WaffleChart composition, plus BulletChart/Gauge measurements with independent targets and ranges. Include overflow-safe geometry, native legends/data tables, static SVG, Composition Charts Lab and source/installed-package verification fixtures.

- Add LineChart, native Legend, grouped signed BarChart, immutable BarsList ranking and keyboard Tracker history. Share Area/Line Cartesian geometry with opt-in curve/visibility/data-table extensions while preserving Area defaults. Include accessible table clipping, finite extreme axes, matching minimal marker shapes, Chart Families Lab, 26 browser scenarios and three compiled recipes.

- Add responsive MasterDetail with preserved panel state, focus restoration and native Modal pin; scoped ConfirmHost/useConfirm FIFO confirm/prompt with async validation and cancellation; searchable ShortcutsSheet and fragment/history-aware TableOfContents. Include Application Services Lab, 27 browser scenarios, installed SSR/hydration and three compiled recipes.

- Add Timer elapsed/countdown with shared visibility-aware clock, pause/reset and one completion per run; measured Spoiler with focus-safe disclosure and local portals; anchored Indicator count/dot with accessible labels and RTL placement. Include Content Signals Lab, 20 browser scenarios, installed SSR/hydration and two compiled recipes.

- Add ColorPicker and ColorSwatches: finite OKLCH with alpha, strict text drafts, native chooser/channels, named palettes and native form/reset validation. Include color lab, installed SSR/hydration, 20 browser scenarios and two compiled recipes.

- Add TreeSelect with native form ownership and a searchable Tree dialog, generic SortableList with keyboard/pointer draft ordering, and priority OverflowList with one mounted action instance, native inert and focus repair.
- Add Collections Lab, installed-package/SSR checks and compiled recipes. Add Tree.onItemActivate separately from selection changes and opt-in focus management with Popover autoFocus.

- Add ContextMenu, MenuSub, MenuRadioGroup/Item, Menubar/Menu and Toolbar with keyboard/pointer lifecycle, native dialog portals and shared menu navigation. Add mounted menu IDREFs, typeahead and ArrowUp/Down trigger entry while preserving the existing Menu API.
- Add Desktop Actions Lab, installed-package/SSR coverage and compiled recipe. Start a complete grouped roadmap for the remaining release scenarios.

- Add 16 Data Workspace & Extended Forms components: DataTable, ColumnsMenu, SelectionBar, Tree, TokenField, SelectPanel, Editable, JsonView, LogView, StickToBottom, RelativeTime, FileDrop, Calendar, DatePicker, DateRange and RangeSlider.
- Add typed client/manual table behavior, page selection, draft filters, bounded inspectors/log following, shared opt-in relative clock, strict date-only forms and native FileList drop handling. Extend CopyButton with lazy async value factories.
- Add Data Workspace and Extended Forms labs, Showcase date/file settings, installed-package/SSR coverage and four compiled documentation recipes. Update the category audit to 119 core components and 76 matching release names.

- Clarify AreaChart missing samples: show sparse measurements, cycle default series colors, soften overlapping fills and wrap long legends. Make the NaN gap an explicit switch in Data Regression with a visible explanation.

- Add 20 application components: Spinner, Progress, ProgressRing, Skeleton, Meter, BusyOverlay, DataState, Breadcrumbs, Pagination, Stepper, Drawer, ButtonGroup, SplitButton, CopyButton, InputGroup, InputAddon, PasswordInput, Highlight, Truncate and Timeline.
- Add Application Workbench Lab and showcase Drawer settings, with native forms, real navigation links, Clipboard lifecycle, inert-aware local overlays and measured text tooltips.

- Add native Fieldset, Radio/RadioGroup, CheckboxGroup and NumberInput, with additive Field render-prop bindings for labels, descriptions and errors.
- Add searchable Combobox and MultiSelect with app-owned options/query, local themed portals, keyboard/IME interaction, native form values, required validation and reset support.
- Add Forms & Selection Lab, showcase settings, installed-package form/SSR coverage and consumer recipes; synchronize legacy Checkbox visuals with native form reset.

- Rebuild Rootik 2.0 on React 19, strict TypeScript and native CSS in `@layer rootik`, with zero mandatory runtime dependencies beyond React peers.
- Add OKLCH themes, local providers, image extraction, rich/minimal modes, atmospheric backdrops, surfaces and framed/flush application layouts.
- Add typography/Prose, optional offline Golos Text and IBM Plex Mono fonts, optional tree-shakeable Tabler adapters and content primitives.
- Add controls, native forms, bracket variants, navigation and opt-in desktop window chrome.
- Add native-dialog overlays, CommandPalette, Menu/Popover/Tooltip, toasts, Tabs/Accordion/compositional Table and SVG Sparkline/AreaChart telemetry.
- Stabilize portal readiness, nested dialog overlays, keyboard/focus behavior, Unicode tab relationships, sticky table scrolling and shared-index chart data.
- Add browser regressions, isolated npm tarball checks for types/SSR/hydration/assets/tree-shaking, consumer guides and integrated Ladle examples.
- Correct empty CommandPalette ARIA state, accept npm 11/12 pack output in consumer checks, and extend regressions for dismissal, controlled popups, live data and independent reduced preferences.

Rootik 2.0 is a breaking rewrite for React 19. The 1.x API, props and rendering engines are not preserved; start with the new consumer guides. The catalogue contains 173 core components, 29 optional icon adapters and 33 composition recipes. The quality audit retains 11 confirmed follow-ups after the A5-02 fix; see the [audit summary](https://github.com/rityak/rootik/blob/main/docs/reference/component-quality-audit-summary.md) and [compatibility results](https://github.com/rityak/rootik/blob/main/docs/reference/component-compatibility-results.md).
