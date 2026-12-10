import { useEffect, useRef, useState } from "react";
import {
  Button,
  ConfirmHost,
  Heading,
  Input,
  MasterDetail,
  Modal,
  RootikProvider,
  ShortcutsSheet,
  Stack,
  TableOfContents,
  Text,
  useConfirm,
} from "../index";

const groups = [
  {
    id: "navigation",
    label: "Navigation",
    items: [
      { id: "search", label: "Find resources", keys: ["Ctrl", "K"], description: "Open resource search" },
      { id: "back", label: "Back to list", keys: ["Alt", "Left"] },
    ],
  },
  {
    id: "editing",
    label: "Editing",
    items: [{ id: "save", label: "Save profile", keys: ["Ctrl", "S"], description: "Keep current changes" }],
  },
];
const toc = [
  { id: "profile-overview", label: "Overview" },
  { id: "маршрут / routing", label: "Routing", level: 2 },
  { id: "profile-security", label: "Security" },
  { id: "not-loaded", label: "Optional section" },
];
function ServiceActions({
  report,
  remove,
}: {
  readonly report: (text: string) => void;
  readonly remove: () => void;
}) {
  const service = useConfirm();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(
    () => () => {
      for (const timer of timers.current) clearTimeout(timer);
    },
    [],
  );
  return (
    <Stack direction="row" wrap>
      <Button
        onClick={() => {
          void service
            .confirm({
              title: "Delete profile?",
              description: "The application decides what to do with this result.",
              tone: "danger",
              confirmLabel: "Delete profile",
            })
            .then((value) => report(`delete:${value}`));
        }}
      >
        Confirm deletion
      </Button>
      <Button
        onClick={() => {
          void Promise.all([
            service.confirm({
              title: "First queued",
              description: <Button onClick={service.cancelAll}>Cancel queued dialogs</Button>,
            }),
            service.prompt({ title: "Second queued", label: "Queued name", defaultValue: "Second value" }),
          ]).then((values) => report(JSON.stringify(values)));
        }}
      >
        Queue two requests
      </Button>
      <Button
        onClick={() => {
          void service
            .prompt({
              title: "Rename profile",
              label: "Profile name",
              defaultValue: "bad",
              required: true,
              validate: async (value) => {
                await new Promise((resolve) => setTimeout(resolve, 300));
                if (value === "throw") throw new Error("Validation transport");
                return value === "bad" ? "Reserved name" : null;
              },
            })
            .then((value) => report(`prompt:${value}`));
        }}
      >
        Async prompt
      </Button>
      <Button
        onClick={() => {
          const abort = new AbortController();
          timers.current.push(setTimeout(() => abort.abort(), 300));
          void service
            .confirm({ title: "Expiring request", signal: abort.signal })
            .then((value) => report(`expired:${value}`));
        }}
      >
        Expiring confirm
      </Button>
      <Button
        onClick={() => {
          const abort = new AbortController();
          timers.current.push(setTimeout(() => abort.abort(), 300));
          void Promise.all([
            service.confirm({ title: "Queue survivor" }),
            service.confirm({ title: "Cancelled before display", signal: abort.signal }),
          ]).then((values) => report(JSON.stringify(values)));
        }}
      >
        Queue with cancelled second
      </Button>
      <Button
        onClick={() => {
          void service
            .confirm({
              title: "Host lifecycle",
              description: <Button onClick={remove}>Remove confirmation service</Button>,
            })
            .then((value) => report(`unmounted:${value}`));
        }}
      >
        Unmountable confirm
      </Button>
    </Stack>
  );
}
function NestedService({ report }: { readonly report: (text: string) => void }) {
  const service = useConfirm();
  return (
    <Button
      onClick={() => {
        void service
          .confirm({ title: "Inner confirmation", tone: "danger" })
          .then((value) => report(`inner:${value}`));
      }}
    >
      Confirm from dialog
    </Button>
  );
}
export function ApplicationServicesDemo() {
  const [detailOpen, setDetailOpen] = useState(false);
  const [reject, setReject] = useState(false);
  const [selected, setSelected] = useState("Alpha");
  const [narrow, setNarrow] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [host, setHost] = useState(true);
  const [result, setResult] = useState("");
  const [shortcuts, setShortcuts] = useState(false);
  const [badShortcuts, setBadShortcuts] = useState(false);
  const [scrollNode, setScrollNode] = useState<HTMLElement | null>(null);
  const [documentMode, setDocumentMode] = useState(false);
  const [active, setActive] = useState<string | null>(toc[0]?.id ?? null);
  const [rejectActive, setRejectActive] = useState(false);
  const [activeCalls, setActiveCalls] = useState(0);
  const [hideSecurity, setHideSecurity] = useState(false);
  const [badToc, setBadToc] = useState(false);
  const [showToc, setShowToc] = useState(true);
  return (
    <Stack gap={4}>
      <Heading level={3}>Resource workspace</Heading>
      <Stack direction="row" wrap>
        <Button onClick={() => setNarrow(!narrow)}>Compact workspace</Button>
        <Button onClick={() => setReject(!reject)}>Reject navigation: {String(reject)}</Button>
        <Button onClick={() => setRemoved(!removed)}>Remove selected resource</Button>
        <Button onClick={() => setDetailOpen(false)}>Show master externally</Button>
      </Stack>
      <div
        style={{
          width: narrow ? 420 : "100%",
          maxWidth: "100%",
          height: "22em",
          minWidth: 0,
          display: "flex",
        }}
      >
        <MasterDetail
          data-testid="services-master-detail"
          masterLabel="Resource list"
          detailLabel="Resource details"
          detailOpen={detailOpen}
          onDetailOpenChange={(next) => {
            if (!reject) setDetailOpen(next);
          }}
          resizable
          master={
            <Stack gap={2}>
              {["Alpha", "Beta"]
                .filter((name) => !(removed && name === selected))
                .map((name) => (
                  <Button
                    key={name}
                    onClick={() => {
                      setSelected(name);
                      if (!reject) setDetailOpen(true);
                    }}
                  >
                    Open {name}
                  </Button>
                ))}
              <Input aria-label="Resource search" />
            </Stack>
          }
          detail={
            <Stack gap={2}>
              <Heading level={3}>{selected} details</Heading>
              <Input aria-label="Resource draft" defaultValue="Retained resource draft" />
              <Button onClick={() => setDialog(true)}>Open resource dialog</Button>
              <Button
                onClick={() => {
                  setDialog(true);
                  setDetailOpen(false);
                }}
              >
                Open dialog and return master
              </Button>
              <Modal open={dialog} onOpenChange={setDialog} title="Resource dialog">
                <RootikProvider mode="light" clarity="minimal">
                  <ConfirmHost confirmLabel="Inner confirm">
                    <Input aria-label="Resource dialog field" />
                    <NestedService report={setResult} />
                  </ConfirmHost>
                </RootikProvider>
              </Modal>
            </Stack>
          }
        />
      </div>
      <Heading level={3}>Confirmation service</Heading>
      {host ? (
        <ConfirmHost>
          <ServiceActions report={setResult} remove={() => setHost(false)} />
        </ConfirmHost>
      ) : (
        <Button onClick={() => setHost(true)}>Mount confirmation service</Button>
      )}
      <output aria-label="Service result">{result}</output>
      <Stack direction="row" wrap>
        <Button onClick={() => setShortcuts(true)}>Open shortcuts sheet</Button>
        <Button onClick={() => setBadShortcuts(!badShortcuts)}>Duplicate shortcut IDs</Button>
      </Stack>
      <ShortcutsSheet
        title="Application shortcuts"
        open={shortcuts}
        onOpenChange={setShortcuts}
        groups={badShortcuts ? [groups[0], groups[0]].filter((group) => group !== undefined) : groups}
      />
      <Heading level={3}>Profile documentation</Heading>
      <Stack direction="row" wrap>
        <Button onClick={() => setDocumentMode(!documentMode)}>Use document scrolling</Button>
        <Button onClick={() => setRejectActive(!rejectActive)}>
          Reject active section: {String(rejectActive)}
        </Button>
        <Button onClick={() => setHideSecurity(!hideSecurity)}>Remove security section</Button>
        <Button onClick={() => setBadToc(!badToc)}>Duplicate section IDs</Button>
        <Button onClick={() => setShowToc(!showToc)}>Toggle contents</Button>
      </Stack>
      {showToc && (
        <TableOfContents
          label="Profile contents"
          items={badToc ? [toc[0], toc[0]].filter((item) => item !== undefined) : toc}
          scrollContainer={documentMode ? null : scrollNode}
          offset={12}
          activeId={active}
          onActiveIdChange={(next) => {
            setActiveCalls((n) => n + 1);
            if (!rejectActive) setActive(next);
          }}
        />
      )}
      <Text as="p">
        Active section requests: <output aria-label="Active section requests">{activeCalls}</output>
      </Text>
      <article
        ref={setScrollNode}
        aria-label="Profile document"
        style={{
          height: documentMode ? "auto" : "20em",
          overflow: documentMode ? "visible" : "auto",
          border: "1px solid var(--rk-hairline)",
          padding: "1em",
        }}
      >
        {toc
          .slice(0, 3)
          .filter((item) => !(hideSecurity && item.id === "profile-security"))
          .map((item) => (
            <section key={item.id} style={{ minHeight: "22em" }}>
              <Heading id={item.id} level={3}>
                {item.label}
              </Heading>
              <Text as="p">{`Documentation for ${item.label}. `.repeat(12)}</Text>
              {item.id === "маршрут / routing" && <Input aria-label="Routing documentation note" />}
            </section>
          ))}
      </article>
      <Input aria-label="After application services" />
    </Stack>
  );
}
