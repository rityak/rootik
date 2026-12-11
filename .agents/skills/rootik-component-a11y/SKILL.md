---
name: rootik-component-a11y
description: >-
  Audit or implement accessibility in Rootik interactive components: native
  form semantics, keyboard/focus, composite widgets, portal ownership and
  announcements. Use for component acceptance and accessibility fixes;
  visual polish belongs to ui-surface-craft and state harnesses to
  rootik-component-stress. Reviews remain read-only unless fixes are requested.
---

# Rootik Component Accessibility

Review a usable task through the real component, not a count of ARIA attributes. Read the relevant project ADR/rules and public contract first. Keep native controls and existing private helpers; this skill does not authorize replacing the stack or changing unrelated components.

## Pick the relevant depth

- For thresholds, WCAG mapping, rendered contrast and evidence limits, read [criteria-and-evidence.md](references/criteria-and-evidence.md).
- For forms, composite widgets, focus/portals or accessible data, read [native-contracts.md](references/native-contracts.md).
- Use `rootik-component-stress` to choose reachable states and a reproducible browser/SSR scenario. Do not invent application permissions, loading or network states a primitive does not own.

## Core review

1. State the component/task and caller obligations. Distinguish an unlabeled internal control from a consumer that omitted a required public label. A documented default or optional example is not evidence that every installed usage is accessible.
2. Follow the task by keyboard and ordinary pointer, including cancellation, disabled state and data removal. Keep focus location separate from accepted value/selection. **Keyboard support is not the single-pointer, non-drag alternative required for dragging.** Check both where dragging exists.
3. Inspect the actual name/role/state, visible label, relevant IDREF targets and native form data. Confirm IDREFs in SSR and while portals await mount, not only after the happy path settles. Native semantics take priority over added ARIA.
4. Exercise errors/pending/empty states that exist, real focus restoration and any live announcements. The DOM/accessibility tree supports structural checks; actual screen-reader announcements require a named AT/browser run.
5. Check reflow/text scaling, reachable focus, hover/focus content and rendered contrast where applicable. Distinguish criterion failures from APG conventions, project-contract issues and optional polish. Respect criterion exceptions and Rootik's dense scale.

Use a concrete state + source location + reproduction for each finding. Static evidence may prove a missing handler or broken IDREF; it cannot prove an unseen rendered overlap, contrast pair or announcement. Missing tools/checks go under `Not verified`, not under defects.

## Finish at the requested boundary

A review returns findings and coverage without editing library files. For an authorized fix, preserve native refs/attributes, accepted state, form/reset ownership, local Provider/Modal scope and zero runtime deps; re-run the failed interaction and relevant regressions. Use the `component-auditor` report format for a batch. Do not call a passing test suite or automated scanner full WCAG conformance.

Source selection and MIT attribution: [provenance](../../../docs/reference/component-quality-skill-sources.md).
