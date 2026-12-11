import { useRef, useState } from "react";
import { Button, Dock, DockSeparator, FloatingWindow, HoverCard, Input, PowerButton, Tour } from "rootik";
export function ConsumerDesktopEnvironment() {
  const [open, setOpen] = useState(false),
    [tour, setTour] = useState(false),
    [on, setOn] = useState(false);
  const target = useRef<HTMLButtonElement>(null);
  return (
    <section aria-label="Installed desktop environment">
      <Dock label="Installed dock">
        <Button ref={target} onClick={() => setOpen(true)}>
          Installed window
        </Button>
        <DockSeparator />
        <Button>Installed dock settings</Button>
      </Dock>
      <FloatingWindow title="Installed floating inspector" open={open} onOpenChange={setOpen} autoFocus>
        <Input aria-label="Installed window draft" defaultValue="retained" />
      </FloatingWindow>
      <PowerButton
        state={on ? "on" : "off"}
        onClick={() => setOn(!on)}
        labels={{ off: "Installed connect", on: "Installed connected" }}
      />
      <HoverCard
        aria-label="Installed hover details"
        trigger={(props) => <Button {...props}>Installed preview</Button>}
      >
        <Input aria-label="Installed preview input" />
      </HoverCard>
      <Button onClick={() => setTour(true)}>Installed start tour</Button>
      <Tour
        open={tour}
        onOpenChange={setTour}
        steps={[
          {
            id: "dock",
            title: "Installed dock tour",
            target: () => target.current,
            content: "Open the inspector.",
          },
        ]}
      />
    </section>
  );
}
