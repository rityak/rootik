# Stage 18 — Editors & Schema Forms

**Status:** Done

**Phase:** Stage Checkup complete

**Authorized:** complete iterative roadmap, continuation 2026-12-10.

## Goal

Close CodeEditor and SchemaForm using existing native form contracts. Baseline: 159 core, 336 browser/format tests, 49 compiled TSX.

## Design / Technical Approach

- CodeEditor is an accessible native textarea with a bounded decorative line-number gutter, mono typography, local scroll synchronization and optional Tab/Shift+Tab indentation. Tab capture defaults off; Ctrl+M toggles it when enabled, instructions are linked via a mounted description. Default/controlled text, native attributes/ref/forms/reset/disabled/readOnly/IME and accepted selection ownership remain explicit. No syntax parser, contenteditable, global shortcut or editor dependency.
- SchemaForm is a native form built from a flat, typed field schema: text/email/url/password/textarea/number/checkbox/select, using current Field and controls. Unique names, bounded fields/options and explicit invalid-schema state protect materialization. Values are string/finite number/null/boolean, projected through the schema. Unknown select values render empty; native FormData reflects actual mounted controls. Controlled/default values and schema defaults, errors/custom validity, required/min/max/step/pattern, disabled and reset remain native. Optional onSubmitValues receives known enabled canonical values after native validity; default native submission is retained when absent.
- Synchronous external error messages render through Field and native customValidity. Validation policy, async requests, nested JSON schema/ref resolution, transport and persistence remain application concerns. No eval or runtime schema library.
- Existing tokens, @layer rootik, SSR determinism, native refs and local layouts; no new dependencies/blur/animation.

## Non-Goals

IDE/language server, syntax highlighter, multi-cursor, collaboration/virtualization, arbitrary JSON Schema, nested arrays/objects, async validation engine and legacy props. Desktop/decor stages remain required.

## File Structure

`src/editors/code-editor.tsx`, `src/editors/schema-form.tsx`, private schema model/CSS; broaden existing form reset helper to native textarea. Editors Lab, guide and source/installed/SSR verification.

## Verification Criteria

- Code editing/selection/indent/outdent, Tab escape/default navigation, IME/native forms/reset/controlled rejection/disabled/readOnly, bounded gutter/scroll/narrow layout.
- Schema values and native FormData agree for each field kind; required/constraints/errors, native disabled omission, accepted/rejected updates, dynamic schema, reset/cancel, duplicate/oversized definitions and safe field names.
- Preserve existing browser and installed behavior; add compiled examples, SSR/hydration/native flows, live Ladle, API/CSS/docs review and clean before stage 19.

## Acceptance — 2026-12-10

Check/stories pass, 351/351 browser/format tests including 15 editor/schema scenarios, installed tarball types/SSR/hydration/native flows and 51 compiled TSX. A 6000-line native input event renders a bounded single text-node gutter; ordinary typing/indentation and accepted selection are tested separately. Live Ladle desktop and 360px/20px: no page errors or document overflow; four theme/clarity modes browser-tested. API/CSS/docs reviewed, DEC-027 and catalogue (161 core) updated; clean completed. Continue stage 19; 12 behaviors remain.
