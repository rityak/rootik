import { ApplicationServicesDemo } from "../../../src/stories/application-services-demo";
import { ArtworkMotionDemo } from "../../../src/stories/artwork-motion-demo";
import { ChartFamiliesDemo } from "../../../src/stories/chart-families-demo";
import { CollectionsDemo } from "../../../src/stories/collections-demo";
import { ColorControlsDemo } from "../../../src/stories/color-controls-demo";
import { CompositionChartsDemo } from "../../../src/stories/composition-charts-demo";
import { CompositionCompatibilityDemo } from "../../../src/stories/composition-compatibility-demo";
import { ContentSignalsDemo } from "../../../src/stories/content-signals-demo";
import { DataWorkspaceDemo } from "../../../src/stories/data-workspace-demo";
import { DesktopActionsDemo } from "../../../src/stories/desktop-actions-demo";
import { DesktopEnvironmentDemo } from "../../../src/stories/desktop-environment-demo";
import { DistributionChartsDemo } from "../../../src/stories/distribution-charts-demo";
import { EditorsDemo } from "../../../src/stories/editors-demo";
import { ExtendedFormsDemo } from "../../../src/stories/extended-forms-demo";
import { MediaDemo } from "../../../src/stories/media-demo";
import { ChartContracts } from "./chart-families-fixture";
import { CollectionsContracts } from "./collections-fixture";
import { CompositionChartsFixture } from "./composition-charts-fixture";
import { DistributionChartsFixture } from "./distribution-charts-fixture";
import { Stage8Contracts } from "./stage8-fixture";
import "../../../src/styles/styles.css";
import "../../../src/fonts/fonts.css";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Accordion,
  AccordionItem,
  AppShell,
  AreaChart,
  Backdrop,
  Button,
  CommandPalette,
  Field,
  Input,
  Menu,
  MenuItem,
  Modal,
  Popover,
  RootikProvider,
  ScrollArea,
  Slider,
  Sparkline,
  Stack,
  Tab,
  TabList,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TabPanel,
  Tabs,
  Text,
  ToastProvider,
  Tooltip,
  TopBar,
  useToast,
} from "../../../src";
import { ApplicationWorkbenchDemo } from "../../../src/stories/application-workbench-demo";
import { DataRegression } from "../../../src/stories/data-regression.stories";
import { FormOwnership, FormsFixture, PickerContracts } from "./forms-fixture";
import { WorkbenchContracts } from "./workbench-fixture";

const params = new URLSearchParams(location.search);
const connections = Array.from({ length: 40 }, (_, index) => ({
  id: `process-${index}`,
  name: `Процесс ${index}`,
  port: 8000 + index,
}));

function Notifications() {
  const { toast } = useToast();
  const [actions, setActions] = useState(0);
  return (
    <>
      <Button
        onClick={() =>
          toast({
            title: "Сохранено",
            duration: 1000,
            action: { label: "Отменить", onClick: () => setActions((n) => n + 1) },
          })
        }
      >
        Уведомить
      </Button>
      <output aria-label="Действия уведомления">{actions}</output>
    </>
  );
}

