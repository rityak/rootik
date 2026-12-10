import { useState } from "react";
import { Button, Field, Menu, MenuItem, OverflowList, SortableList, TreeSelect } from "rootik";

const tree = [
  {
    id: "parent",
    label: "Installed parent",
    children: [
      { id: "child", label: "Installed child" },
      { id: "second", label: "Installed second" },
    ],
  },
];
const rows = [
  { id: "first", label: "First" },
  { id: "second", label: "Second" },
  { id: "third", label: "Third" },
];
export function ConsumerCollections() {
  const [submitted, setSubmitted] = useState("");
  return (
    <section aria-label="Installed collections">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Field label="Installed tree choice">
          {(binding) => (
            <TreeSelect
              {...binding}
              items={tree}
              name="tree"
              required
              defaultValue="child"
              selectBranches={false}
              clearable
              treeLabel="Installed hierarchy"
            />
          )}
        </Field>
        <Button type="submit">Submit installed collections</Button>
        <Button type="reset">Reset installed collections</Button>
        <output aria-label="Installed collection form result">{submitted}</output>
      </form>
      <SortableList
        items={rows}
        getKey={(item) => item.id}
        renderItem={(item) => item.label}
        getHandleLabel={(item) => `Move installed ${item.label}`}
        label="Installed sortable"
      />
      <div style={{ width: 120 }}>
        <OverflowList
          items={rows}
          getKey={(item) => item.id}
          label="Installed overflow"
          renderItem={(item) => <Button>Installed action {item.label}</Button>}
          renderOverflow={(hidden) => (
            <Menu
              trigger={(props) => (
                <Button {...props} aria-label={`Installed more ${hidden.length}`}>
                  More {hidden.length}
                </Button>
              )}
            >
              {hidden.map((item) => (
                <MenuItem key={item.id}>Installed hidden {item.label}</MenuItem>
              ))}
            </Menu>
          )}
        />
      </div>
    </section>
  );
}
