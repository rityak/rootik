# Installed-package smoke fixture

After `bunx playwright install chromium`, run `bun run build && bun run check:consumer`. The runner packs the built library and extracts it into an OS temporary directory outside the repository. The fixture imports the real `rootik` exports from that tarball. Only the exact installed React peers and type packages are linked into its `node_modules`; the core phase cannot resolve Tabler. The optional phase then adds the installed Tabler peer explicitly.

The runner checks strict TypeScript consumption, Node SSR without browser globals, Chromium hydration and interactions in a prerendered production client, optional icons/fonts and their emitted resources. The core app starts with an open modal: server output omits the portal, then hydration must mount a native top-layer dialog that dismisses with Escape. It also reports raw/gzip core JS/CSS sizes and compares Text-only and whole-core builds with React externalized. These measurements are a baseline, not an absolute size budget.

Every fenced `tsx` example in the repository README and `docs/guides/*.md` is extracted into its own temporary module and typechecked against the unpacked package after the optional peer is linked. The runner reports the number of examples; errors identify the generated source filename, with the original document and line in its opening comment. Markdown itself is neither copied into the package nor modified by the check.

The fixture and tarball are always removed in `finally`. No install, lockfile changes, network downloads or publication occur during this check. Node, npm, tar and the installed Playwright Chromium must be available alongside the normal project toolchain. CI installs Chromium and its system dependencies before running this check.

The runner accepts both npm 11's array and npm 12's object of pack records from `npm pack --json`.

## Baseline — 2026-12-10

Snapshot from a successful `rootik@2.0.0` smoke run; the runner prints fresh measurements on every invocation. Gzip sizes sum the compressed assets individually.

| Asset / consumer | Raw bytes | Gzip bytes |
| --- | ---: | ---: |
| Packed core JS and shared chunk | 345,209 | 88,086 |
| Packed core CSS | 148,608 | 21,014 |
| Production fixture client, including React | 437,589 | 137,337 |
| Text-only library consumer, React external | 991 | 484 |
| All core exports, React external | 344,830 | 87,648 |

The core fixture has no optional font files or `@font-face` rules. The optional fixture emits all ten `.woff2` files and retains both OFL licenses in the installed package. The browser check confirms hydration, a working button/input/tab, the optional SVG icon and loaded Golos font. All forty-three current TSX documentation examples pass strict typechecking against the installed package.

Stage 6 adds installed Fieldset, Radio/RadioGroup, CheckboxGroup, NumberInput, Combobox and MultiSelect. The SSR app starts with an open Combobox inside a nested provider: its portal and list IDREF mount after hydration. The browser selects single/multiple values, checks the local dark provider, and submits native FormData with selected IDs rather than search text.


Stage 7 adds `workbench.tsx`: all 20 new exports are asserted in Node and rendered in the production fixture. Hydration exercises Pagination, SplitButton/Menu and Drawer/PasswordInput. Whole-core vs Text-only measurements also check feedback/content markers. Documentation coverage now includes the three Workbench recipes.


Sparse AreaChart samples are included in SSR/hydration. The server asserts that each sample title retains its label/value as text; SVG title children are passed as one string for React 19.


Stage 8 adds `stage8.tsx`: all 16 new exports are asserted and rendered in the installed production/SSR app. Hydration exercises DataTable sorting, Tree expansion, Editable and TokenField; submitted native data includes accepted ISO days, both date/range bounds and committed tokens. Calendar/reference time are explicit for deterministic hydration. Four more guide recipes bring strict documentation coverage to 16 examples. Lazy CopyButton factories, bounded inspectors/log tail and the shared clock remain tree-shakeable.


Stage 9 adds `desktop-actions.tsx`: all 7 desktop exports are asserted in Node and rendered in the installed app. Hydration opens Menubar/submenu, changes a menu radio, exercises ContextMenu Shift+F10/focus restore and Toolbar arrow navigation. One more compiled recipe brings documentation coverage to 17. The core import still cannot resolve Tabler; public MenuTriggerProps now includes keyboard handlers and optional mounted aria-controls.


Stage 10 adds `collections.tsx`: TreeSelect, SortableList and OverflowList are asserted/rendered from the tarball. Hydration chooses/reset an accepted hierarchical ID through a real Tree, submits native FormData, commits uncontrolled keyboard reordering and opens measured hidden actions. SSR preserves deterministic initial DOM and portal omission; two more recipes bring strict documentation coverage to 19. Single-instance overflow controls and native dialog ownership are also exercised in the source browser suite.

Stage 11 adds `color-controls.tsx`: ColorPicker/ColorSwatches and ColorValue are consumed from the tarball. Node SSR preserves canonical alpha values without browser globals. Hydration edits the color, selects a fully transparent named swatch, submits exactly the accepted CSS value and ID, then restores defaults via native reset. Two more strict recipes bring documentation coverage to 21.

Stage 12 adds `content-signals.tsx`: Timer/Spoiler/Indicator exports are asserted and rendered from the tarball. SSR and hydration preserve explicit reference time, hour/countdown rounding and full notification labels. Browser interactions preserve a Spoiler draft through collapse/expand and native indicator child actions. Two additional compiled examples bring documentation coverage to 23.

Stage 13 adds `application-services.tsx`: MasterDetail/ConfirmHost/ShortcutsSheet/TableOfContents and useConfirm are consumed from the tarball. SSR omits dialog portals and preserves deterministic initial panel/anchor DOM. Hydration retains a compact detail draft through Back, resolves a local confirmation, opens searchable Kbd help and focuses a real TOC target inside its scroll container. Three compiled recipes bring documentation coverage to 26. Source browser coverage includes pending native Modal focus repair and app history state retention.

Stage 14 adds `chart-families.tsx`: LineChart/Legend/BarChart/BarsList/Tracker are asserted from the tarball. Dedicated Node SSR checks prove unfilled Line geometry without gradient defs and retain null/negative data in native accessible tables. Hydration inspects shared-index values, toggles visible series, navigates categorical bars, activates ranking and keyboard status cells. Three compiled recipes bring documentation coverage to 29; Text-only still excludes charts.


Stage 15 adds `composition-charts.tsx`: all five composition/target exports are consumed from the tarball. Node SSR checks single-subnormal full rings, stacked aggregate totals beyond MAX_VALUE and missing Gauge without meter/needle. Hydration inspects a percent stack, toggles shared Donut/Waffle visibility, verifies integer cell allocation and raw unclamped scalar meter text. Three compiled recipes bring documentation coverage to 32. The Text-only consumer still excludes the new chart markers.


All 33 composition recipes are documented in11 additional standalone TSX modules (43 total) and independently SSR-rendered. `composition-recipes.tsx` verifies installed FormData/reset with native radio/checkbox and disabled omission, ConfirmHost cancel/accept, menu checkbox affecting a real table, Drawer navigation, Modal commit, toast undo, actual keyboard SplitPane resize and nested Provider isolation. Native checkbox is exercised through focus/Space; the visible label intentionally covers its clipped input.
