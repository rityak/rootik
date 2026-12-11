import { useState } from "react";
import {
  Button,
  Input,
  Menu,
  MenuItem,
  Modal,
  OverflowList,
  SortableList,
  Stack,
  TreeSelect,
} from "../../../src";

const items = Object.freeze([
  { id: "a", label: "A" },
  { id: "b", label: "B" },
  { id: "c", label: "C" },
]);
const nodes = [
  {
    id: "root",
    label: "Root",
    children: [
      { id: "one", label: "One" },
      { id: "two", label: "Two" },
    ],
  },
] as const;
export function CollectionsContracts() {
  const [submitted, setSubmitted] = useState("");
  const [inspector, setInspector] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState(true);
  const [show, setShow] = useState(true);
  const [horizontal, setHorizontal] = useState(false);
  const [lastOrder, setLastOrder] = useState("");
  return (
    <Stack gap={3}>
      <form
        id="external-collection-form"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Button type="submit">Submit external tree</Button>
        <Button type="reset">Reset external tree</Button>
      </form>
      <TreeSelect
        items={nodes}
        name="external"
        form="external-collection-form"
        defaultValue="one"
        required
        aria-label="External tree"
      />
      <TreeSelect items={nodes} defaultValue="one" readOnly aria-label="Read only tree" />
      <output aria-label="External collection result">{submitted}</output>
      <Button onClick={() => setDuplicate(!duplicate)}>Toggle invalid items</Button>
      <TreeSelect
        items={duplicate ? [nodes[0], nodes[0]] : nodes}
        aria-label="Invalid tree"
        treeLabel="Invalid hierarchy"
      />
      <OverflowList
        items={duplicate ? [items[0], items[0]] : items}
        getKey={(item) => item?.id ?? "none"}
        renderItem={(item) => <Button>{item?.label}</Button>}
        renderOverflow={(hidden) => <Button>Overflow {hidden.length}</Button>}
      />
      <Button onClick={() => setHorizontal(!horizontal)}>Toggle horizontal RTL</Button>
      <Button onClick={() => setShow(!show)}>Toggle collection mount</Button>
      {show ? (
        <SortableList
          items={items}
          getKey={(item) => item.id}
          renderItem={(item) => <Input aria-label={`Uncontrolled ${item.label}`} defaultValue={item.label} />}
          defaultOrder={["c", "a", "b"]}
          onOrderChange={(ids) => setLastOrder(JSON.stringify(ids))}
          orientation={horizontal ? "horizontal" : "vertical"}
          dir={horizontal ? "rtl" : "ltr"}
          label="Uncontrolled sortable"
          getHandleLabel={(item) => `Uncontrolled move ${item.label}`}
        />
      ) : null}
      <SortableList items={[undefined, 1]} getKey={String} renderItem={String} label="Primitive sortable" />
      <div style={{ width: 500, maxWidth: "100%" }}>
        <OverflowList
          items={items}
          getKey={(item) => item.id}
          getPriority={(item) => (item.id === "b" ? 100 : 0)}
          label="Modal actions"
          renderItem={(item) => (
            <>
              <Button onClick={() => setInspector(item.id)}>Open {item.label} inspector</Button>
              <Modal
                open={inspector === item.id}
                onOpenChange={(open) => {
                  if (!open) setInspector(null);
                }}
                title="Overflow inspector"
              >
                <Input aria-label="Inspector note" />
              </Modal>
            </>
          )}
          renderOverflow={(hidden) => (
            <Menu
              trigger={(props) => (
                <Button {...props} aria-label="More inspector actions">
                  More {hidden.length}
                </Button>
              )}
            >
              {hidden.map((item) => (
                <MenuItem key={item.id} onSelect={() => setInspector(item.id)}>
                  Inspect {item.label}
                </MenuItem>
              ))}
            </Menu>
          )}
        />
      </div>
      <output aria-label="Uncontrolled order result">{lastOrder}</output>
    </Stack>
  );
}
