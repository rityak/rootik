import { useState } from "react";
import {
  Breadcrumbs,
  BusyOverlay,
  Button,
  CommandPalette,
  CopyButton,
  Drawer,
  Fieldset,
  Highlight,
  Input,
  InputAddon,
  InputGroup,
  Menu,
  MenuItem,
  Meter,
  Pagination,
  PasswordInput,
  Progress,
  ProgressRing,
  Skeleton,
  Spinner,
  SplitButton,
  Stack,
  Stepper,
  Timeline,
  Truncate,
} from "../../../src";

export function WorkbenchContracts({ params }: { readonly params: URLSearchParams }) {
  const side = params.get("side");
  const drawerSide = side === "left" || side === "top" || side === "bottom" ? side : "right";
  const [busy, setBusy] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [cancelReset, setCancelReset] = useState(false);
  const [revealed, setRevealed] = useState(true);
  const [palette, setPalette] = useState(false);
  const [outerPalette, setOuterPalette] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [copyValue, setCopyValue] = useState("first");
  const [events, setEvents] = useState(0);
  const [page, setPage] = useState(1);
  const [step, setStep] = useState(0);
  const [long, setLong] = useState(false);
  const [data, setData] = useState("");
  const [width, setWidth] = useState(180);
  return (
    <Stack gap={4}>
      <Progress label="Clamped" value={200} max={100} />
      <Progress label="Indeterminate" value={Number.NaN} max={-1} />
      <ProgressRing label="Extreme" value={Number.MAX_VALUE} max={Number.MAX_VALUE} />
      <ProgressRing label="Unknown" />
      <Meter label="Reversed" value={200} min={10} max={-10} low={7} high={-7} />
      <Meter label="Equal" value={5} min={5} max={5} />
      <Meter label="Huge" value={0} min={-Number.MAX_VALUE} max={Number.MAX_VALUE} />
      <Spinner label="Named spinner" />
      <Spinner />
      <Skeleton lines={2} />
      <Button onClick={() => setBusy(!busy)}>Toggle busy</Button>
      <Button onClick={() => setDrawer(true)}>Open busy drawer</Button>
      <CommandPalette
        open={outerPalette}
        onOpenChange={setOuterPalette}
        hotkey="mod+k"
        aria-label="Outer commands"
        items={[{ id: "outer", label: "Outside" }]}
      />
      <Menu trigger={(props) => <Button {...props}>Outer menu</Button>}>
        <MenuItem>Outer item</MenuItem>
      </Menu>
      <BusyOverlay busy={busy} label="Busy region">
        <Input aria-label="Preserved" defaultValue="kept" />
        <Menu trigger={(props) => <Button {...props}>Inner menu</Button>}>
          <MenuItem>Inner item</MenuItem>
        </Menu>
        <CommandPalette
          open={palette}
          onOpenChange={setPalette}
          hotkey="mod+k"
          aria-label="Inner commands"
          items={[{ id: "inner", label: "Inside" }]}
        />
        <Drawer open={drawer} onOpenChange={setDrawer} title="Busy drawer" side={drawerSide}>
          <Menu trigger={(props) => <Button {...props}>Drawer menu</Button>}>
            <MenuItem>Drawer item</MenuItem>
          </Menu>
        </Drawer>
      </BusyOverlay>
      <Button onClick={() => setDisabled(!disabled)}>Toggle disabled</Button>
      <Button onClick={() => setCancelReset(!cancelReset)}>Cancel reset: {String(cancelReset)}</Button>
      <form
        id="contracts-form"
        onReset={(event) => {
          if (cancelReset) event.preventDefault();
        }}
        onSubmit={(event) => {
          event.preventDefault();
          setData(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Fieldset legend="Native controls" disabled={disabled}>
          <InputGroup aria-label="Server group">
            <InputAddon>https://</InputAddon>
            <Input aria-label="Server" name="host" defaultValue="localhost" />
            <InputAddon>:443</InputAddon>
          </InputGroup>
          <PasswordInput aria-label="Secret" name="secret" defaultValue="abcdef" />
          <PasswordInput
            aria-label="Controlled secret"
            name="controlled"
            value="owner"
            onChange={() => {}}
            revealed={revealed}
            onRevealedChange={setRevealed}
          />
          <SplitButton
            type="submit"
            name="action"
            value="save"
            menuLabel="Extra action"
            groupLabel="Split actions"
            menu={<MenuItem onSelect={() => setEvents((n) => n + 1)}>Alternative</MenuItem>}
          >
            Submit controls
          </SplitButton>
        </Fieldset>
        <Button type="reset">Reset controls</Button>
      </form>
      <output aria-label="Form result">{data}</output>
      <Button onClick={() => setCopyValue("second")}>Change copy</Button>
      <Button onClick={() => setMounted(!mounted)}>Mount copy</Button>
      {mounted ? (
        <CopyButton
          value={copyValue}
          resetDelay={500}
          onCopied={() => setEvents((n) => n + 1)}
          onCopyError={() => setEvents((n) => n + 10)}
        >
          Copy fixture
        </CopyButton>
      ) : null}
      <output aria-label="Events">{events}</output>
      <Pagination
        label="Fixture pages"
        page={page}
        pageCount={1000000}
        onPageChange={setPage}
        getPageHref={(next) => `?scenario=workbench-contracts&page=${next}`}
      />
      <output aria-label="Page">{page}</output>
      <Pagination label="Empty pages" page={1} pageCount={0} />
      <Breadcrumbs
        items={[
          { id: "root", label: "Home", href: "#home" },
          { id: "current", label: "Current" },
        ]}
      />
      <Stepper
        label="Interactive steps"
        activeStep={step}
        onStepChange={setStep}
        steps={[
          { id: "one", label: "First" },
          { id: "two", label: "Second", status: "error" },
          { id: "three", label: "Third", disabled: true },
        ]}
      />
      <Stepper
        label="Static steps"
        orientation="vertical"
        activeStep={1}
        steps={[
          { id: "one", label: "Completed" },
          { id: "two", label: "Active" },
        ]}
      />
      <Highlight
        data-testid="highlight"
        text={"<img src=x onerror=alert(1)> Ёж [a+b] İi 🙂"}
        query={["<img", "[a+b]", "ёж", "🙂"]}
      />
      <Button onClick={() => setLong(!long)}>Change text</Button>
      <Button onClick={() => setWidth(width === 180 ? 1800 : 180)}>Change width</Button>
      <div style={{ width, maxWidth: "100%" }}>
        <Truncate data-testid="truncate" text={long ? "A very long text ".repeat(12) : "Short"} />
      </div>
      <Timeline
        aria-label="Fixture events"
        items={[
          { id: "one", title: "Created", time: "Yesterday", dateTime: "2026-12-08", statusLabel: "Done" },
          { id: "two", title: "Running", current: true, description: "Working" },
        ]}
      />
      {params.has("unmount") ? <span>Unmount check</span> : null}
    </Stack>
  );
}
