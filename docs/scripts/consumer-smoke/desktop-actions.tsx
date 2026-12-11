import { useState } from "react";
import {
  Button,
  ContextMenu,
  Menubar,
  MenubarMenu,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSub,
  Toolbar,
} from "rootik";
export function ConsumerDesktopActions() {
  const [sort, setSort] = useState("name");
  return (
    <section aria-label="Installed desktop actions">
      <Menubar label="Installed menubar">
        <MenubarMenu value="file" label="Installed File">
          <MenuSub label="Installed export">
            <MenuItem>Installed JSON</MenuItem>
          </MenuSub>
          <MenuRadioGroup label="Installed sort" value={sort} onValueChange={setSort}>
            <MenuRadioItem value="name" closeOnSelect={false}>
              Installed name order
            </MenuRadioItem>
            <MenuRadioItem value="size" closeOnSelect={false}>
              Installed size order
            </MenuRadioItem>
          </MenuRadioGroup>
        </MenubarMenu>
        <MenubarMenu value="view" label="Installed View">
          <MenuItem>Installed show files</MenuItem>
        </MenubarMenu>
      </Menubar>
      <Toolbar label="Installed tools">
        <Button>Installed refresh</Button>
        <Button disabled>Installed disabled</Button>
        <Button>Installed inspect</Button>
      </Toolbar>
      <ContextMenu<HTMLElement>
        label="Installed context"
        trigger={(props) => (
          <section {...props} aria-label="Installed file region">
            Installed resource
          </section>
        )}
      >
        <MenuItem>Installed context action</MenuItem>
      </ContextMenu>
    </section>
  );
}
