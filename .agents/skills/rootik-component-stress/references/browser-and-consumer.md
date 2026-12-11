# Browser, Ladle and installed consumer evidence

Read `docs/scripts/verification/README.md`, `docs/scripts/consumer-smoke/README.md` and current `docs/memory.md` before running fixtures. They define the supported Chromium/Node environment and temporary-directory behavior; do not change project dependencies to repair a local tool issue.

## Choose the lightest real harness

- `bun run dev` starts Ladle on `:61000` for interactive inspection. Use the actual RootikProvider/styles and open the resulting screenshot/state, not merely a successful server response.
- `bun run check:browser` runs the existing StrictMode Chromium fixtures. Select the relevant spec during iteration when possible, then retain stage-required regression coverage. Keep console and page errors visible.
- `bun run build:stories` checks the Ladle production build. `bun run check:consumer` packs and installs the library, then exercises types, SSR/hydration, native flows, optional assets and tree-shaking in a temporary consumer.
- Use `bun run check` for the standard type/lint/build/dist gate. Do not claim the full catalog was exercised by a targeted spec or that a prior baseline was run in the current change.

One-off probes belong in OS temporary storage or `docs/scripts/` with cleanup. Durable behavioral regressions belong in the existing verification fixtures; useful visual/state labs belong in `src/stories/`. Do not add a parallel test framework.

## Make dimensions and preferences meaningful

Record viewport, actual container size, Rootik font size, theme/clarity/density, writing direction and emulated preferences. Test fresh narrow mounts as well as resizing an existing page. A wrapper with hidden overflow can conceal a defect and is not a passing composition.

Rootik's existing 20px font stress setting is not 200% of the 13px default. Browser zoom, text-only scaling, `deviceScaleFactor` and screenshot enlargement are different evidence. Use the criterion-specific setup from `rootik-component-a11y` when making an accessibility claim.

Reduced motion, reduced transparency, forced colors and an outer minimal Provider are separate axes. An outer minimal Provider cannot prove an inner rich Provider honors system reduced preferences. Restore any temporary browser animation/style overrides after inspection.

## Verify consumer boundaries when relevant

For changed SSR, refs, portals, exports or module graphs, render the installed package on the server and hydrate it in the browser. Include initially open/controlled/rejected states where the contract requires them. Confirm no browser global is read before mount and no Portal/dialog appears in server output prematurely.

For each scenario retain input/state, trigger, expected invariant, observed behavior and evidence location/command. Mark unavailable AT/browser/zoom coverage as `Not verified`. Stop only servers created for the audit, remove temporary outputs, and preserve a user-requested running lab.
