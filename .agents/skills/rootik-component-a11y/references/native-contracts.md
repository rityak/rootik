# Native interaction contracts

Read the relevant family only. These are Rootik integration checks, not permission to redesign stable APIs. Use the existing guide/ADR to decide expected behavior.

## Forms and editable values

- Trace Field render-prop binding to the actual focusable control/ref, including additional description/error IDs. Verify visible label/name, required and validity after a failed submit and after recovery. Placeholder is not the label.
- Inspect native FormData, not only React state. Verify known/unknown/disabled values, pending drafts versus committed values, external form ownership, required focus, reset after default action and preventDefault. Include fieldset disabled and the first-legend exception where relevant.
- Reuse `src/controls/form-control.ts` and accepted state helpers; do not replace native reset with a microtask or broadly replace native disabled with aria-disabled. If a loading action disables the focused control, verify the resulting focus rather than making an unsupported claim about every browser.
- Preserve native paste, autofill, text selection, IME and intermediate numeric/date drafts. Documented canonicalization (PinInput) and query/accepted separation (pickers) are legitimate contracts; a generic “never filter text” rule cannot replace them. Do not normalize user configuration destructively or while composition is incomplete.
- Native validation and app-provided errors may cooperate. Do not add noValidate or an async validation engine by default. Check stale promise/reset/unmount behavior only where that asynchronous path exists.

## Composite controls and collections

- Test the intended pattern: native radios, Toolbar/menu/tree roving, or editable picker with focus retained in input. Use the supported APG key map without stealing typing, modified shortcuts or composition keys.
- Accepted selection, active option and keyboard focus are separate. Exercise controlled rejection, disabled options, node removal/reorder/filtering and collapse; stable IDs must not transfer focus/inspection to a different item at an old index.
- Only mounted, correctly owned IDs may appear in controls/labelledby/describedby/activedescendant/owns. Recheck initial SSR, delayed Portal mount, close and empty results. An input should not describe a hidden unmounted list.
- A keyboard reorder/move path is necessary but does not replace a click/tap alternative to drag. Test the latter independently, including pointer cancellation and native scrolling outside the drag handle.

## Popups, hidden content and focus

- Reuse `Portal`/`PortalScope`, `useNativeDialog`, `useFloating`, `useDismissableLayer` and inert guards. Test initial open under StrictMode, parent/child dismissal order and local Provider/native modal ownership.
- A modal owns background exclusion and a contained focus cycle. A nonmodal Popover, FloatingWindow or Tour must not gain a modal focus trap just because its role is dialog. Preserve the chosen component's autoFocus contract.
- Check return focus after Escape, selection and close, including removed/disabled launchers and cases where the user already focused elsewhere. Do not steal focus on an outside pointer action or on a stale async completion.
- Hover/focus previews must remain reachable across the gap, stay open while their controls have focus, dismiss as appropriate and not reopen merely because Escape restored trigger focus. Disabled/unmounted previews invalidate timers.
- Native hidden/inert, clipped content and local portals interact. A hidden panel must not leave keyboard-accessible descendants/popups; a live native Modal may deliberately pin its owner. Follow MasterDetail/Spoiler/OverflowList contracts instead of replacing all hidden content with unmounting.

## Data, signals and media

- Charts need an accessible route to labels/raw values, not just colored SVG. Verify table headers/captions, distinguish zero/missing/out-of-range, preserve exact scalar text independently of clamped geometry and identify series by more than color where necessary.
- Decorative SVG/tracks stay out of AT; named artwork/images keep meaningful labels. Error fallback and replacing a source must not leave stale or duplicate names. A QR image needs a meaningful name and access to the encoded value, not a generic pattern description alone.
- Timer/log/telemetry changes should not announce every tick. Use stable polite regions for relevant status, alerts only for genuinely urgent messages, and avoid moving focus merely to announce a result. Verify pause/visibility/cleanup for the component's existing opt-in clock.
- Group names and orientation/state must describe native collections accurately. Avoid wrapping all useful table content in role=img or exposing buttons inside an aria-hidden decorative subtree.
