# Rootik 2.x

React 19 UI kit built **bottom-up** (backgrounds & color → surfaces & transparency → layout → components).
Stack: **Vite** (`vite.lib.config.ts`), **TypeScript** (strict), **hybrid styling** (modern CSS in `@layer rootik` + TypeScript token/attribute control), **Biome**, **Ladle**. Zero runtime dependencies except React peers.

## Session Start (Mandatory)

Before proposing architecture or writing code, read the project docs in `docs/`:

1. [docs/decisions.md](./docs/decisions.md) — permanent architectural & stack decisions (source of truth; do not contradict without explicit user approval).
2. [docs/rules.md](./docs/rules.md) — development rules and environment/workflow rules.
3. [docs/memory.md](./docs/memory.md) — active stage context and reusable building blocks.
4. [docs/todo.md](./docs/todo.md) — current stage tasks and backlog.
5. Check `docs/reference/` when working on visual design, colors, backgrounds, or components.

## Workflow

We work in structured stages, always following: **Discuss → Plan → Tasks → Implement → Stage Checkup**.

- Use the workspace skills in `.agents/skills/`:
  - `project-bootstrap` — orient at session/stage start.
  - `stage-planning` — run design discussion, write plan to `docs/plans/`, populate `docs/todo.md`, update `docs/memory.md`.
  - `ui-surface-craft` — implement visual layers, tokens, SVG textures, and Ladle playgrounds.
  - `rootik-component-architecture` — React 19 composition, explicit state ownership, effects/SSR/performance and strict TypeScript internals.
  - `rootik-component-a11y` — native semantics, keyboard/focus/forms/portals, WCAG criteria and measured accessibility evidence.
  - `rootik-component-stress` — reachable states/transitions, constrained containers, preferences and source/installed consumer verification.
  - `stage-checkup` — mandatory end-of-stage verification and `docs/` hygiene pass.
- Specialized workspace subagents live in `.agents/plugins/rootik-agents/agents/`:
  - `component-auditor` — primary component-quality reviewer; combines architecture/state ownership, accessibility, visual and consumer evidence in one read-only report.
  - `docs-steward` — audits and cleans `docs/` after stages.
  - `visual-auditor` — reviews CSS cascade, OKLCH contrast, transparency/blur performance, and SVG rules.
  - `api-architect` — reviews TypeScript contracts, public exports, and bundle surface.
- Built-in `browser` subagent can be used to visually inspect Ladle (`bun run dev` on `:61000`).

For acceptance of a new or substantially changed component batch, use the `component-auditor` profile against the named components and their real compositions. Reuse relevant verification evidence and bring in API/CSS specialists only where needed. A docs/tooling-only change does not trigger an audit of the whole catalogue. If the host cannot instantiate the workspace agent, read its profile and apply that workflow directly; do not claim a custom agent/tool ran when it did not.

Skill/agent routing, invocation examples and upstream attribution: [docs/guides/component-quality-workflow.md](./docs/guides/component-quality-workflow.md). Review requests stay read-only; confirmed findings become scoped implementation work when fixes are already authorized. Passing tests or the component inventory do not certify WCAG conformance.

## Commands

- `bun run clean` — drop build/test artifacts from the working tree
- `bun run dev` — Ladle `:61000`
- `bun run build` — `dist/` via `vite build --config vite.lib.config.ts` + `tsc -p tsconfig.build.json`
- `bun run check` — typecheck + biome + build + `scripts/check-dist.ts`

## Layout

- `src/` — shipped library code; `src/stories/` is Ladle-only
- `docs/` — project documentation & workspace artifacts (not shipped to npm):
  - `docs/decisions.md` — permanent architectural decisions
  - `docs/rules.md` — development rules & environment rules
  - `docs/todo.md` — task list
  - `docs/memory.md` — current stage context (pruned after each stage)
  - `docs/reference/` — visual & technical references
  - `docs/plans/` — stage & feature plans
  - `docs/scripts/` — temporary / verification / research scripts
- `.agents/` — Antigravity skills and workspace agents
- `scripts/` — build/release maintainer scripts (not in npm `files`)
- `.ladle/` — storybook shell; production story build → `.ladle/build/` (gitignored)
- `.github/workflows/` — CI + publish

## Publish

GitHub Release → `publish.yml` → npm. Tag `v2.0.0` must match `package.json` `2.0.0`.
Development branch: `reload`.
