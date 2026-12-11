# State and transition matrix

Choose axes from the component's real public contract. Write the expected invariant first; a screenshot gallery without interactions is not stress coverage.

## State and ownership

- Exercise controlled and uncontrolled operation where both exist, including controlled rejection, external replacement, default reset and disabled/readonly states. Verify accepted values separately from query/draft/focus.
- Reach pending/success/error/empty/filtered-empty states only when the component exposes them. Hold async state with an explicit deferred seam, not a timer that disappears before inspection.
- Include zero, empty string/array, long Unicode/Cyrillic text, large bounded values and missing/nullable samples where meaningful. Invalid finite/date/color/schema inputs must not silently turn into another accepted value.
- Add/remove/reorder/filter items and disable the current item. Stable IDs must preserve the intended selection/focus/view, not merely the old array index.
- Test rapid repeated input, commit/cancel, close/reopen and replacement during pending work. Stale promises/timers must not affect the new generation or call back after unmount.

## Interaction and composition

- Complete the primary task with ordinary pointer and keyboard independently. Include Escape/cancel, Tab entry/exit, relevant arrows/Home/End/typeahead, IME and native editing keys. For drag, additionally test the single-pointer non-drag alternative.
- Exercise nested local portals, initial-open Modal, parent/child layers and removed launchers where supported. Focus, inert background and accepted state must survive the whole transition.
- Compose with real adjacent Rootik controls, not isolated placeholder boxes. Include nested Surface/Provider where shared tokens or ownership changed, and verify an inner rich/minimal Provider independently.
- Inspect narrow **container** and viewport widths, fresh mount at that size, both sides of actual thresholds, long translations/URLs and RTL where layout uses logical direction. Essential tables/matrices may scroll locally without making the page scroll in two dimensions.
- Exercise light/dark and rich/minimal as applicable, with reduced-motion and reduced-transparency independently. Forced colors matters for meaningful boundaries/graphics. Visual state must never depend only on animation, transparency or color.

Use pairwise/risk-based combinations rather than the Cartesian product. Expand a combination when implementation branches on it or a failure exposes coupling. Record deliberately excluded axes and unchanged representative consumers.