function Overlays() {
  const [open, setOpen] = useState(params.has("initial"));
  const [nestedOpen, setNestedOpen] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [palette, setPalette] = useState(params.has("palette"));
  const [selected, setSelected] = useState(0);
  return (
    <ToastProvider>
      <Stack gap={3}>
        <Button onClick={() => setOpen(true)}>Открыть модалку</Button>
        <Button onClick={() => setMounted(!mounted)}>Перемонтировать</Button>
        <Input aria-label="Поле страницы" />
        <output aria-label="Выбрано">{selected}</output>
        {mounted && (
          <>
            <Tooltip content="Отложенное описание" delay={500}>
              <Button>Подсказка с задержкой</Button>
            </Tooltip>
            <CommandPalette
              open={palette}
              onOpenChange={setPalette}
              hotkey={params.has("hotkey") ? "mod+k" : false}
              items={[
                { id: "disabled", label: "Недоступная команда", disabled: true },
                { id: "apply", label: "Применить", onSelect: () => setSelected((n) => n + 1) },
                { id: "other", label: "Другая команда", onSelect: () => setSelected((n) => n + 1) },
              ]}
            />
            <Modal
              open={open}
              onOpenChange={setOpen}
              title="Настройки"
              description="Проверка вложенных оверлеев"
            >
              <Stack gap={3}>
                <Input aria-label="Поле модалки" />
                <Menu trigger={(props) => <Button {...props}>Меню модалки</Button>}>
                  <MenuItem onSelect={() => setSelected((n) => n + 1)}>Выбрать маршрут</MenuItem>
                  <MenuItem disabled>Недоступно</MenuItem>
                  {params.has("longMenu")
                    ? connections.map((connection) => (
                        <MenuItem key={connection.id}>{connection.name}: длинный маршрут</MenuItem>
                      ))
                    : null}
                  <MenuItem>Последний пункт</MenuItem>
                </Menu>
                <Popover trigger={(props) => <Button {...props}>Поповер модалки</Button>} aria-label="Детали">
                  <Button onClick={() => setSelected((n) => n + 1)}>Применить детали</Button>
                </Popover>
                <Button onClick={() => setNestedOpen(true)}>Вложенная модалка</Button>
                <Tooltip content="Полезное описание" delay={0}>
                  <Button aria-describedby="existing-hint">Подсказка модалки</Button>
                </Tooltip>
                <span id="existing-hint">Исходное описание</span>
              </Stack>
              <Modal open={nestedOpen} onOpenChange={setNestedOpen} title="Подтверждение">
                <Input aria-label="Поле подтверждения" />
              </Modal>
            </Modal>
          </>
        )}
        <Notifications />
      </Stack>
    </ToastProvider>
  );
}

function PopupContracts() {
  const [open, setOpen] = useState(false);
  const [allowClose, setAllowClose] = useState(false);
  const [requested, setRequested] = useState("");
  const [uncontrolled, setUncontrolled] = useState("");
  return (
    <Stack gap={3}>
      <Popover
        aria-label="Управляемый popup"
        open={open}
        onOpenChange={(next) => {
          setRequested(String(next));
          if (next || allowClose) setOpen(next);
        }}
        trigger={(props) => <Button {...props}>Управляемый trigger</Button>}
      >
        <Button onClick={() => setAllowClose(true)}>Разрешить закрытие</Button>
      </Popover>
      <output aria-label="Запрошено">{requested}</output>
      <Popover
        aria-label="Неуправляемый popup"
        defaultOpen={params.has("defaultOpen")}
        onOpenChange={(next) => setUncontrolled(String(next))}
        trigger={(props) => <Button {...props}>Неуправляемый trigger</Button>}
      >
        {({ close }) => <Button onClick={close}>Закрыть из содержимого</Button>}
      </Popover>
      <output aria-label="Неуправляемое изменение">{uncontrolled}</output>
    </Stack>
  );
}

function ProviderCommands({ mode }: { readonly mode: "dark" | "light" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Input aria-label={`Фокус ${mode}`} />
      <CommandPalette
        aria-label={`Команды ${mode}`}
        open={open}
        onOpenChange={setOpen}
        hotkey="mod+k"
        items={[{ id: mode, label: `Команда ${mode}` }]}
      />
    </>
  );
}

function Providers() {
  return (
    <Stack direction="row" wrap gap={3}>
      {(["dark", "light"] as const).map((mode) => (
        <RootikProvider
          key={mode}
          mode={mode}
          clarity={mode === "light" ? "minimal" : "rich"}
          data-testid={mode}
        >
          {params.has("hotkey") ? <ProviderCommands mode={mode} /> : null}
          <Popover
            trigger={(props) => <Button {...props}>Открыть {mode}</Button>}
            aria-label={`Панель ${mode}`}
          >
            <Text>Локальная тема {mode}</Text>
          </Popover>
        </RootikProvider>
      ))}
    </Stack>
  );
}

const telemetryCases = [
  { name: "Пусто", data: [] },
  { name: "Одна точка", data: [5] },
  { name: "Константа", data: [5, 5, 5] },
  { name: "Пропуски", data: [Number.NaN, 2, 4, Number.POSITIVE_INFINITY, 6, 8] },
  { name: "Короткий ряд", data: [3, 7] },
] as const;

