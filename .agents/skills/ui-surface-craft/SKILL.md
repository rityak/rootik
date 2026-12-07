---
name: ui-surface-craft
description: >-
  Craft workflow for building modern CSS + TypeScript UI kit foundations:
  backgrounds, OKLCH color systems, transparency/elevation layers, layout
  primitives, baked static SVG textures, and interactive preview stories. Use
  when designing or implementing visual layers or UI components.
---

# UI Surface Craft

Build UI layers bottom-up with predictable cascade, accessible contrast, and smooth GPU compositing.

## Steps

1. **Ground in project contracts and references:**
   - Read `docs/decisions.md`, `docs/rules.md`, and `docs/memory.md`.
   - Inspect `docs/reference/` for target mood, lighting, transparency, borders, and density.
2. **Respect the hybrid CSS + TS architecture:**
   - Place all library styles inside the project's CSS `@layer` (e.g., `@layer rootik`).
   - Drive dynamic themes, surface levels, transparency, and variants through CSS custom properties (`--rk-*`) and semantic `data-*` attributes — never runtime CSS-in-JS injection.
   - Use `oklch()`, relative colors (`oklch(from ...)`), and `color-mix()` for color derivation and transparency.
   - Provide graceful fallbacks for `prefers-reduced-transparency` and `prefers-reduced-motion`.
3. **Keep SVG and compositing fast:**
   - Bake noise, grain, grids, and decorative patterns as static SVG (`data:image/svg+xml` or static assets).
   - Never animate live SVG filters (`feTurbulence`, `feGaussianBlur`, `feDisplacementMap`) over large areas or in combination with `backdrop-filter`.
   - Ensure icons and diagrams inherit `currentColor` and CSS variables.
4. **Ship a live playground with every layer/component:**
   - Add or update an interactive story (e.g., in `src/stories/` for Ladle) demonstrating realistic layering (background + transparent surfaces + content) and edge states.
   - When the dev server can run locally, visually verify the result (using the `browser` subagent if needed).
5. **Record reusable building blocks:**
   - Document newly created tokens, CSS helpers, or reusable primitives in `docs/memory.md` so subsequent tasks reuse them instead of duplicating logic.
