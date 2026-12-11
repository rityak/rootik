# Composition and state ownership

## Compose structure, not every state

- Prefer children and existing compound families (`Table`, `Tabs`, `Menu`, charts' native tables/legend) when consumers compose structural regions. Share genuinely common state through scoped context, not prop drilling through unrelated layers.
- Do not mechanically split a small native wrapper or replace its props with a provider. Context is not a global store: RootikProvider, ConfirmHost, Toast and menu ownership remain scoped to their actual component subtree.
- Treat clusters of mutually exclusive structural boolean props as a design smell. First check whether children, a discriminated variant or an existing primitive expresses the shape. Independent native/visual flags such as `disabled`, `loading`, `fullWidth` or `active` are not boolean proliferation by themselves.
- Preserve deliberate variants such as `Button variant="bracket"`; upstream advice to create a separate component for every variant conflicts with DEC-013. Do not rename stable props merely to follow a generic recipe.
- Prefer children for static structure, but retain render props where the parent must supply typed data or bindings. `Field` control bindings, collection cells and context-menu regions are legitimate uses, not cleanup targets.

## Keep ownership explicit

- Controlled/uncontrolled state follows `src/lib/controllable.ts`: controlled rejection must not silently become an internal commit, and reset does not impersonate a user change. Preserve default values and callback semantics.
- Distinguish accepted IDs/value from query, text/channel drafts, pointer/keyboard drafts and transient focus. Commit/cancel/reject each through the documented path. Immutable input arrays and stable IDs belong to the caller; do not mutate props to simplify internal bookkeeping.
- Keep application requests, caching, routing, persistence and business actions outside primitives. Options, rows, dates/reference time, files and translations remain inputs. Do not add SWR, a router, an account store or a hidden global singleton.
- Lift state only when siblings truly need the same ownership. Otherwise local state is clearer. A provider that knows both UI and transport is not a Rootik improvement.
- Derive values from current props/state when possible. Use keyed remount or the project's established reset/ownership pattern only when a real state reset is required, not to mask drifting duplicated state.

## React 19 component shape

- Accept `ref` as a normal prop and forward native attributes to the actual interactive/root element. Merge `className`/`style` intentionally; preserve consumer event handlers and native defaults.
- Use named exports. Compound components may share private context while still following the existing named-export style; an object namespace is not required.
- `<Context value={...}>` is available in React 19. Existing `useContext` remains valid; do not rewrite it to `use()` solely for novelty. Any context default must make out-of-provider usage explicit rather than hide a real ownership error.
- Do not define component types inside another component: a new type each render remounts DOM, loses focus/state and restarts effects. Extract it and pass props, or use an ordinary render helper when no separate component identity is needed.
- Reuse private helpers without exporting them. New cross-family abstraction requires repeated real use and a stable invariant, not merely similar lines of JSX.
