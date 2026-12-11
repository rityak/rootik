# Surfaces, static graphics and motion

Start from DEC-003–DEC-010, DEC-013 and the component's later ADR. Local geometry takes priority over an upstream recipe's exact radius, shadow or stroke.

## Surface composition

Use the existing material ladder to separate shell/workspace/elevated regions. Verify nested Surface inside Surface and scoped Providers before changing opacity. Additional blur, transparent dark overlays or repeated shadows can compound contrast/performance problems even when one isolated component looks fine.

Keep the project's straight inset accent rule on rounded elements. Compare visible nested corners using existing radius/padding tokens rather than mechanically setting outer radius = inner radius + padding. Layers with different material roles need not form concentric rounded cards.

Preserve focus/border cues in forced colors; a shadow-only control can lose its boundary. Distinguish a meaningful border from a decorative divider. Hover-only enhancements should respect hover-capable pointers; selected, pressed and focus-visible states must remain explicit on touch/keyboard.

## SVG and performance

Background noise/patterns/masks are baked assets, not animated SVG filters. Static artwork/indicators can use currentColor and semantic properties. Do not flag intentional QR black/white or image pixel data as an arbitrary theme literal.

Decorative layers must not swallow foreground input. Keep decoration out of the accessibility tree; an actionable overlay backdrop must retain its dismissal behavior. Check pattern fallback preserves content when decor is absent.

Do not add permanent `will-change` or assume animating filter/clip-path is free. Investigate an observed frame problem before adding a compositing hint; transform/opacity are usually cheaper than layout/large paint, but size/overlap/device still matter.

## Motion decisions

- Ask what information motion adds. Frequent input, row navigation and focus feedback generally need immediate response; an effect must not delay accepting a value or expose content only when animation completes.
- Reuse `--rk-dur-*` / `--rk-ease-*` and existing behavior. No Motion/Framer/Radix dependency, mandatory press-scale, spring, blur transition or global theme-flush routine is introduced by this skill.
- Name transition properties instead of `all`. Check reversal, rapid repeated changes, native focus and capture cancellation. Delayed callbacks must not mutate a new input value after replacement/reset/unmount.
- Rootik minimal/reduced modes disable the relevant animation/gradient/blur entirely. Do not retain a “harmless” fade or spinner against the approved contract. State remains understandable through text/glyph/selection/number, not movement alone.
- Keep SSR/default numeric state deterministic. RollingNumber's visual tracks are decorative; the exact accepted text must already be accessible. MotionLayer uses immediate native hidden/inert, not an assumed AnimatePresence exit lifecycle.
- Long-running moving/auto-updating content needs the applicable pause/control analysis; a loading state is not permission for unbounded decoration. Shared clocks remain opt-in and visibility-aware.

When changing motion, inspect the transition at normal speed and slowed with browser animation controls (for example changing a running animation's playbackRate only in the inspected page). Restore temporary browser overrides afterward. Exercise interruption and each preference independently; an outer minimal Provider cannot be the only proof that an inner rich component honors reduced preferences.
