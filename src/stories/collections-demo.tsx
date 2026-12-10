import { useState } from "react";
import {
  Button,
  Field,
  Fieldset,
  Input,
  Menu,
  MenuItem,
  Modal,
  OverflowList,
  RootikProvider,
  SortableList,
  Stack,
  Text,
  type TreeNode,
  TreeSelect,
} from "../index";

const initialTree: readonly TreeNode[] = [
  {
    id: "east",
    label: "East region",
    children: [
      { id: "east-1", label: "Node One" },
      { id: "east-2", label: "Node Two", disabled: true },
    ],
  },
  {
    id: "west",
    label: "West region",
    children: [
      { id: "west-1", label: "Node Three" },
      { id: "west-2", label: "Node Four" },
    ],
  },
  {
    id: "blocked",
    label: "Blocked region",
    disabled: true,
    children: [{ id: "blocked-1", label: "Blocked child" }],
  },
];
const initialItems = [
  { id: "alpha", label: "Alpha" },
  { id: "locked", label: "Locked" },
  { id: "beta", label: "Beta" },
  { id: "gamma", label: "Gamma" },
];
const actions = [
  { id: "alpha", label: "Alpha action", priority: 0 },
  { id: "beta", label: "Beta action", priority: 0 },
  { id: "gamma", label: "Gamma action", priority: 100 },
  { id: "delta", label: "Delta action", priority: 0 },
  { id: "epsilon", label: "Epsilon action", priority: 0 },
];
function PersistentAction({ id, label }: { readonly id: string; readonly label: string }) {
  const [count, setCount] = useState(0);
  return (
    <Button id={`overflow-${id}`} onClick={() => setCount(count + 1)}>
      {label} {count}
    </Button>
  );
}
export function CollectionsDemo() {
  const [treeItems, setTreeItems] = useState(initialTree);
  const [fieldDisabled, setFieldDisabled] = useState(false);
  const [cancelReset, setCancelReset] = useState(false);
  const [formData, setFormData] = useState("");
  const [value, setValue] = useState<string | null>("east-1");
  const [reject, setReject] = useState(false);
  const [calls, setCalls] = useState(0);
  const [sortable, setSortable] = useState(initialItems);
  const [order, setOrder] = useState<readonly string[]>(initialItems.map((item) => item.id));
  const [orderCalls, setOrderCalls] = useState(0);
  const [width, setWidth] = useState(1000);
  const [visible, setVisible] = useState<readonly string[]>([]);
  const [overflowItems, setOverflowItems] = useState(actions);
  const [modal, setModal] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <Stack gap={4}>
      <form
        id="collections-form"
        onReset={(event) => {
          if (cancelReset) event.preventDefault();
        }}
        onSubmit={(event) => {
          event.preventDefault();
          setFormData(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Fieldset
          legend={
            <Stack>
              <Text>Resource choice</Text>
              <TreeSelect items={treeItems} aria-label="Legend choice" name="legend" defaultValue="west-1" />
            </Stack>
          }
          disabled={fieldDisabled}
        >
          <Field label="Resource tree">
            {(binding) => (
              <TreeSelect
                {...binding}
                items={treeItems}
                name="resource"
                defaultValue="east-1"
                defaultExpandedIds={["east"]}
                required
                selectBranches={false}
                clearable
                treeLabel="Resource hierarchy"
              />
            )}
          </Field>
          <Input aria-label="After tree control" defaultValue="After" />
        </Fieldset>
        <Stack direction="row" wrap>
          <Button type="submit">Submit collections form</Button>
          <Button type="reset">Reset collections form</Button>
          <Button onClick={() => setFieldDisabled(!fieldDisabled)}>Toggle collection disabled</Button>
          <Button onClick={() => setCancelReset(!cancelReset)}>
            Cancel collection reset: {String(cancelReset)}
          </Button>
        </Stack>
        <output aria-label="Collections form result">{formData}</output>
      </form>
      <Field label="Controlled tree">
        {(binding) => (
          <TreeSelect
            {...binding}
            items={treeItems}
            value={value}
            onValueChange={(next) => {
              setCalls((n) => n + 1);
              if (!reject) setValue(next);
            }}
            clearable
            treeLabel="Controlled hierarchy"
          />
        )}
      </Field>
      <Stack direction="row" wrap>
        <Button onClick={() => setReject(!reject)}>Reject changes: {String(reject)}</Button>
        <Button onClick={() => setValue("missing")}>Unknown selected ID</Button>
        <Button onClick={() => setValue("east-2")}>Disabled selected ID</Button>
        <Button
          onClick={() =>
            setTreeItems((current) =>
              current.map((node) => ({
                ...node,
                children: node.children?.filter((item) => item.id !== "east-1"),
              })),
            )
          }
        >
          Remove first tree node
        </Button>
        <Button onClick={() => setTreeItems(initialTree)}>Restore tree</Button>
      </Stack>
      <output aria-label="Tree change calls">{calls}</output>
      <SortableList
        items={sortable}
        getKey={(item) => item.id}
        order={order}
        onOrderChange={(next) => {
          setOrderCalls((n) => n + 1);
          if (!reject) setOrder(next);
        }}
        isItemDisabled={(item) => item.id === "locked"}
        label="Resource order"
        getHandleLabel={(item) => `Move ${item.label}`}
        renderItem={(item) => (
          <Stack direction="row" wrap>
            <Text>{item.label}</Text>
            <Input aria-label={`Draft ${item.label}`} defaultValue={item.label} />
          </Stack>
        )}
      />
      <Stack direction="row" wrap>
        <Button onClick={() => setSortable((current) => current.filter((item) => item.id !== "alpha"))}>
          Remove dragged item
        </Button>
        <Button
          onClick={() => {
            setSortable(initialItems);
            setOrder(initialItems.map((item) => item.id));
          }}
        >
          Restore order
        </Button>
      </Stack>
      <output aria-label="Accepted order">{JSON.stringify(order)}</output>
      <output aria-label="Order change calls">{orderCalls}</output>
      <Stack direction="row" wrap>
        <Button onClick={() => setWidth(240)}>Narrow actions</Button>
        <Button onClick={() => setWidth(60)}>Tiny actions</Button>
        <Button onClick={() => setWidth(1000)}>Wide actions</Button>
        <Button onClick={() => setOverflowItems((current) => current.filter((item) => item.id !== "alpha"))}>
          Remove focused action
        </Button>
      </Stack>
      <div style={{ width, maxWidth: "100%" }}>
        <OverflowList
          items={overflowItems}
          getKey={(item) => item.id}
          getPriority={(item) => item.priority}
          onVisibleIdsChange={setVisible}
          label="Measured actions"
          renderItem={(item) => <PersistentAction id={item.id} label={item.label} />}
          renderOverflow={(hidden) => (
            <Menu
              trigger={(props) => (
                <Button {...props} aria-label={`More actions: ${hidden.length}`}>
                  More {hidden.length}
                </Button>
              )}
            >
              {hidden.map((item) => (
                <MenuItem key={item.id} onSelect={() => setMessage(item.label)}>
                  Run {item.label}
                </MenuItem>
              ))}
            </Menu>
          )}
        />
      </div>
      <output aria-label="Visible action IDs">{JSON.stringify(visible)}</output>
      <output aria-label="Overflow action result">{message}</output>
      <Button onClick={() => setModal(true)}>Open collection dialog</Button>
      <Modal open={modal} onOpenChange={setModal} title="Collection dialog">
        <RootikProvider mode="dark" clarity="minimal">
          <TreeSelect items={treeItems} aria-label="Dialog tree" treeLabel="Dialog hierarchy" clearable />
          <Input aria-label="After dialog tree" />
        </RootikProvider>
      </Modal>
    </Stack>
  );
}
