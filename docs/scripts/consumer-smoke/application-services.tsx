import { useState } from "react";
import {
  Button,
  ConfirmHost,
  Heading,
  Input,
  MasterDetail,
  ShortcutsSheet,
  TableOfContents,
  useConfirm,
} from "rootik";

function InstalledServiceAction() {
  const service = useConfirm();
  const [result, setResult] = useState("");
  return (
    <>
      <Button
        onClick={() => {
          void service
            .confirm({ title: "Installed confirmation", tone: "danger" })
            .then((value) => setResult(String(value)));
        }}
      >
        Ask installed confirmation
      </Button>
      <output aria-label="Installed confirmation result">{result}</output>
    </>
  );
}
export function ConsumerApplicationServices() {
  const [detail, setDetail] = useState(false),
    [sheet, setSheet] = useState(false);
  const [scroll, setScroll] = useState<HTMLElement | null>(null);
  return (
    <section aria-label="Installed application services">
      <div style={{ width: 320, maxWidth: "100%", height: 200, display: "flex" }}>
        <MasterDetail
          masterLabel="Installed master"
          detailLabel="Installed detail"
          detailOpen={detail}
          onDetailOpenChange={setDetail}
          master={<Button onClick={() => setDetail(true)}>Open installed detail</Button>}
          detail={<Input aria-label="Installed resource draft" defaultValue="Installed retained draft" />}
        />
      </div>
      <ConfirmHost>
        <InstalledServiceAction />
      </ConfirmHost>
      <Button onClick={() => setSheet(true)}>Installed shortcuts</Button>
      <ShortcutsSheet
        title="Installed shortcut help"
        open={sheet}
        onOpenChange={setSheet}
        groups={[
          {
            id: "file",
            label: "File",
            items: [{ id: "save", label: "Installed save", keys: ["Ctrl", "S"] }],
          },
        ]}
      />
      <TableOfContents
        label="Installed contents"
        scrollContainer={scroll}
        items={[
          { id: "installed-overview", label: "Installed overview" },
          { id: "installed-routing", label: "Installed routing" },
        ]}
      />
      <article ref={setScroll} aria-label="Installed document" style={{ height: 120, overflow: "auto" }}>
        <section style={{ minHeight: 180 }}>
          <Heading id="installed-overview" level={3}>
            Installed overview
          </Heading>
        </section>
        <section style={{ minHeight: 180 }}>
          <Heading id="installed-routing" level={3}>
            Installed routing
          </Heading>
        </section>
      </article>
    </section>
  );
}
