import { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  ConfirmHost,
  Drawer,
  Field,
  Fieldset,
  Grid,
  Heading,
  Input,
  Menu,
  MenuItem,
  Modal,
  Radio,
  RootikProvider,
  Select,
  SplitPane,
  Stack,
  Surface,
  Text,
  ToastProvider,
  useConfirm,
  useToast,
} from "rootik";

function RecipeSettings() {
  const [submitted, setSubmitted] = useState("");
  return (
    <form
      aria-label="Installed recipe settings"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(JSON.stringify([...new FormData(event.currentTarget)]));
      }}
    >
      <Stack gap={2}>
        <Field label="Recipe profile name" required>
          {(control) => <Input {...control} name="profile" defaultValue="Main" minLength={2} />}
        </Field>
        <Field label="Recipe route" required>
          {(control) => (
            <Select {...control} name="route" defaultValue="local">
              <option value="local">Local</option>
              <option value="backup">Backup</option>
            </Select>
          )}
        </Field>
        <Fieldset legend="Recipe connection mode">
          <Grid minColWidth="10em">
            <Surface padding="sm" border>
              <Radio name="mode" value="auto" label="Automatic recipe mode" defaultChecked required />
            </Surface>
            <Surface padding="sm" border>
              <Radio name="mode" value="manual" label="Manual recipe mode" required />
            </Surface>
          </Grid>
        </Fieldset>
        <Fieldset legend="Recipe protocols">
          <Grid minColWidth="8em">
            <Surface padding="sm" border>
              <Checkbox name="protocol" value="tcp" label="Recipe TCP" defaultChecked />
            </Surface>
            <Surface padding="sm" border>
              <Checkbox name="protocol" value="udp" label="Recipe UDP" />
            </Surface>
          </Grid>
          <Checkbox name="locked" value="policy" label="Recipe managed policy" defaultChecked disabled />
        </Fieldset>
        <Stack direction="row" gap={2}>
          <Button type="submit">Submit recipe settings</Button>
          <Button type="reset">Reset recipe settings</Button>
        </Stack>
        <output aria-label="Installed recipe form data">{submitted}</output>
      </Stack>
    </form>
  );
}

function RecipeConfirmedAction() {
  const { confirm } = useConfirm();
  const pending = useRef<AbortController | null>(null);
  const [deleted, setDeleted] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => () => pending.current?.abort(), []);
  return (
    <Stack gap={2}>
      <Button
        disabled={deleted || busy}
        onClick={async () => {
          const controller = new AbortController();
          pending.current = controller;
          setBusy(true);
          const accepted = await confirm({
            title: "Delete installed recipe profile?",
            confirmLabel: "Delete recipe now",
            cancelLabel: "Keep recipe profile",
            signal: controller.signal,
          });
          if (controller.signal.aborted) return;
          setBusy(false);
          if (accepted) setDeleted(true);
        }}
      >
        Delete recipe profile
      </Button>
      <output aria-label="Installed recipe profile state">{deleted ? "deleted" : "retained"}</output>
    </Stack>
  );
}

function RecipeMenuColumns() {
  const [latency, setLatency] = useState(true),
    [traffic, setTraffic] = useState(false);
  return (
    <Stack gap={2}>
      <Menu
        aria-label="Installed recipe columns"
        trigger={(props) => <Button {...props}>Recipe columns</Button>}
      >
        <MenuItem selected={latency} closeOnSelect={false} onSelect={() => setLatency(!latency)}>
          Recipe latency
        </MenuItem>
        <MenuItem selected={traffic} closeOnSelect={false} onSelect={() => setTraffic(!traffic)}>
          Recipe traffic
        </MenuItem>
      </Menu>
      <table>
        <caption>Installed recipe routes</caption>
        <thead>
          <tr>
            <th scope="col">Route</th>
            {latency && <th scope="col">Latency</th>}
            {traffic && <th scope="col">Traffic</th>}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Local</th>
            {latency && <td>42 ms</td>}
            {traffic && <td>5 MB</td>}
          </tr>
        </tbody>
      </table>
    </Stack>
  );
}

function RecipeShellNavigation() {
  const [open, setOpen] = useState(false),
    [current, setCurrent] = useState("Routes");
  return (
    <Stack gap={2}>
      <Button aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        Open recipe navigation
      </Button>
      <Drawer side="left" title="Installed recipe navigation" open={open} onOpenChange={setOpen}>
        <Stack gap={2}>
          {["Routes", "Settings"].map((label) => (
            <Button
              key={label}
              aria-pressed={current === label}
              onClick={() => {
                setCurrent(label);
                setOpen(false);
              }}
            >
              Recipe {label}
            </Button>
          ))}
        </Stack>
      </Drawer>
      <output aria-label="Installed recipe page">{current}</output>
    </Stack>
  );
}

function RecipeRenameDialog() {
  const [open, setOpen] = useState(false),
    [saved, setSaved] = useState("Main");
  return (
    <Stack gap={2}>
      <Button onClick={() => setOpen(true)}>Rename recipe profile</Button>
      <output aria-label="Installed recipe saved name">{saved}</output>
      <Modal title="Installed recipe rename" open={open} onOpenChange={setOpen}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(String(new FormData(event.currentTarget).get("name")));
            setOpen(false);
          }}
        >
          <Stack gap={2}>
            <Field label="Recipe new name" required>
              {(control) => <Input {...control} name="name" defaultValue={saved} />}
            </Field>
            <Button type="submit">Save recipe name</Button>
            <Button onClick={() => setOpen(false)}>Cancel recipe rename</Button>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}

function RecipeUndoAction() {
  const { toast } = useToast();
  const [connected, setConnected] = useState(true);
  return (
    <Stack gap={2}>
      <Button
        disabled={!connected}
        onClick={() => {
          setConnected(false);
          toast({
            id: "installed-recipe-undo",
            title: "Installed recipe disconnected",
            duration: 0,
            action: { label: "Undo recipe disconnect", onClick: () => setConnected(true) },
          });
        }}
      >
        Disconnect recipe
      </Button>
      <output aria-label="Installed recipe connection">{connected ? "connected" : "disconnected"}</output>
    </Stack>
  );
}

export function ConsumerCompositionRecipes() {
  const [size, setSize] = useState(140);
  return (
    <section aria-label="Installed composition recipes">
      <Stack gap={3}>
        <Heading level={3}>Installed composition recipes</Heading>
        <RecipeSettings />
        <ConfirmHost>
          <RecipeConfirmedAction />
        </ConfirmHost>
        <RecipeMenuColumns />
        <RecipeShellNavigation />
        <RecipeRenameDialog />
        <ToastProvider regionLabel="Installed recipe notifications">
          <RecipeUndoAction />
        </ToastProvider>
        <SplitPane
          resizable
          stackOnCompact={false}
          size={size}
          onSizeChange={setSize}
          minSize={100}
          maxSize={300}
          handleLabel="Installed recipe panel width"
          style={{ minHeight: "8em" }}
          primary={
            <Box padding="sm">
              <Text>Recipe settings panel</Text>
            </Box>
          }
          secondary={
            <Box padding="sm">
              <Text>Recipe workspace</Text>
            </Box>
          }
        />
        <output aria-label="Installed recipe panel size">{size}</output>
        <RootikProvider mode="light" clarity="minimal" theme="cobaltMonolith">
          <Surface padding="sm" border role="region" aria-label="Installed recipe local scope">
            <Text>Independent light minimal scope</Text>
          </Surface>
        </RootikProvider>
      </Stack>
    </section>
  );
}
