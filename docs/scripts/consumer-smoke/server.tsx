import assert from "node:assert/strict";
import { renderToString } from "react-dom/server";
import * as Rootik from "rootik";
import { ConsumerApp } from "./app";

assert.equal(typeof window, "undefined");
assert.equal(typeof document, "undefined");
assert.equal(typeof Rootik.Modal, "function");
assert.equal(typeof Rootik.CommandPalette, "function");
assert.equal(typeof Rootik.extractThemeFromImage, "function");
assert.equal(typeof Rootik.extractThemeFromPixels, "function");
assert.equal(typeof Rootik.composeAmbientGradient, "function");
assert.equal(typeof Rootik.blendOklch, "function");
for (const component of [
  Rootik.Chip,
  Rootik.ChipGroup,
  Rootik.HeroBand,
  Rootik.PageHeader,
  Rootik.SettingsGroup,
  Rootik.SettingsRow,
  Rootik.StatStrip,
  Rootik.Fieldset,
  Rootik.Radio,
  Rootik.RadioGroup,
  Rootik.CheckboxGroup,
  Rootik.NumberInput,
  Rootik.Combobox,
  Rootik.MultiSelect,
  Rootik.Spinner,
  Rootik.Progress,
  Rootik.ProgressRing,
  Rootik.Skeleton,
  Rootik.Meter,
  Rootik.BusyOverlay,
  Rootik.DataState,
  Rootik.Breadcrumbs,
  Rootik.Pagination,
  Rootik.Stepper,
  Rootik.Drawer,
  Rootik.ButtonGroup,
  Rootik.SplitButton,
  Rootik.CopyButton,
  Rootik.InputGroup,
  Rootik.InputAddon,
  Rootik.PasswordInput,
  Rootik.Highlight,
  Rootik.Truncate,
  Rootik.Timeline,
  Rootik.DataTable,
  Rootik.ColumnsMenu,
  Rootik.SelectionBar,
  Rootik.Tree,
  Rootik.TokenField,
  Rootik.SelectPanel,
  Rootik.Editable,
  Rootik.JsonView,
  Rootik.LogView,
  Rootik.StickToBottom,
  Rootik.RelativeTime,
  Rootik.FileDrop,
  Rootik.Calendar,
  Rootik.DatePicker,
  Rootik.DateRange,
  Rootik.RangeSlider,
  Rootik.ContextMenu,
  Rootik.MenuSub,
  Rootik.MenuRadioGroup,
  Rootik.MenuRadioItem,
  Rootik.Menubar,
  Rootik.MenubarMenu,
  Rootik.Toolbar,
  Rootik.LineChart,
  Rootik.Legend,
  Rootik.BarChart,
  Rootik.BarsList,
  Rootik.Tracker,
  Rootik.StackedBarChart,
  Rootik.DonutChart,
  Rootik.WaffleChart,
  Rootik.BulletChart,
  Rootik.Gauge,
  Rootik.Avatar,
  Rootik.AvatarGroup,
  Rootik.Thumbnail,
  Rootik.ImageGrid,
  Rootik.Lightbox,
  Rootik.PinInput,
  Rootik.QrCode,
  Rootik.CodeEditor,
  Rootik.SchemaForm,
  Rootik.FloatingWindow,
  Rootik.Dock,
  Rootik.DockSeparator,
  Rootik.PowerButton,
  Rootik.HoverCard,
  Rootik.Tour,
  Rootik.SvgArtwork,
  Rootik.SvgBackdrop,
  Rootik.SvgSurface,
  Rootik.MotionLayer,
  Rootik.RollingNumber,
  Rootik.TextShimmer,
  Rootik.Histogram,
  Rootik.ScatterChart,
  Rootik.Heatmap,
  Rootik.Treemap,
  Rootik.MasterDetail,
  Rootik.ConfirmHost,
  Rootik.ShortcutsSheet,
  Rootik.TableOfContents,
  Rootik.Timer,
  Rootik.Spoiler,
  Rootik.Indicator,
  Rootik.ColorPicker,
  Rootik.ColorSwatches,
  Rootik.TreeSelect,
  Rootik.SortableList,
  Rootik.OverflowList,
])
  assert.equal(typeof component, "function");
