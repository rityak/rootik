# Criteria and evidence

Use the criterion that applies to the actual task, including its exceptions. W3C Understanding pages explain the requirements; the linked [WCAG 2.2 Recommendation](https://www.w3.org/TR/WCAG22/) is normative. APG is implementation guidance, not an additional WCAG level.

| Check | Requirement / limit | Reference |
| --- | --- | --- |
| Keyboard / escape from a widget | Task available by keyboard, no trap; native editing keys remain usable | [2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.1.2](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html) |
| Name/role/state and visible label | Programmatic semantics; accessible name includes visible label where applicable | [4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), [2.5.3](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) |
| Focus | Visible indicator; author content must not entirely hide the focused component under AA | [2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) |
| Pointer target | 24×24 CSS px **or an applicable spacing/equivalent/inline/UA/essential exception** | [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| Drag | Same function by a single pointer without dragging unless an actual exception applies; arrow keys alone do not satisfy this | [2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) |
| Reflow | Equivalent 320 CSS px width (vertical content), without lost functionality/two-dimensional page scroll; essential 2D content may have a local exception | [1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) |
| Resize / spacing | No loss at 200% text resize; inspect line height 1.5, paragraph spacing 2, letter spacing .12 and word spacing .16 em where applicable | [1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) |
| Text contrast | Normal text 4.5:1; large text 3:1 (18pt regular / 14pt bold, approximately 24 / 18.67 CSS px). Check actual size/weight and criterion exceptions | [1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Non-text contrast | 3:1 for visual information needed to identify authored controls/states and meaningful graphics, with exceptions; not every decorative divider | [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |
| Additional hover/focus content | Dismissible, hoverable and persistent when the criterion applies | [1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) |
| Status / motion | Status without unnecessary focus; applicable moving/auto-updating content has controls. Rootik's reduced-motion/transparency rules are stricter project contracts | [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) |

44×44 is an AAA target-size criterion, not the AA minimum. Likewise 2.4.13 focus-area/change-of-contrast requirements are AAA; do not turn a preferred 2px focus ring into a universal AA rule. A documented project preference cannot waive an actual applicable AA failure, but a heuristic is not a failure merely because the project deliberately differs.

## Rendered contrast

First establish the actual pair at a named theme/state/surface. CSS OKLCH L, alpha tokens or an arbitrary page background are not a measured pair. Use rendered color conversion/sampling, include alpha composition, and state what region was sampled. Pixel anti-aliasing is not the foreground design color.

For a **known opaque sRGB background** and a known foreground, the dependency-free calculator accepts 0–255 RGB channels and optional foreground alpha 0–1:

```sh
printf '%s\n' '{"foreground":[119,119,119],"background":[255,255,255],"required":4.5}' | python3 .agents/skills/rootik-component-a11y/scripts/contrast.py
```

It returns the unrounded ratio/pass decision and the composited foreground. It rejects a translucent background because the missing underlying surface cannot be guessed. Convert valid computed CSS colors to sRGB in the browser (for example via a canvas color swatch) before using it. It does not parse CSS, approximate gamut mapping, discover ancestor opacity, sample wallpaper/blur/gradients or certify a UI. For those surfaces measure actual rendered regions/worst cases or mark contrast unverified. Report the threshold and criterion separately from the arithmetic.

## Evidence limits

- Record viewport/container dimensions, Rootik font size, mode/clarity/density and system preferences. 20px Rootik text is the existing stress setting, **not** 200% of 13px. A 2× component text setting can test scaling but does not prove browser zoom. deviceScaleFactor or screenshot enlargement is pixel density, not text/browser zoom.
- Source proves declarations and some missing logic; a bounding box/DOM tree does not prove visible focus, clickability or audible announcements. Inspect the rendered state and hit testing where these matter.
- A browser accessibility tree/name check and an automated scanner are not a screen reader. Mark NVDA/VoiceOver/browser behavior unverified unless that AT was actually exercised; record the tested combination when it was.
- “No confirmed findings in the checked scope” is a bounded result. Neither green tests nor an empty report establishes whole-kit WCAG compliance.
