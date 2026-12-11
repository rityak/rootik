import { useState } from "react";
import {
  Breadcrumbs,
  BusyOverlay,
  Button,
  ButtonGroup,
  CopyButton,
  DataState,
  Drawer,
  Highlight,
  Input,
  InputAddon,
  InputGroup,
  MenuItem,
  Meter,
  Pagination,
  PasswordInput,
  Progress,
  ProgressRing,
  Skeleton,
  Spinner,
  SplitButton,
  Stepper,
  Timeline,
  Truncate,
} from "rootik";

export function ConsumerWorkbench() {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  return (
    <section aria-label="Installed workbench">
      <Breadcrumbs
        items={[
          { id: "root", label: "Root", href: "#root" },
          { id: "app", label: "Workbench" },
        ]}
      />
      <Spinner label="Installed loading" />
      <Progress label="Installed progress" value={50} />
      <ProgressRing label="Installed ring" value={25} />
      <Skeleton lines={1} />
      <Meter label="Installed quota" value={35} />
      <BusyOverlay busy={false}>
        <DataState status="ready">
          <Highlight text="Installed Rootik" query="Rootik" />
          <Truncate text="Installed Rootik" />
        </DataState>
      </BusyOverlay>
      <Timeline
        items={[{ id: "start", title: "Installed event", time: "Yesterday", dateTime: "2026-12-08" }]}
      />
      <Stepper activeStep={0} steps={[{ id: "start", label: "Start" }]} />
      <Pagination label="Installed pages" page={page} pageCount={3} onPageChange={setPage} />
      <ButtonGroup aria-label="Installed actions">
        <Button onClick={() => setOpen(true)}>Open installed drawer</Button>
      </ButtonGroup>
      <SplitButton menuLabel="Installed split menu" menu={<MenuItem>Installed secondary action</MenuItem>}>
        Installed main action
      </SplitButton>
      <CopyButton value="installed" onCopied={() => {}}>
        Installed copy
      </CopyButton>
      <Drawer open={open} onOpenChange={setOpen} title="Installed drawer">
        <InputGroup aria-label="Installed address">
          <InputAddon>https://</InputAddon>
          <Input aria-label="Installed host" defaultValue="localhost" />
        </InputGroup>
        <PasswordInput aria-label="Installed password" defaultValue="secret" />
      </Drawer>
    </section>
  );
}
