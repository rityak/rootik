import { useState } from "react";
import {
  AreaChart,
  Button,
  CheckboxGroup,
  Combobox,
  Field,
  Fieldset,
  Input,
  Modal,
  MultiSelect,
  NumberInput,
  RadioGroup,
  RootikProvider,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
} from "rootik";
import { ConsumerApplicationServices } from "./application-services";
import { ConsumerArtworkMotion } from "./artwork-motion";
import { ConsumerChartFamilies } from "./chart-families";
import { ConsumerCollections } from "./collections";
import { ConsumerColorControls } from "./color-controls";
import { ConsumerCompatibility } from "./compatibility";
import { ConsumerCompositionCharts } from "./composition-charts";
import { ConsumerCompositionRecipes } from "./composition-recipes";
import { ConsumerContentSignals } from "./content-signals";
import { ConsumerDesktopActions } from "./desktop-actions";
import { ConsumerDesktopEnvironment } from "./desktop-environment";
import { ConsumerDistributionCharts } from "./distribution-charts";
import { ConsumerEditors } from "./editors";
import { ConsumerMedia } from "./media";
import { ConsumerStage8 } from "./stage8";

import { ConsumerWorkbench } from "./workbench";

/** This fixture deliberately imports the installed tarball, never workspace source. */
export function ConsumerApp() {
  const [count, setCount] = useState(0);
  const [modalOpen, setModalOpen] = useState(true);
  const [submitted, setSubmitted] = useState("[]");
  return (
    <RootikProvider clarity="minimal" mode="light">
      <ConsumerCompatibility />
      <ConsumerMedia />
      <ConsumerEditors />
      <ConsumerDesktopEnvironment />
      <ConsumerArtworkMotion />
      <Text as="p">Проверка установленного Rootik</Text>
      <Button onClick={() => setCount((value) => value + 1)}>Count: {count}</Button>
      <Field label="Адрес сервера" htmlFor="server-address">
        <Input id="server-address" defaultValue="localhost" />
      </Field>
      <Tabs defaultValue="traffic">
        <TabList aria-label="Разделы">
          <Tab value="traffic">Трафик</Tab>
          <Tab value="settings">Настройки</Tab>
        </TabList>
        <TabPanel value="traffic">
          <AreaChart label="Скорость сети" series={[{ id: "proxy", label: "Proxy", data: [2, 5, 3] }]} />
        </TabPanel>
        <TabPanel value="settings">Настройки клиента</TabPanel>
      </Tabs>
      <RootikProvider mode="dark" clarity="rich">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(JSON.stringify([...new FormData(event.currentTarget).entries()]));
          }}
        >
          <Fieldset legend="Форма установленного пакета">
            <RadioGroup
              name="route"
              label="Режим пакета"
              options={[
                { value: "auto", label: "Auto" },
                { value: "direct", label: "Direct" },
              ]}
              defaultValue="auto"
            />
            <CheckboxGroup
              name="protocol"
              label="Протоколы пакета"
              options={[
                { value: "tcp", label: "TCP" },
                { value: "udp", label: "UDP" },
              ]}
              defaultValue={["tcp"]}
            />
            <Field label="Порт пакета" required>
              {(field) => <NumberInput {...field} name="port" defaultValue={8080} min={1} max={65535} />}
            </Field>
            <Field label="Профиль пакета" htmlFor="consumer-profile" description="Выберите регион" required>
              {(field) => (
                <Combobox
                  {...field}
                  name="profile"
                  defaultOpen
                  defaultValue="east"
                  options={[
                    { value: "east", label: "East" },
                    { value: "west", label: "West" },
                  ]}
                />
              )}
            </Field>
            <Field label="Группы пакета" required>
              {(field) => (
                <MultiSelect
                  {...field}
                  name="group"
                  defaultValue={["one"]}
                  options={[
                    { value: "one", label: "One" },
                    { value: "two", label: "Two" },
                  ]}
                />
              )}
            </Field>
          </Fieldset>
          <Button type="submit">Отправить пакетную форму</Button>
        </form>
        <output aria-label="Результат пакетной формы">{submitted}</output>
      </RootikProvider>
      <ConsumerWorkbench />
      <ConsumerStage8 />
      <ConsumerDesktopActions />
      <ConsumerCollections />
      <ConsumerColorControls />
      <ConsumerContentSignals />
      <ConsumerApplicationServices />
      <ConsumerChartFamilies />
      <ConsumerCompositionCharts />
      <ConsumerCompositionRecipes />
      <ConsumerDistributionCharts />
      <Modal open={modalOpen} onOpenChange={setModalOpen} title="Начальная модалка">
        Содержимое портала
      </Modal>
    </RootikProvider>
  );
}
