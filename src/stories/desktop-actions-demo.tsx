import { useState } from "react";
import {
  Button,
  ContextMenu,
  Input,
  Menu,
  Menubar,
  MenubarMenu,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  Modal,
  RootikProvider,
  Stack,
  Text,
  Toolbar,
} from "../index";
export function DesktopActionsDemo() {
  const [sort, setSort] = useState("name");
  const [calls, setCalls] = useState(0);
  const [action, setAction] = useState("None");
  const [modal, setModal] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [vertical, setVertical] = useState(false);
  const [rtl, setRtl] = useState(false);
  const [reject, setReject] = useState(false);
  const commands = (
    <>
      <MenuItem onSelect={() => setAction("Opened")}>Open resource</MenuItem>
      <MenuItem disabled>Unavailable action</MenuItem>
      <MenuSub label="Move resource">
        <MenuItem onSelect={() => setAction("Moved east")}>East</MenuItem>
        <MenuSub label="Other regions">
          <MenuItem onSelect={() => setAction("Moved north")}>North</MenuItem>
          <MenuItem>South</MenuItem>
        </MenuSub>
      </MenuSub>
      <MenuSub label="Export resource">
        <MenuItem onSelect={() => setAction("Exported JSON")}>JSON</MenuItem>
        <MenuItem>CSV</MenuItem>
      </MenuSub>
      <MenuSeparator />
      <MenuRadioGroup
        label="Sort resources"
        value={sort}
        onValueChange={(next) => {
          setSort(next);
          setCalls((n) => n + 1);
        }}
      >
        <MenuRadioItem value="name" closeOnSelect={false}>
          By name
        </MenuRadioItem>
        <MenuRadioItem value="load" closeOnSelect={false}>
          By load
        </MenuRadioItem>
        <MenuRadioItem value="locked" disabled>
          Locked sort
        </MenuRadioItem>
      </MenuRadioGroup>
      <MenuItem onSelect={() => setAction("Archived")}>Archive resource</MenuItem>
    </>
  );
  return (
    <Stack gap={4}>
      <Menubar label="Workspace menu" dir={rtl ? "rtl" : "ltr"}>
        <MenubarMenu value="file" label="File" aria-label="File actions">
          {commands}
        </MenubarMenu>
        <MenubarMenu value="edit" label="Edit" aria-label="Edit actions">
          <MenuItem onSelect={() => setAction("Undone")}>Undo</MenuItem>
          <MenuItem>Redo</MenuItem>
        </MenubarMenu>
        <MenubarMenu value="locked" label="Locked" disabled>
          <MenuItem>Hidden action</MenuItem>
        </MenubarMenu>
        <MenubarMenu value="view" label="View" aria-label="View actions">
          <MenuItem>Zoom in</MenuItem>
          <MenuItem>Zoom out</MenuItem>
        </MenubarMenu>
      </Menubar>
      <Toolbar
        label="Resource tools"
        orientation={vertical ? "vertical" : "horizontal"}
        dir={rtl ? "rtl" : "ltr"}
      >
        <Button>Refresh resources</Button>
        <Button disabled>Unavailable tool</Button>
        {!removed ? <Button disabled={disabled}>Pin resource</Button> : null}
        <Button>Inspect resource</Button>
        <Input aria-label="Toolbar search" defaultValue="Node" />
      </Toolbar>
      <Stack direction="row" wrap>
        <Button onClick={() => setDisabled(!disabled)}>Toggle tool disabled</Button>
        <Button onClick={() => setRemoved(!removed)}>Toggle tool removed</Button>
        <Button onClick={() => setVertical(!vertical)}>Toggle vertical</Button>
        <Button onClick={() => setRtl(!rtl)}>Toggle RTL</Button>
        <Button onClick={() => setReject(!reject)}>Controlled rejection: {String(reject)}</Button>
      </Stack>
      <ContextMenu<HTMLElement>
        label="Resource context"
        disabled={disabled}
        trigger={(props) => (
          <section
            {...props}
            aria-label="Resource region"
            style={{ border: "1px solid var(--rk-hairline)", padding: "2em", minHeight: "7em" }}
          >
            <Text>Node 14 · East</Text>
            <Text as="p">Right click or Shift+F10 for resource actions.</Text>
          </section>
        )}
      >
        {commands}
      </ContextMenu>
      <Menu trigger={(props) => <Button {...props}>Resource menu</Button>}>{commands}</Menu>
      <Menu
        open={reject ? false : undefined}
        onOpenChange={() => setAction("Open requested")}
        trigger={(props) => <Button {...props}>Controlled menu</Button>}
      >
        <MenuItem>Controlled item</MenuItem>
      </Menu>
      <Menu trigger={(props) => <Button {...props}>Default radio menu</Button>}>
        <MenuLabel>View density</MenuLabel>
        <MenuRadioGroup defaultValue="compact" label="Density">
          <MenuRadioItem value="compact" closeOnSelect={false}>
            Compact
          </MenuRadioItem>
          <MenuRadioItem value="comfortable" closeOnSelect={false}>
            Comfortable
          </MenuRadioItem>
        </MenuRadioGroup>
      </Menu>
      <output aria-label="Selected action">{action}</output>
      <output aria-label="Sort calls">{calls}</output>
      <Button onClick={() => setModal(true)}>Open action dialog</Button>
      <Modal open={modal} onOpenChange={setModal} title="Resource dialog">
        <RootikProvider mode="dark" clarity="minimal">
          <ContextMenu<HTMLElement>
            label="Dialog context"
            trigger={(props) => (
              <section {...props} aria-label="Dialog region">
                Dialog resource
              </section>
            )}
          >
            {commands}
          </ContextMenu>
        </RootikProvider>
      </Modal>
      <Button>After desktop actions</Button>
    </Stack>
  );
}
