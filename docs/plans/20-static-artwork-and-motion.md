# Stage 20 — Static Artwork & Motion

**Status:** Done

**Phase:** Stage Checkup complete

**Authorized:** full iterative roadmap, continuation 2026-12-10.

## Goal

Close SvgArtwork, SvgBackdrop, SvgSurface, MotionLayer, RollingNumber and TextShimmer in reload style, then accept all 87 original roadmap rows. Baseline: 167 core, 366 browser/format tests, 54 compiled TSX.

## Design / Technical Approach

- SvgArtwork: deterministic static circuit/grid/orbit paths, currentColor/semantic styling, decorative or explicitly named SVG, no filter/geometry engine.
- SvgBackdrop: baked static SVG mask assets on semantic background color; pointer-inert, bounded opacity, no live filters/canvas/listeners. SvgSurface composes current Surface with that decorative layer and foreground content; no extra blur. Minimal/reduced-transparency suppresses the backdrop while retaining the opaque Surface.
- MotionLayer: native div with optional CSS entrance motion; visible=false maps to native hidden/inert immediately. No deferred exit lifecycle or layout/gesture engine. Consumers retain ownership of focus when hiding interactive content; no timers or global listeners.
- RollingNumber: exact accessible formatted finite value/missing text, decorative per-character old/new digit tracks and CSS animation on accepted value changes. Static SSR initial state, no clock/tween/timer; punctuation/signs remain stable. Minimal/reduced preferences show the exact current text immediately.
- TextShimmer: optional semantic text sheen, string-only contents, CSS animation/gradient only in rich mode; plain readable text in minimal and each reduced preference. No images or generated style strings.
- Scope mode rules through existing Provider boundaries; native attributes/refs/class/style remain available, all CSS inside @layer rootik and no runtime deps.

## Non-Goals

Legacy SVG border/geometry engine, live SVG filters, raster generation, arbitrary timelines/physics, layout animation and compatibility with old props. Historical component names describe scenarios only.

## File Structure

`src/decor/` static artwork/backdrop/surface/motion, content numeric/text effects, CSS baked masks and preference fallbacks. Artwork & Motion Lab, guide/compiled examples, source/installed/SSR checks and final catalogue accounting.

## Verification Criteria

- Six public exports have meaningful SSR/browser scenarios, named/decorative SVG semantics, static masks/no filters, real native refs, Surface/content composition, exact numeric/missing/rapid-update text and hidden/inert motion.
- Light/dark rich/minimal, each reduced preference independently, nested Providers, narrow/large type, no horizontal overflow or console/page errors; CSS animations/gradients disabled as specified.
- Full check/stories/browser/consumer, compiled guides and installed SSR/hydration/native content; verify all current exports and 163 historical names (130 exact + 33 recipes), no unresolved roadmap rows/candidates/decor.
- Final API/CSS/docs review, catalogue/ADR/baseline/roadmap/todo/memory update and clean; complete overall goal only after all 87 rows are accepted.

## Acceptance — 2026-12-10

Check/stories pass, **379/379 browser/format/catalogue** (366 baseline + 12 artwork/motion + 1 accounting), installed tarball types/SSR/hydration/native flows and **56 compiled TSX**. All 173 core + 29 optional exports are accounted for once; all 163 historical UI names have 130 exact names or 33 accepted recipes. No unresolved candidate/decor/partial/needed scenario remains in the 87-row roadmap.

Live Ladle desktop and 360px/20px light/minimal/reduced: static artwork, baked masks, exact extreme number text and native contents remain readable with no page/console errors or document overflow. Independent reduced preferences/forced colors/nested Providers pass; QR contrast remains machine-readable. API/CSS/docs reviewed, DEC-029/catalogue/roadmap/baseline updated. Final clean completed; owned Ladle stopped. Overall goal complete; further work requires a separate stage.