function ChangingTelemetry() {
  const [index, setIndex] = useState(0);
  const entry = telemetryCases[index] ?? telemetryCases[0];
  return (
    <Stack gap={3}>
      <Stack direction="row" wrap>
        {telemetryCases.map((item, index) => (
          <Button key={item.name} onClick={() => setIndex(index)}>
            {item.name}
          </Button>
        ))}
      </Stack>
      <AreaChart label="Меняющиеся данные" series={[{ id: "live", label: "Поток", data: entry.data }]} />
      <Sparkline label="Меняющийся sparkline" data={entry.data} />
    </Stack>
  );
}

function NestedProviders() {
  return (
    <RootikProvider mode="light" clarity="minimal" data-testid="outer-provider">
      <AreaChart
        data-testid="outer-chart"
        label="Внешний график"
        series={[{ id: "outer", label: "Внешний", data: [1, 3, 2] }]}
      />
      <Slider aria-label="Внешний слайдер" defaultValue={30} />
      <RootikProvider mode="dark" clarity="rich" data-testid="inner-provider">
        <AreaChart
          data-testid="inner-chart"
          label="Внутренний график"
          series={[{ id: "inner", label: "Внутренний", data: [1, 3, 2] }]}
        />
        <Modal open onOpenChange={() => undefined} title="Внутренняя модалка">
          <Text>Независимый dark/rich</Text>
        </Modal>
      </RootikProvider>
    </RootikProvider>
  );
}

