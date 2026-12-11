# Perception, typography, color and layout

## Text and icons

- Use existing text roles and font tokens. Rootik's base 13px and xs/sm floors are intentional; do not replace them with a generic 16px UI scale. The mobile editable-control 16px guard is separate from body typography.
- Exercise Cyrillic `Й`, `Ё`, descenders and mixed Latin/Cyrillic names in the actual font and fallback stack. Preserve the no-synthetic-italic policy; do not add font files to core.
- Keep changing measurements on tabular figures. Formatting must not erase a real zero, hide a missing sample or replace the exact data-table value with a rounded plot label. Locale/reference dates must be explicit where SSR needs determinism.
- Use unitless line height suited to the role. The tight optical label rule belongs to a separate text flex item; do not apply text-box trimming to overflow-clipped nodes. Check multiline labels and diacritics before claiming centering is fixed.
- Icons/avatar/checkbox wrappers should not shrink into distorted shapes. Correct an asymmetric glyph or the established label wrapper before adding per-instance nudges. Preserve the existing Tabler adapter's size/stroke rather than importing another guide's weight table.

## Semantic color and measured contrast

- Follow the role, not today's color: a hairline token is not body text. Reuse an existing appropriate role before adding one. Keep primary/secondary/tertiary and status meanings; do not reduce Rootik to a one-accent palette.
- OKLCH lightness is not a WCAG contrast ratio. Identify the foreground and actual adjacent rendered background, including alpha, nested surfaces, wallpaper and the focus perimeter. Measure both appearances and relevant states.
- Use the calculator and criteria reference in `rootik-component-a11y` for a known sRGB pair. Its arithmetic cannot establish the pair on a blurred/image/gradient background. Report the measured state/region and unsampled backgrounds as unverified; never substitute the page background for an elevated surface.
- Distinguish essential control/state boundaries from decorative separators. Not every hairline needs 3:1. Inactive controls have criterion exceptions; required labels, descriptions, placeholder instructions and meaningful graphics still need the applicable analysis.
- If a token is the cause, report it once with confirmed affected consumers. Preserve semantic hue and remeasure rather than redesigning the theme without authorization.

## Constrained and translated layout

- Keep adjacent panes/hairlines instead of adding floating cards or space-based grouping everywhere. Dense toolbars can contain several legitimate actions; generic “one primary action” or “three actions then menu” rules are not acceptance criteria.
- Give text flex items `min-width: 0`, shrinking grid tracks `minmax(0, 1fr)` and fixed glyph wrappers no shrink where appropriate. Apply wrapping/local scroll at the actual constraint rather than `overflow-x: hidden` on the page.
- Test container width as well as viewport. Inspect both sides of actual breakpoints/container thresholds and fresh narrow mounts. Do not add a breakpoint or container containment that collapses an intrinsically sized control merely to satisfy a heuristic.
- Preserve DOM reading/focus order. Logical inline properties handle reading-direction layout; chart/pointer coordinates and genuinely physical geometry may remain physical. Do not mirror all icons or numeric XY axes blindly. SortableList's transient visual draft is an existing deliberate contract, not a blanket CSS-order violation.
- Long labels, URLs, paths, counters and translations must remain reachable. A real Tooltip/Truncate/disclosure can expose a full value; `title` alone is not a reliable keyboard/touch recovery path. A table/matrix may retain local two-dimensional scroll with headers and usable controls.
- Verify sticky chrome does not obscure focus/anchors and scroll remains usable inside overlays. Consider overscroll containment where overscroll demonstrably moves the wrong surface; do not add it everywhere.

## Copy in a library

Check labels against the action they invoke and errors against a usable recovery. Distinguish loading, empty, filtered-empty and error states when the component supports them. Do not invent application requests, empty-state actions or an i18n dependency for a primitive.

Expose whole labels/formatters as the existing API does. Test longer Russian/English strings and plural callbacks, including zero and large counts. Do not assemble non-localizable sentence fragments or rename a public prop merely to enforce a copy preference. Keep code, identifiers, numeric data and quoted configuration literal.