const html = renderToString(<ConsumerApp />);
assert.match(html, /Installed compatibility header/);
assert.match(html, /Installed static row/);
assert.match(html, /Installed media/);
assert.match(html, /Installed editors/);
assert.match(html, /Installed desktop environment/);
assert.match(html, /Installed artwork and motion/);
assert.match(html, /Installed network artwork/);
assert.match(html, /rk-number-digit/);
const motionHTML = renderToString(
  <Rootik.RootikProvider>
    <Rootik.RollingNumber value={Number.MIN_VALUE} />
    <Rootik.RollingNumber value={Number.NaN} />
    <Rootik.MotionLayer visible={false}>Hidden retained content</Rootik.MotionLayer>
  </Rootik.RootikProvider>,
);
assert.match(motionHTML, /5e-324/);
assert.match(motionHTML, /hidden="" inert=""/);
assert.doesNotMatch(motionHTML, /NaN|Infinity|<filter|<animate/);
assert.doesNotMatch(html, /rk-floating-window|rk-tour-title/);
assert.match(html, /line one/);
assert.match(html, /АЁ/);
assert.match(html, /Привет 🌍/);
assert.match(html, /one-time-code/);
assert.match(html, /Проверка установленного Rootik/);
assert.match(html, /rk-area-chart/);
assert.match(html, /<title>Proxy: 2<\/title>/, "Sparse sample titles must survive SSR as text");
assert.match(html, /Count:/);
assert.match(html, /Installed menubar/);
assert.match(html, /Installed collections/);
assert.equal(typeof Rootik.useConfirm, "function");
assert.match(html, /Installed composition recipes/);
assert.match(html, /Installed recipe routes/);
assert.match(html, /Installed recipe panel width/);
assert.match(html, /Installed composition charts/);
assert.match(html, /Installed distribution charts/);
assert.match(html, /Installed histogram samples/);
assert.match(html, /Installed North \/ Installed Zero/);
const distributionHTML = renderToString(
  <Rootik.RootikProvider>
    <Rootik.Histogram data={[-Number.MAX_VALUE, Number.MAX_VALUE]} />
    <Rootik.ScatterChart series={[{ id: "s", label: "Pairs", data: [{ id: "p", x: 2, y: null }] }]} />
    <Rootik.Treemap nodes={[{ id: "empty", label: "Empty branch", value: 100, children: [] }]} />
  </Rootik.RootikProvider>,
);
assert.doesNotMatch(distributionHTML, /NaN|Infinity|rk-treemap-leaf/);
assert.match(distributionHTML, /<td>—<\/td>/);
assert.match(html, /Installed stacked routes data/);
assert.match(html, /Installed bullet measurement/);
assert.match(html, /aria-valuetext="150 GB"/);
const compositionHTML = renderToString(
  <Rootik.RootikProvider>
    <Rootik.DonutChart
      label="Pure SSR donut"
      items={[{ id: "single", label: "Only share", value: Number.MIN_VALUE }]}
    />
    <Rootik.StackedBarChart
      label="Pure SSR stacks"
      categories={[{ id: "one", label: "Only category" }]}
      series={[
        { id: "a", label: "A", data: [Number.MAX_VALUE] },
        { id: "b", label: "B", data: [Number.MAX_VALUE] },
      ]}
    />
    <Rootik.Gauge label="Pure SSR missing gauge" value={Number.NaN} />
  </Rootik.RootikProvider>,
);
assert.doesNotMatch(compositionHTML, /NaN|Infinity|<meter/);
assert.match(compositionHTML, /rk-donut-segment/);
assert.match(compositionHTML, /Pure SSR stacks data/);
assert.match(compositionHTML, /e\+308/);
assert.match(html, /Installed chart families/);
assert.match(html, /Installed traffic lines data/);
assert.match(html, /Installed category comparison data/);
assert.match(html, /Second interval: Failure/);
const lineHTML = renderToString(
  <Rootik.RootikProvider>
    <Rootik.LineChart label="Pure SSR line" series={[{ id: "x", label: "SSR data", data: [1, null, -2] }]} />
  </Rootik.RootikProvider>,
);
assert.doesNotMatch(lineHTML, /linearGradient|rk-area-chart-fill/);
assert.match(lineHTML, /Pure SSR line data/);
assert.match(lineHTML, /<td>—<\/td>/);
assert.match(lineHTML, /<td>-2<\/td>/);
assert.match(html, /Installed application services/);
assert.match(html, /rk-master-detail/);
assert.match(html, /href="#installed-routing"/);
assert.match(html, /Installed content signals/);
assert.match(html, /1:01:01/);
assert.match(html, /01:01/);
assert.match(html, /120 installed notifications/);
assert.match(html, /rk-spoiler/);
assert.match(html, /Installed color controls/);
assert.match(html, /oklch\(0.7 0.1 240 \/ 0.4\)/);
assert.match(html, /rk-color-swatches/);
assert.match(html, /rk-sortable-list/);
assert.match(html, /rk-overflow-list/);
assert.match(html, /Installed file region/);
assert.doesNotMatch(html, /<dialog/);
assert.match(html, /consumer-profile/);
assert.match(html, /aria-labelledby=/);
assert.doesNotMatch(html, /role="listbox"/);
assert.match(html, /rk-progress-ring/);
assert.match(html, /rk-timeline/);
assert.match(html, /<mark>Rootik<\/mark>/);
assert.match(html, /aria-current="page"/);
assert.match(html, /Installed child/);
assert.match(html, /2026-12-09/);
assert.match(html, /rk-calendar-grid/);
assert.match(html, /rk-json-view/);
process.stdout.write(html);
