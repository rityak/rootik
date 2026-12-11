# Rootik

Dark-first React UI toolkit (**2.x**): Vite library build, TypeScript, plain CSS, zero runtime dependencies besides React.

For AI agents building applications: start with the [concise Rootik guide](https://github.com/rityak/rootik/blob/main/docs/guides/ai-agents.md). [llms.txt](https://github.com/rityak/rootik/blob/main/llms.txt) links to the guide and focused API documentation.

## Requirements

- [Bun](https://bun.sh) (`packageManager` in `package.json`)
- Node 24+ (CI)

## Scripts

| Command | Description |
| --- | --- |
| `bun install` | Install dependencies |
| `bun run clean` | Remove `dist/`, Ladle build, test artifacts, `*.tgz` |
| `bun run dev` | Ladle on [http://localhost:61000](http://localhost:61000) |
| `bun run build` | `dist/` for npm |
| `bun run check` | Typecheck, Biome, build, dist layout check |

## Consumer

Requires React 19 and React DOM 19 as peers. Install the kit into your application:

```sh
bun add rootik react react-dom
```

```tsx
import "rootik/styles.css";
import { Button, Heading, RootikProvider, Stack, Surface, Text } from "rootik";

export function App() {
  return (
    <RootikProvider theme="oneDarkNight" mode="dark">
      <Surface padding="md" border>
        <Stack gap={3}>
          <Heading level={2}>Connections</Heading>
          <Text tone="secondary">Your workspace is ready.</Text>
          <Button variant="primary">Connect</Button>
        </Stack>
      </Surface>
    </RootikProvider>
  );
}
```

Load the stylesheet once in the application entry. Rootik uses native CSS in `@layer rootik`; application styles can override it. The core has no runtime dependencies beyond React peers and loads no fonts or icon package.

- [Application states, navigation, Drawer and compound controls](https://github.com/rityak/rootik/blob/main/docs/guides/application-workbench.md)
- [DataTable, Tree, filters, JSON and log inspectors](https://github.com/rityak/rootik/blob/main/docs/guides/data-workspace.md)
- [Files, ISO dates, date ranges and token fields](https://github.com/rityak/rootik/blob/main/docs/guides/extended-forms.md)
- [Desktop menus, context actions and keyboard toolbars](https://github.com/rityak/rootik/blob/main/docs/guides/desktop-actions.md)
- [Categorical bars, line curves, legends, ranking and status history](https://github.com/rityak/rootik/blob/main/docs/guides/categorical-and-line-charts.md)
- [Static SVG artwork, surfaces and reduced-safe text/motion](https://github.com/rityak/rootik/blob/main/docs/guides/artwork-and-motion.md)
- [Floating windows, Dock, power state, HoverCard and Tour](https://github.com/rityak/rootik/blob/main/docs/guides/desktop-environment-and-guidance.md)
- [Native code editing and typed schema forms](https://github.com/rityak/rootik/blob/main/docs/guides/editors-and-schema-forms.md)
- [Avatars, images, Lightbox, native OTP and local QR](https://github.com/rityak/rootik/blob/main/docs/guides/media-and-code-entry.md)
- [Numeric histograms, XY scatter, sparse matrices and treemaps](https://github.com/rityak/rootik/blob/main/docs/guides/distributions-and-matrices.md)
- [Signed stacks, composition charts, targets and gauges](https://github.com/rityak/rootik/blob/main/docs/guides/composition-and-targets.md)
- [Responsive master/detail, confirmation queues, shortcuts and contents](https://github.com/rityak/rootik/blob/main/docs/guides/application-services-and-navigation.md)
- [Timers, measured disclosures and notification indicators](https://github.com/rityak/rootik/blob/main/docs/guides/measured-content-and-time.md)
- [Color editing, transparency and named palettes](https://github.com/rityak/rootik/blob/main/docs/guides/color-controls.md)
- [Tree selection, pointer/keyboard ordering and measured overflow](https://github.com/rityak/rootik/blob/main/docs/guides/collections.md)
- [Component compatibility, slots and real composition lab](https://github.com/rityak/rootik/blob/main/docs/guides/component-compatibility.md)
- [All 33 composition recipes](https://github.com/rityak/rootik/blob/main/docs/guides/composition-recipes.md)
- [Getting started and API catalogue](https://github.com/rityak/rootik/blob/main/docs/guides/getting-started.md)
- [Themes, layout and controlled forms](https://github.com/rityak/rootik/blob/main/docs/guides/theming-and-composition.md)
- [Forms, validation and searchable selection](https://github.com/rityak/rootik/blob/main/docs/guides/forms-and-selection.md)
- [Overlays, accessibility, SSR and browser requirements](https://github.com/rityak/rootik/blob/main/docs/guides/overlays-and-ssr.md)

Optional offline fonts: import `rootik/fonts.css`. Optional Tabler icons: install `@tabler/icons-react` and import adapters from `rootik/icons`. These additions are independent of the core.

Rootik **2.0.0** is the React 19 rewrite: 173 core components, 29 optional icon adapters and 33 composition recipes. Upgrading from 1.x requires migration to the new API; legacy props and engines are not preserved. See the [changelog](CHANGELOG.md), [getting started guide](https://github.com/rityak/rootik/blob/main/docs/guides/getting-started.md) and [known limitations](https://github.com/rityak/rootik/blob/main/docs/reference/component-quality-audit-summary.md). A5-02 from that audit was resolved in the compatibility stage; 11 findings remain tracked in [docs/todo.md](https://github.com/rityak/rootik/blob/main/docs/todo.md).

## Verification

```sh
bun install --frozen-lockfile
bunx playwright install --with-deps chromium
bun run check
bun run build:stories
bun run check:browser
bun run check:consumer
bun run clean
```

`check:browser` verifies behavior and rendering in Chromium. `check:consumer` installs the actual npm tarball into an isolated fixture, checks types, SSR/hydration, optional assets and tree-shaking. Build the library before running it. Details and coverage limits: [verification guide](https://github.com/rityak/rootik/blob/main/docs/scripts/verification/README.md).

## Publish

1. `npm version patch|minor|major` → tag `v2.x.x` must match `package.json`.
2. `git push --follow-tags`
3. GitHub Release → [publish workflow](.github/workflows/publish.yml) (npm Trusted Publishing).

## Repository layout

| Path | In git | Purpose |
| --- | --- | --- |
| `src/` | yes | Library source, stories under `src/stories/` (dev only) |
| `scripts/` | yes | `check-dist.ts`, `clean.ts` — no runtime in the package |
| `.ladle/` | yes | Ladle config + preview styles; build output → `.ladle/build/` (ignored) |
| `docs/` | yes | Plans, guides, catalogue, references and verification fixtures |
| `.agents/` | yes | Project skills and workspace agent profiles |
| `AGENTS.md` | yes | Project workflow, commands and agent routing |
| `.github/workflows/` | yes | CI and npm publish |
| `dist/` | no | `bun run build` — published to npm |
| `node_modules/` | no | dependencies |

Root-level `package.json`, `tsconfig*.json`, `vite*.config.ts` and `biome.json` contain toolchain configuration.

## Branch

Stable releases are published from **`main`**. Development branch: **`reload`**. Release line: **2.x**.