function Data() {
  return (
    <Stack gap={3}>
      <Tabs aria-label="Разделы">
        <TabList aria-label="Разделы">
          <Tab value="один" id="custom-tab">
            Первый
          </Tab>
          <Tab value="друг">Второй</Tab>
          <Tab value="третий" disabled>
            Отключён
          </Tab>
          <Tab value="last">Последний</Tab>
        </TabList>
        <TabPanel value="один" id="custom-panel">
          Первая панель
        </TabPanel>
        <TabPanel value="друг">Вторая панель</TabPanel>
        <TabPanel value="last">Последняя панель</TabPanel>
      </Tabs>
      <Accordion type="single">
        <AccordionItem value="one" title="Первый раздел">
          Первое содержимое
        </AccordionItem>
        <AccordionItem value="two" title="Второй раздел">
          Второе содержимое
        </AccordionItem>
      </Accordion>
      <ScrollArea style={{ maxHeight: 400 }}>
        <Table stickyHeader maxHeight={220} aria-label="Соединения">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Процесс</TableHeaderCell>
              <TableHeaderCell>Порт</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {connections.map((connection) => (
              <TableRow key={connection.id}>
                <TableCell>{connection.name}</TableCell>
                <TableCell>{connection.port}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
      <AreaChart
        label="Разные длины"
        series={[
          { id: "long", label: "Длинный", data: [1, 2, 3, 4] },
          { id: "short", label: "Короткий", data: [7, 8] },
        ]}
        labels={["t0", "t1", "t2", "t3"]}
      />
      <AreaChart label="Пустые данные" series={[]} />
      <AreaChart
        label="Особые значения"
        series={[{ id: "bad", label: "Поток", data: [Number.NaN, 5, Number.POSITIVE_INFINITY, 5] }]}
      />
      <Sparkline data={[]} label="Пустой" />
      <Sparkline data={[2]} label="Одна точка" />
      <Sparkline data={[3, 3, 3]} label="Константа" />
    </Stack>
  );
}

function Matrix() {
  const [open, setOpen] = useState(false);
  return (
    <AppShell
      chrome={params.get("chrome") === "flush" ? "flush" : "framed"}
      backdrop={<Backdrop mode={params.has("animated") ? "animated" : "static"} />}
      topBar={<TopBar start={<Text>Крупный интерфейс</Text>} />}
    >
      <Stack gap={3} style={{ padding: "1em", minWidth: 0 }}>
        <Field label="Адрес сервера" htmlFor="address">
          <Input id="address" placeholder="Сервер" />
        </Field>
        <Popover
          trigger={(props) => <Button {...props}>Длинная подпись маршрутизации</Button>}
          aria-label="Длинный поповер"
        >
          <Text>Очень длинная строка адреса сервера и маршрута для проверки переноса содержимого</Text>
        </Popover>
        <AreaChart
          label="Масштабирование"
          formatValue={(v) => `${v.toFixed(2)} MiB/s`}
          labels={[
            "Начало длительного наблюдения",
            "Следующая отметка времени",
            "Предпоследняя отметка времени",
            "Конец длительного наблюдения",
          ]}
          series={[
            { id: "one", label: "Длинная подпись потока", data: [1, 4, 2, 8] },
            { id: "two", label: "Ещё поток", data: [2, 3, 4, 6] },
          ]}
        />
        <Button>Сохранить</Button>
        <Button onClick={() => setOpen(true)}>Длинная модалка</Button>
        <Modal
          open={open}
          onOpenChange={setOpen}
          title="Прокрутка настроек"
          footer={<Button onClick={() => setOpen(false)}>Готово</Button>}
        >
          <Stack gap={3}>
            {connections.map((connection) => (
              <Text key={connection.id}>{connection.name}: длинная строка параметров соединения</Text>
            ))}
            <Button>Последнее действие</Button>
          </Stack>
        </Modal>
      </Stack>
    </AppShell>
  );
}

const scenario = params.get("scenario");
createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <RootikProvider
      mode={params.get("mode") === "light" ? "light" : "dark"}
      clarity={params.get("clarity") === "minimal" ? "minimal" : "rich"}
      density={
        params.get("density") === "compact"
          ? "compact"
          : params.get("density") === "comfortable"
            ? "comfortable"
            : "default"
      }
      dir={params.get("direction") === "rtl" ? "rtl" : undefined}
      fontSize={Number(params.get("font")) || 13}
      style={{ minHeight: "100vh", padding: scenario === "matrix" ? 0 : "1em", boxSizing: "border-box" }}
    >
      {scenario === "compatibility" ? (
        <CompositionCompatibilityDemo
          chrome={params.get("chrome") === "flush" ? "flush" : "framed"}
          width={params.get("container") ?? undefined}
        />
      ) : scenario === "artwork-motion" ? (
        <ArtworkMotionDemo />
      ) : scenario === "desktop-environment" ? (
        <DesktopEnvironmentDemo />
      ) : scenario === "editors" ? (
        <EditorsDemo />
      ) : scenario === "media" ? (
        <MediaDemo />
      ) : scenario === "distribution-contracts" ? (
        <DistributionChartsFixture />
      ) : scenario === "distribution-charts" ? (
        <DistributionChartsDemo />
      ) : scenario === "composition-contracts" ? (
        <CompositionChartsFixture />
      ) : scenario === "composition-charts" ? (
        <CompositionChartsDemo />
      ) : scenario === "chart-contracts" ? (
        <ChartContracts />
      ) : scenario === "chart-families" ? (
        <ChartFamiliesDemo />
      ) : scenario === "application-services" ? (
        <ApplicationServicesDemo />
      ) : scenario === "content-signals" ? (
        <ContentSignalsDemo />
      ) : scenario === "color-controls" ? (
        <ColorControlsDemo />
      ) : scenario === "collection-contracts" ? (
        <CollectionsContracts />
      ) : scenario === "collections" ? (
        <CollectionsDemo />
      ) : scenario === "desktop-actions" ? (
        <DesktopActionsDemo />
      ) : scenario === "stage8-contracts" ? (
        <Stage8Contracts />
      ) : scenario === "workspace" ? (
        <DataWorkspaceDemo />
      ) : scenario === "extended-forms" ? (
        <ExtendedFormsDemo />
      ) : scenario === "chart-regression" ? (
        <DataRegression />
      ) : scenario === "workbench" ? (
        <ApplicationWorkbenchDemo initialOpen={params.has("initial")} />
      ) : scenario === "workbench-contracts" ? (
        <WorkbenchContracts params={params} />
      ) : scenario === "form-ownership" ? (
        <FormOwnership />
      ) : scenario === "picker-contracts" ? (
        <PickerContracts />
      ) : scenario === "forms" ? (
        <FormsFixture params={params} />
      ) : scenario === "nested" ? (
        <NestedProviders />
      ) : scenario === "contracts" ? (
        <PopupContracts />
      ) : scenario === "telemetry" ? (
        <ChangingTelemetry />
      ) : scenario === "data" ? (
        <Data />
      ) : scenario === "providers" ? (
        <Providers />
      ) : scenario === "matrix" ? (
        <Matrix />
      ) : (
        <Overlays />
      )}
    </RootikProvider>
  </StrictMode>,
);
