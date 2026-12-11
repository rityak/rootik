# Desktop environment and guidance

FloatingWindow, Dock/DockSeparator, PowerButton, HoverCard and Tour are core exports. They use current native controls, Portal/Popover/Toolbar, semantic tokens and React 19 refs. Application data, window order and connection operations remain explicit.

## Nonmodal windows

```tsx
import { useState } from "react";
import { Button, FloatingWindow, Input, type WindowRect } from "rootik";
export function InspectorWindow() {
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<WindowRect>({ x: 32, y: 80, width: 360, height: 260 });
  return <>
    <Button onClick={() => setOpen(true)}>Open inspector</Button>
    <FloatingWindow title="Inspector" open={open} onOpenChange={setOpen}
      rect={rect} onRectChange={setRect} autoFocus>
      <Input aria-label="Inspector draft" defaultValue="North" />
    </FloatingWindow>
  </>;
}
```

FloatingWindow is a local Portal div with nonmodal dialog semantics. Its ref/native attributes target that div. It omits its portal during SSR. `open/defaultOpen/onOpenChange` and `rect/defaultRect/onRectChange` have separate ownership. Rect x/y/width/height is normalized to finite viewport bounds and minimum dimensions; viewport changes clamp the displayed preference without fabricating a user callback. Pointer handles keep a local draft, commit on release and cancel on Escape/cancel/lost capture or changed accepted geometry. Arrow keys move/resize by 10 CSS pixels, Shift+Arrow by 1. `resizable={false}` removes resize control. Text/content survives moving/resizing.

Use `onActivate` and `zIndex` to manage ordering among application windows. There is no global window-manager singleton or focus trap. `autoFocus` opts into initial window focus and restoration on close if focus still belongs to the window; focus moved elsewhere is preserved. Nested popups use its local PortalScope. Native keyboard navigation remains available. Resize/capture listeners are released on close/unmount. Connection to OS window APIs, snapping and persistence are outside this contract.

## Dock and power state

```tsx
import { useState } from "react";
import { Button, Dock, DockSeparator, PowerButton, type PowerState } from "rootik";
export function DesktopActions() {
  const [state, setState] = useState<PowerState>("off");
  return <>
    <Dock label="Workspaces"><Button>Overview</Button><DockSeparator /><Button>Settings</Button></Dock>
    <PowerButton state={state} onClick={() => setState(state === "on" ? "off" : "on")} />
  </>;
}
```

Dock reuses Toolbar's one tab stop, orientation, RTL and disabled/dynamic focus behavior. It stays in the surrounding application layout and scrolls inside narrow space. Dock refs target the toolbar div; DockSeparator is a native hr with optional horizontal/vertical orientation and an hr ref. PowerButton ref/native props target Button. Its off/on/pending/error state controls pressed/busy/disabled presentation; pending uses current Button loading behavior. Labels can be translated with `labels`, or supplied as children. The application owns the action and transitions; the component starts no request or clock. Buttons default to `type=button`.

## Reachable previews and guided steps

```tsx
import { useRef, useState } from "react";
import { Button, HoverCard, Input, Tour, type TourStep } from "rootik";
export function WorkspaceGuidance() {
  const target = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const steps: readonly TourStep[] = [
    { id: "address", title: "Connection address", target: () => target.current,
      content: "Enter your server's address here." },
  ];
  return <>
    <Input ref={target} aria-label="Address" />
    <HoverCard aria-label="Route details" trigger={(props) => <Button {...props}>Route details</Button>}>
      <Input aria-label="Route alias" defaultValue="North" />
    </HoverCard>
    <Button onClick={() => setOpen(true)}>Start tour</Button>
    <Tour steps={steps} open={open} onOpenChange={setOpen} />
  </>;
}
```

HoverCard composes Popover. Spread its trigger props onto a real button so ref/focus/pointer/disabled/ARIA bindings remain mounted. Hover opens after `openDelay` (default 220ms); focus previews immediately without moving focus. A close delay (180ms default) bridges the pointer gap and keeps focused card controls reachable. Click/Enter pins and focuses interactive contents. Escape restores trigger focus without reopening its focus preview; outside interaction dismisses through the existing layer manager. `open/defaultOpen/onOpenChange`, native card props/ref, Popover placement and close helper remain available. Disable/unmount/close invalidate pending timers; delays cap at 5000ms. Preview content is supplementary, so keep essential actions available without requiring hover.

Tour takes 1–100 unique keyed steps and target functions, resolved after mount. `open/defaultOpen/onOpenChange` and accepted step `value/defaultValue/onValueChange` are independent. Previous/Next use input order; Finish closes and calls onFinish, Skip closes and calls onSkip. Removed accepted IDs fall back to an existing view without inventing a change. Missing/hidden/inert targets show `missingTargetLabel` and retain navigation. Invalid steps show `invalidStepsLabel` and a usable close action. Labels are configurable.

The nonmodal card and static outline use current Portal, positioner and dismissal. Focus enters the card, steps announce their heading and close restores the launcher when appropriate; outside interaction preserves its own focus. Targets remain interactive. Resize/scroll/mutation updates are batched and observers/frames are cleaned on close. No route fetching, global hotkey, focus trap or async tour engine is added. Minimal/reduced modes retain opaque controls and static geometry.
