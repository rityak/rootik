# Stage 19 — Desktop Environment & Guidance

**Status:** Done

**Phase:** Stage Checkup complete

**Authorized:** full iterative roadmap, continuation 2026-12-10.

## Goal

Close FloatingWindow, Dock/DockSeparator, PowerButton, HoverCard and Tour. Baseline: 161 core, 351 browser/format tests, 51 compiled TSX.

## Design / Technical Approach

- FloatingWindow is a nonmodal local Portal dialog with finite viewport-clamped rect, pointer move/resize drafts and commit/cancel, keyboard handles, controlled/default ownership and explicit activation/zIndex for application-managed stacks. Existing PortalScope preserves nested popups. No new focus trap/window-manager singleton; resize/unmount clean listeners/capture. Auto-focus/restoration is opt-in and does not override focus moved elsewhere.
- Dock composes current Toolbar roving/RTL/disabled semantics; separator is a semantic hairline. It participates in application layout rather than reserving a global desktop area. PowerButton is a native Button with static power glyph, explicit off/on/pending/error presentation and application-owned connection actions.
- HoverCard composes Popover with delayed hover/focus preview, gap-safe close timers and click/Enter-pinned interactive focus. Preview never steals focus; focused card content stays reachable. Escape/outside dismissal/Provider/Modal positioning remains existing Popover behavior. All timers cancel on close/disable/unmount.
- Tour uses bounded unique keyed steps and application target functions; existing positioner/Portal/dismissal, static target outline, Next/Previous/Finish/Skip and missing-target state. It is nonmodal and does not trap focus. Targets are resolved only after mount; resize/scroll/mutation work is batched and cleaned. Accepted step ID is separate from target geometry, removed IDs fall back without fabricated accepted changes.
- Semantic opaque surfaces, @layer rootik, native attrs/refs/SSR and reduced/minimal compatibility. No new deps, gradients/blur/animation.

## Non-Goals

OS window APIs, persistence, snapping/tiling engine, global taskbar/window manager, connection transport, gesture magnification, asynchronous tour routing and legacy props. The decorative stage remains required.

## File Structure

`src/desktop/floating-window.tsx`, private rect helpers/CSS, Dock in navigation, PowerButton in controls, HoverCard/Tour in overlays; Desktop Environment Lab, guide, browser/installed/SSR scenarios.

## Verification Criteria

- Multiple windows activation/layout, finite bounds/narrow resize, pointer draft commit/cancel/capture cleanup, keyboard move/resize, controlled rejection, local overlays and focus behavior.
- Dock native action/roving/RTL/separators/form defaults; PowerButton pressed/busy/disabled semantics, no implicit async/clock.
- Hover preview gap/focus/pinning, nested Modal/Provider, timer cleanup/disabled and controlled rejection; Tour missing/removed/hidden targets, accepted steps/finish/skip/focus, geometry updates and observer cleanup.
- Preserve existing suites, add compiled guide/installed SSR and native flows, live Ladle and API/CSS/docs review; all checks and clean before stage 20.

## Acceptance — 2026-12-10

Check/stories pass, 366/366 browser/format tests including 15 desktop scenarios, installed tarball types/SSR/hydration/native flows and 54 compiled TSX. Live Ladle two-window desktop and 360px/20px Tour: no console/page errors or document overflow. Visual review corrected Power glyph sizing; repeated desktop suite and package/check/stories pass afterward. API/CSS/docs reviewed, DEC-028/catalogue (167 core) updated and clean completed. Continue stage 20; six decorative behaviors remain.
