---
name: rootik-component-stress
description: >-
  Exercise Rootik components through reachable states, state transitions and
  consumer compositions using Ladle and existing StrictMode/installed-package
  fixtures. Use for component acceptance, regressions or a requested stress
  lab; do not generate every possible prop combination or redesign a component
  during a read-only audit.
---

# Rootik Component Stress Verification

Build evidence for the requested component or changed family. Use the real implementation and RootikProvider/styles; a component rewritten to fit a fixture is not the component under review.

## Resolve scope before building

Read props, private helpers, existing story, guide and closest verification fixture. For a diff, record the supplied base/head and include relevant staged/unstaged/untracked files. Do not infer the base from main when the development branch is reload, silently use HEAD~1, or treat unrelated dirty work as part of this task. If the requested comparison cannot be established, report that boundary and ask only for the missing target.

Trace changed primitives/tokens to representative direct consumers and one real composition. State which consumers remain unchecked instead of shrinking the requested scope silently. A source scan is a lead for rendering, not evidence that the rendering failed.

## Choose a small meaningful matrix

Read [state-matrix.md](references/state-matrix.md). Select axes the API can actually reach and write their expected invariant before testing. Cover transitions and interactions, not just snapshots. Use pairwise/risk-based combinations; expand only where code branches on a combination or a failure justifies it.

- Prefer an existing Ladle story or native browser fixture. For a requested durable lab, add it to src/stories; reusable regression fixtures belong in docs/scripts/verification.
- Keep one-off probes/evidence under docs/scripts or OS temporary storage, with explicit cleanup. Do not add product routes, libraries, global styles or production imports from the harness. Keep a user-requested live lab available; stop servers created only for an audit when done.
- Feed immutable realistic data through public props/existing seams. Hold pending states explicitly; avoid demo timers that resolve before the state can be inspected. Never wire a stress fixture to live network or destructive application actions.

## Verify and record

Follow [browser-and-consumer.md](references/browser-and-consumer.md) for existing commands, fresh narrow mounts, preferences, SSR and package checks. Choose checks by the changed contract; a CSS label fix does not need every unrelated interaction repeated after the targeted checks pass. Stage acceptance still follows the project's stage-checkup requirements.

For every selected scenario record: input/state, trigger, expected invariant, observed result and evidence. A URL that never displayed its fixture, overflow hidden by a wrapper, a screenshot not opened, or unexecuted assertions do not count as a pass. Keep console/page errors visible.

Classify confirmed causes once; distinguish introduced/regression/pre-existing only when the comparison supports it. A missing browser/AT is `Not verified`, not proof of failure or success. Return the component auditor's unified report for audits; for an implementation, retain useful regressions and report what changed and passed. Do not automatically fix findings in a read-only request.

Source selection and MIT attribution: [provenance](../../../docs/reference/component-quality-skill-sources.md).
