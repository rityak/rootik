import { useState } from "react";
import {
  Avatar,
  Button,
  ButtonGroup,
  Heading,
  Input,
  ListRow,
  Modal,
  Popover,
  RootikProvider,
  SectionHeader,
  Stack,
  StatusBar,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  TopBar,
} from "rootik";

/** Exercises real packed CSS and retained portal ownership, independently of source stories. */
export function ConsumerCompatibility() {
  const [count, setCount] = useState(0),
    [tab, setTab] = useState("first"),
    [modal, setModal] = useState(false);
  return (
    <section aria-label="Installed compatibility">
      <RootikProvider fontSize={20}>
        <div style={{ width: 280, maxWidth: "100%" }}>
          <TopBar
            start={<Heading level={4}>Installed compatibility header</Heading>}
            center={<Input aria-label="Installed header search" />}
            end={
              <ButtonGroup>
                <Button size="md" onClick={() => setCount((n) => n + 1)}>
                  Installed header apply
                </Button>
              </ButtonGroup>
            }
          />
          <SectionHeader
            start={<Text>Installed section heading</Text>}
            end={<Button>Installed section action</Button>}
          />
          <StatusBar
            start={<Text>Installed status</Text>}
            end={
              <>
                <Button>Installed status retry</Button>
                <Switch label="Installed status switch" />
              </>
            }
          />
          <output aria-label="Installed chrome count">{count}</output>
          <ListRow
            title="Installed static row"
            leading={<Avatar name="Installed person" />}
            trailing={<Button>Installed row action</Button>}
          />
          <Tabs value={tab} onValueChange={setTab}>
            <TabList aria-label="Installed composition tabs">
              <Tab value="first">Installed compose first</Tab>
              <Tab value="second">Installed compose second</Tab>
            </TabList>
            <TabPanel value="first" keepMounted>
              <Stack gap={2}>
                <Input aria-label="Installed retained draft" defaultValue="Draft" />
                <Popover
                  aria-label="Installed retained popup"
                  trigger={(props) => <Button {...props}>Installed tab filter</Button>}
                >
                  <Button onClick={() => setTab("second")}>Switch installed from popup</Button>
                </Popover>
                <Button onClick={() => setModal(true)}>Open installed compatibility modal</Button>
                <Modal open={modal} onOpenChange={setModal} title="Installed retained modal">
                  <Button onClick={() => setTab("second")}>Switch installed behind modal</Button>
                </Modal>
              </Stack>
            </TabPanel>
            <TabPanel value="second">Installed chart placeholder</TabPanel>
          </Tabs>
        </div>
      </RootikProvider>
    </section>
  );
}
