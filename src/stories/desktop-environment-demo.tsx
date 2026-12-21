import { useRef, useState } from "react";
import {
  Button,
  Dock,
  DockSeparator,
  FloatingWindow,
  HoverCard,
  Input,
  Popover,
  PowerButton,
  type PowerState,
  Stack,
  Tour,
  type TourStep,
  type WindowRect,
} from "../index";
export function DesktopEnvironmentDemo() {
  const [a, setA] = useState(false),
    [b, setB] = useState(false),
    [active, setActive] = useState("a"),
    [rect, setRect] = useState<WindowRect>({ x: 32, y: 120, width: 360, height: 260 }),
    [reject, setReject] = useState(false),
    [page, setPage] = useState("Сеть"),
    [dock, setDock] = useState("none"),
    [power, setPower] = useState<PowerState>("off"),
    [hoverMounted, setHoverMounted] = useState(true),
    [hoverDisabled, setHoverDisabled] = useState(false),
    [hoverRequests, setHoverRequests] = useState(0),
    [cardClicks, setCardClicks] = useState(0),
    [tourOpen, setTourOpen] = useState(false),
    [step, setStep] = useState<string | null>("overview"),
    [targetVisible, setTargetVisible] = useState(true),
    [firstRemoved, setFirstRemoved] = useState(false),
    [finished, setFinished] = useState(0);
  const overview = useRef<HTMLButtonElement>(null),
    connection = useRef<HTMLInputElement>(null);
  const steps: readonly TourStep[] = [
    ...(!firstRemoved
      ? [
          {
            id: "overview",
            title: "Workspace overview",
            target: () => overview.current,
            content: <p>Use the dock to move between workspaces.</p>,
          },
        ]
      : []),
    {
      id: "connection",
      title: "Connection address",
      target: () => connection.current,
      content: (
        <>
          <p>Enter an address without leaving this tour.</p>
          <Button onClick={() => setTargetVisible(false)}>Remove current target</Button>
        </>
      ),
    },
    {
      id: "unavailable",
      title: "Optional resource",
      target: () => null,
      content: <p>A missing target remains navigable.</p>,
    },
  ];
  return (
    <Stack gap={4} style={{ minWidth: 0 }}>
      <Stack direction="row" wrap>
        <Button
          onClick={() => {
            setA(true);
            setActive("a");
          }}
        >
          Open Inspector
        </Button>
        <Button
          onClick={() => {
            setB(true);
            setActive("b");
          }}
        >
          Open Notes
        </Button>
        <Button onClick={() => setReject(!reject)}>Reject desktop changes</Button>
        <Button onClick={() => setRect({ x: Infinity, y: -100, width: Number.NaN, height: Infinity })}>
          Extreme window geometry
        </Button>
      </Stack>
      <output aria-label="Window geometry" style={{ overflowWrap: "anywhere" }}>
        {JSON.stringify(rect)}
      </output>
      <output aria-label="Active window">{active}</output>
      <FloatingWindow
        title="Inspector"
        open={a}
        onOpenChange={setA}
        rect={rect}
        onRectChange={(next) => {
          if (!reject) setRect(next);
        }}
        autoFocus
        closeLabel="Close Inspector"
        moveLabel="Move Inspector"
        resizeLabel="Resize Inspector"
        zIndex={active === "a" ? 42 : 40}
        onActivate={() => setActive("a")}
      >
        <Stack gap={3}>
          <Input aria-label="Inspector draft" defaultValue="retained" />
          <Popover trigger={(props) => <Button {...props}>Inspector actions</Button>}>
            <Button>Local inspector action</Button>
          </Popover>
        </Stack>
      </FloatingWindow>
      <FloatingWindow
        title="Notes"
        open={b}
        onOpenChange={setB}
        defaultRect={{ x: 180, y: 200, width: 300, height: 220 }}
        autoFocus
        closeLabel="Close Notes"
        moveLabel="Move Notes"
        zIndex={active === "b" ? 42 : 40}
        onActivate={() => setActive("b")}
      >
        <Input aria-label="Window notes" defaultValue="Notes" />
      </FloatingWindow>
      <Dock label="Разделы" glide>
        {["Сеть", "Маршруты", "Монитор", "Настройки"].map((item) => (
          <Button
            key={item}
            variant="ghost"
            aria-current={page === item ? "page" : undefined}
            onClick={() => setPage(item)}
          >
            {item}
          </Button>
        ))}
      </Dock>
      <Dock label="Workspace dock">
        <Button ref={overview} onClick={() => setDock("overview")}>
          Overview
        </Button>
        <Button onClick={() => setDock("search")}>Search workspace</Button>
        <DockSeparator />
        <Button disabled>Unavailable workspace</Button>
        <Button onClick={() => setDock("settings")}>Workspace settings</Button>
      </Dock>
      <output aria-label="Dock selection">{dock}</output>
      <Stack direction="row" wrap>
        <PowerButton state={power} onClick={() => setPower(power === "on" ? "off" : "on")} />
        <Button onClick={() => setPower("pending")}>Power pending</Button>
        <Button onClick={() => setPower("error")}>Power error</Button>
        <Button onClick={() => setPower("off")}>Power off</Button>
      </Stack>
      <Stack direction="row" wrap>
        <Button onClick={() => setHoverMounted(!hoverMounted)}>Mount hover card</Button>
        <Button onClick={() => setHoverDisabled(!hoverDisabled)}>Disable hover card</Button>
      </Stack>
      {hoverMounted && (
        <HoverCard
          aria-label="Route details card"
          disabled={hoverDisabled}
          open={reject ? false : undefined}
          onOpenChange={() => setHoverRequests((count) => count + 1)}
          openDelay={120}
          closeDelay={100}
          trigger={(props) => <Button {...props}>Route details</Button>}
        >
          <Stack gap={2}>
            <p>North route details</p>
            <Input aria-label="Route alias" defaultValue="North" />
            <Button onClick={() => setCardClicks((count) => count + 1)}>Inspect route</Button>
          </Stack>
        </HoverCard>
      )}
      <output aria-label="Hover requests">{hoverRequests}</output>
      <output aria-label="Card inspections">{cardClicks}</output>
      {targetVisible && (
        <Input ref={connection} aria-label="Tour connection address" defaultValue="north.local" />
      )}
      <Stack direction="row" wrap>
        <Button onClick={() => setTourOpen(true)}>Start workspace tour</Button>
        <Button onClick={() => setTargetVisible(!targetVisible)}>Toggle tour target</Button>
        <Button onClick={() => setFirstRemoved(!firstRemoved)}>Remove first tour step</Button>
      </Stack>
      <Tour
        open={tourOpen}
        onOpenChange={setTourOpen}
        steps={steps}
        value={step}
        onValueChange={(next) => {
          if (!reject) setStep(next);
        }}
        onFinish={() => setFinished((count) => count + 1)}
      />
      <output aria-label="Accepted tour step">{step}</output>
      <output aria-label="Finished tours">{finished}</output>
      <Button>After desktop environment</Button>
    </Stack>
  );
}
