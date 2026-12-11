---
name: ui-surface-craft
description: >-
  Build and review Rootik visual quality: semantic OKLCH surfaces, dense layout,
  Cyrillic typography, icons and CSS motion. Use for visual component changes
  and Ladle polish; use rootik-component-a11y for interaction/accessibility
  contracts and rootik-component-stress for state and composition verification.
---

# Rootik Visual Craft

Make the existing Rootik design clearer without replacing its visual system. Project paths below are relative to the repository root. Read `docs/decisions.md`, `docs/rules.md`, current context and the relevant `docs/reference/` before proposing a visual change.

## Route to the work

- Text, icons, color pairs, truncation, density, translated/RTL layout or UI wording: read [perception-and-layout.md](references/perception-and-layout.md).
- Surfaces, SVG, animation or preference fallbacks: read [surfaces-and-motion.md](references/surfaces-and-motion.md).
- Keyboard/focus/forms/announcements: use `rootik-component-a11y`.
- State coverage, containers, SSR or installed consumers: use `rootik-component-stress`.

Read only the references the task needs. Review requests stay read-only; implementation requests authorize the relevant local changes.

## Rootik constraints

- Keep `@layer rootik`, semantic `--rk-*` roles and TS custom properties/data attributes. Provider mode selectors stay inside `@scope (.rk-root) to (.rk-root)`; verify the inner Provider independently.
- Preserve the monolithic hairline composition, 13px-scaled density, Golos Text/IBM Plex Mono and current icon geometry. Do not import generic shadow/radius/press-scale values, new palettes/fonts or a motion library.
- Keep blur on approved shell/modal-backdrop layers; nested workspaces and surfaces must not compound it. Bake background textures/SVG masks and keep icon/artwork paths on semantic colors/currentColor. Machine-readable QR paper/ink is a documented exception, not an arbitrary-color defect.
- Minimal, reduced-motion and reduced-transparency preserve usable static opaque content. Do not retain fades/spinners/gradients merely because an upstream recipe allows them; follow Rootik's contracts. Preserve readable forced-colors output.

## Work from evidence

Inspect the real component under RootikProvider, its consumer layout and its existing Ladle story. A static fragment with invented tokens or a screenshot without a state/width is insufficient evidence of the final result.

Prefer correcting or reusing an existing primitive/token before adding a wrapper or token. An explicit, consistent project choice is not a defect because another design guide prefers something else. Do not hide lost content with root overflow clipping, smaller type or removing controls.

For implementation, update a useful Ladle story with the affected states and inspect it at normal and constrained sizes. Check changes to a shared token in representative consumers, not just its swatch. Retain readable labels/full values in static and disabled states. For review, report observed failures and concrete source causes separately from unverified visual leads.

Use the component auditor's unified severity/evidence format when reviewing a component batch; do not generate a second conflicting report. Promote durable changes to project docs and finish with the checks required by `stage-checkup` for the actual scope.

Distilled source, deliberate exclusions and license: [provenance](../../../docs/reference/component-quality-skill-sources.md).
