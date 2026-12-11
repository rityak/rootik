# React runtime and browser lifecycle

## Render and effects

- Calculate derived values during render instead of copying props to state and synchronizing with an effect. Put action logic caused by a click/submit/key event in that handler; effects synchronize with external systems, subscriptions and actual lifecycle changes.
- Do not add `memo`, `useMemo`, `useCallback`, `startTransition` or deferred values by checklist. Identify expensive work, unstable context value or a demonstrated responsiveness problem first. Avoid memoizing cheap primitives and splitting hooks without an ownership reason.
- Use lazy `useState(() => ...)` initialization only for genuinely expensive initial work. Browser storage/DOM access still waits for a safe client lifecycle and needs deterministic SSR behavior.
- Hoist large truly static JSX only when it simplifies or avoids meaningful repeated work. Static correctness, readability and stable identity matter more than hoisting every icon.
- Preserve existing native hidden/inert and one-DOM-instance contracts. Do not replace them with Activity, deferred exit or conditional unmounting just because an upstream React recipe recommends it.

## DOM, subscriptions and asynchronous work

- Never read layout during render. Measure after mount or an interaction, attach observers to the actual element, and batch DOM reads/writes with the existing RAF pattern where needed. Clean up observers, listeners, capture, frames and timers on change/unmount.
- Use local events by default. Global shortcuts are opt-in. Reuse the existing visibility-aware per-Document clock or layer dismissal mechanism where it fits; do not import SWR or create an unbounded module-level listener registry to deduplicate subscriptions.
- Passive listeners are appropriate only when the handler never calls `preventDefault`. Pointer capture, native editing keys, touch scrolling and keyboard alternatives take priority over a generic listener optimization.
- Async completion must not commit stale work after input/generation changes, controlled rejection or unmount. Use the component's generation/AbortSignal/alive guards. Cleanup prevents local UI mutation; it need not pretend an external clipboard/request operation never completed.
- Avoid module-level mutable state that leaks across Provider instances, SSR requests or tests. A bounded shared browser scheduler must clean up its final subscriber and retain correct Document ownership.

## SSR and package boundaries

- Do not read `window`, `document`, geometry, storage or current time during SSR. Use explicit reference date/time and deterministic IDs/initial values. Portal/dialog rendering follows the existing mounted-client contract.
- Do not inject pre-hydration scripts, add `suppressHydrationWarning`, or hide a mismatch. Fix the differing input/ownership and test SSR plus hydration in the installed consumer when the contract changes.
- Internal modules import directly from their concrete private dependencies. The intentional public `src/index.ts` barrel is not a reason to create deep internal cross-import cycles.
- Keep `rootik/icons` optional and tree-shakeable and the core free of Tabler/runtime dependencies. Do not add Next.js dynamic imports, resource hints, analytics preload, routing or server-action rules to this Vite library.
- Use existing `check:dist` and consumer tree-shaking checks for bundle claims. File size or an import count without the actual Rootik graph is a lead, not proof of a regression.

Optimize algorithms only at demonstrated scale: Maps/Sets for repeated lookups, bounded loops for large collections and immutable sorting where appropriate. Do not merge iterations or cache function results at the cost of stale data, SSR leakage or less clear native behavior.
