# Static artwork and motion

SvgArtwork, SvgBackdrop/SvgSurface, MotionLayer, RollingNumber and TextShimmer are core exports in the current Rootik style. Their effects are static SVG assets or CSS; they add no clock, observer, generated stylesheet or runtime dependency.

## Semantic static artwork

```tsx
import { SvgArtwork, SvgBackdrop, SvgSurface, Text } from "rootik";
export function NetworkArtwork() {
  return <>
    <SvgArtwork variant="circuit" decorative={false} label="Network circuit" />
    <div style={{ position: "relative", minHeight: "8em" }}>
      <SvgBackdrop variant="orbits" opacity={0.15} />
      <Text>Connection overview</Text>
    </div>
    <SvgSurface artwork="grid" material="workspace" border padding="md">
      <Text>Live configuration</Text>
    </SvgSurface>
  </>;
}
```

The three variants are circuit/grid/orbits. SvgArtwork is a static SVG path on currentColor, decorative by default. `decorative={false}` gives an explicitly named image using `label`; its ref/native attrs target SVG. It uses no filters or procedural geometry. SvgBackdrop is a pointer-inert, aria-hidden absolute div using a baked SVG mask and semantic color. Set a positioned parent and choose bounded opacity (0–1). It does not mount live SVG filters, canvas or animation. Its ref targets the div.

SvgSurface composes the existing Surface, one SvgBackdrop and a foreground wrapper, retaining Surface material/padding/border/ref/native attrs. It adds no blur; current nested surface rules remain in force. Minimal and reduced-transparency modes suppress the decorative backdrop and retain opaque content. Standalone named artwork stays available as static content. Old border/geometry-engine props are not replicated.

## Native visibility and exact text

```tsx
import { useState } from "react";
import { Button, MotionLayer, RollingNumber, TextShimmer } from "rootik";
export function ConnectionSummary() {
  const [visible, setVisible] = useState(true);
  const [count, setCount] = useState(120);
  return <>
    <Button onClick={() => setVisible(!visible)}>Toggle summary</Button>
    <Button onClick={() => setCount((value) => value + 1)}>Add connection</Button>
    <MotionLayer visible={visible}>
      <TextShimmer active={false}>Connections</TextShimmer>
      <RollingNumber value={count} />
    </MotionLayer>
  </>;
}
```

MotionLayer is a native div with optional CSS entrance motion. `visible={false}` sets native hidden/inert immediately and preserves the child DOM/state. There is no deferred exit or layout-transition engine. The application owns focus when hiding interactive content, as for any native hidden region. Its ref, style/className and native attributes target that div; `animate={false}` disables the entrance effect.

RollingNumber's accessible text is always the exact current finite formatted value; null/nonfinite values use `missingLabel` (default `—`). Default formatting is String, preserving extreme/subnormal values. Pass a deterministic `formatValue` for application units/locale. Visual digit tracks slide from the previous character to the current one; signs/punctuation remain literal. Initial SSR state is static, rapid updates replace the accepted digits immediately, and no completion timer can write stale text later. `animate={false}` disables rolling. Its ref/native props target a span; the decorative tracks are hidden from assistive technology.

TextShimmer takes string children and an `active` toggle (default true). Rich mode uses a semantic CSS sheen, while minimal and each reduced preference show plain readable text. Its ref/native props target a span. All three motion effects stop under reduced-motion or reduced-transparency; final values and content remain present. Provider scope boundaries preserve an inner rich mode inside outer minimal when system preferences permit it. The library does not animate live SVG filters or introduce another blur layer.
