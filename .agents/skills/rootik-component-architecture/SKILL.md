---
name: rootik-component-architecture
description: >-
  Design, implement or review Rootik React 19 and strict TypeScript component
  internals: composition, state ownership, effects, render/browser performance,
  SSR and type safety. Use for component code changes and code-quality reviews;
  public export audits belong to api-architect and interaction checks to
  rootik-component-a11y/rootik-component-stress.
---

# Rootik Component Architecture

Improve the implementation without rewriting Rootik into a generic React application. Read the relevant `docs/decisions.md`, `docs/rules.md`, public props and nearby private helpers first. Existing ADRs and public contracts outrank upstream preferences.

## Read only what the task needs

- Structural props, compound components, context or controlled state: [composition-and-state.md](references/composition-and-state.md).
- Effects, renders, DOM work, async lifecycle, SSR or bundle work: [react-runtime.md](references/react-runtime.md).
- Type modeling, inference, narrowing or declarations: [typescript-contracts.md](references/typescript-contracts.md).
- Keyboard/forms/ARIA: use `rootik-component-a11y`; reachable runtime states: use `rootik-component-stress`; visual tokens/CSS: use `ui-surface-craft`.

## Review and implementation workflow

1. Name the invariant and caller obligations before judging the implementation. Separate accepted value, local draft, focus/activity and application-owned data; they are not interchangeable state.
2. Trace the real render and interaction path, including existing helpers such as `cx`, `useControllableState`, form/reset helpers, Portal/PortalScope, floating/dismissal and shared clocks. Reuse them rather than introducing a parallel abstraction.
3. Prefer the smallest local design that preserves native behavior and composition. A new provider, generic, cache, memo or utility needs more than stylistic justification. Do not add a runtime dependency or replace native HTML with a library.
4. Keep public API changes explicit. A review must not present a breaking rename or new component family as a routine cleanup. An implementation follows the approved stage scope and named-export/`src/index.ts` rules.
5. Verify behavior with the relevant existing fixtures. Run `bun run typecheck` and `bun run lint`; use `bun run build && bun run check:dist` when exports, declarations or module graphs change. `rootik-component-stress` defines runtime evidence.

For review, report a concrete correctness, state-ownership, type-safety or measured hot-path problem with `file:line`. Do not report upstream pattern mismatches, hypothetical rerenders or stylistic type preferences as defects. Use the `component-auditor` format for a unified component review; reviews do not edit files.

Distilled sources, exclusions and attribution: [provenance](../../../docs/reference/component-quality-skill-sources.md).
