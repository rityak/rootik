import { type ReactNode, useState } from "react";
import {
  Accordion,
  AccordionItem,
  AppShell,
  Avatar,
  AvatarGroup,
  Badge,
  BottomBar,
  Box,
  BusyOverlay,
  Button,
  ButtonGroup,
  Callout,
  Checkbox,
  Code,
  CodeBlock,
  CodeEditor,
  Combobox,
  ConfirmHost,
  ContextMenu,
  CopyButton,
  DataTable,
  Dock,
  DockSeparator,
  Drawer,
  Field,
  Fieldset,
  FloatingWindow,
  Grid,
  HairlineGrid,
  HairlineGridItem,
  Heading,
  HoverCard,
  IconButton,
  ImageGrid,
  Indicator,
  Input,
  InputAddon,
  InputGroup,
  Kbd,
  Legend,
  Lightbox,
  LineChart,
  Link,
  List,
  ListRow,
  MasterDetail,
  Menu,
  Menubar,
  MenubarMenu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  Modal,
  MotionLayer,
  NavGroup,
  NavItem,
  NavRail,
  Pane,
  Popover,
  PowerButton,
  Progress,
  Prose,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  SegmentedControl,
  Select,
  Sparkline,
  SplitButton,
  Spoiler,
  Stack,
  StatusBar,
  StatusDot,
  Surface,
  Switch,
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
  Thumbnail,
  Timer,
  ToastProvider,
  Toolbar,
  Tooltip,
  TopBar,
  useConfirm,
  useToast,
} from "../index";
import "./composition-compatibility.css";

const points = [{ id: "route", label: "Маршрут ЙЁ", data: [2, 5, 3, 8] }];
const options = [
  { value: "auto", label: "Автоматически" },
  { value: "direct", label: "Напрямую" },
];
const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='80'%3E%3Crect width='120' height='80' fill='%23395d73'/%3E%3C/svg%3E";
const images = [
  { id: "one", src: photo, alt: "Озеро Байкал" },
  { id: "two", src: photo, alt: "Берег" },
];

function Mark() {
  return <span aria-hidden="true">↗</span>;
}
function Sample({
  id,
  title,
  children,
}: {
  readonly id: string;
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <section className="rk-composition-sample" data-compat-case={id} id={`compat-${id}`}>
      <Heading level={3} className="rk-composition-caption">
        {id} · {title}
      </Heading>
      <div className="rk-composition-body">{children}</div>
    </section>
  );
}
function Actions({
  label = "Действия",
  size,
}: {
  readonly label?: string;
  readonly size?: "xs" | "sm" | "md";
}) {
  return (
    <Menu
      aria-label={label}
      trigger={(props) => (
        <Button {...props} size={size}>
          {label}
        </Button>
      )}
    >
      <MenuLabel>Маршрут</MenuLabel>
      <MenuItem icon={<Mark />}>
        Проверить <Badge>2</Badge>
      </MenuItem>
      <MenuSeparator />
      <MenuItem shortcut={<Kbd>⌘S</Kbd>}>Сохранить</MenuItem>
    </Menu>
  );
}
function Chart({ showLegend = true }: { readonly showLegend?: boolean }) {
  return (
    <LineChart
      label="Скорость сети"
      series={points}
      showLegend={showLegend}
      labels={["10:00", "10:01", "10:02", "10:03"]}
    />
  );
}
function Picker({ label }: { readonly label: string }) {
  return <Combobox aria-label={label} options={options} defaultValue="auto" />;
}
function Services() {
  const confirm = useConfirm(),
    { toast } = useToast();
  const [result, setResult] = useState("Ожидание");
  return (
    <Stack direction="row" wrap gap={2}>
      <Button
        onClick={async () =>
          setResult((await confirm.confirm({ title: "Применить маршрут?" })) ? "Принято" : "Отменено")
        }
      >
        Подтвердить маршрут
      </Button>
      <Button
        onClick={() =>
          toast({
            title: "Маршрут сохранён",
            duration: 0,
            action: { label: "Отменить", onClick: () => setResult("Отменено") },
          })
        }
      >
        Показать уведомление
      </Button>
      <output aria-label="Результат подтверждения">{result}</output>
    </Stack>
  );
}

/** Real compositions shared by Ladle and StrictMode verification. No fake component facsimiles. */
export function CompositionCompatibilityDemo({
  chrome = "framed",
  width,
}: {
  readonly chrome?: "framed" | "flush";
  readonly width?: string;
}) {
  const [count, setCount] = useState(0),
    [tab, setTab] = useState("settings"),
    [modal, setModal] = useState(false),
    [drawer, setDrawer] = useState(false),
    [windowOpen, setWindowOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [visible, setVisible] = useState(true),
    [collapsed, setCollapsed] = useState(false),
    [photoId, setPhotoId] = useState<string | null>(null),
    [tabModal, setTabModal] = useState(false),
    [tabTrigger, setTabTrigger] = useState(true),
    [formResult, setFormResult] = useState("[]");
  return (
    <div className="rk-composition-lab" data-testid="composition-lab" style={{ width, maxWidth: "100%" }}>
      <Sample id="C01" title="TopBar: заголовок, поиск, действия">
        <AppShell
          chrome={chrome}
          style={{ height: "auto" }}
          bottomBar={
            <BottomBar aria-label="Компактная навигация оболочки">
              <IconButton aria-label="Профили оболочки">
                <Mark />
              </IconButton>
            </BottomBar>
          }
          topBar={
            <TopBar
              dragRegion
              start={<Heading level={4}>Маршрутизация ЙЁ</Heading>}
              center={<Input aria-label="Поиск в хедере" placeholder="Поиск узла" />}
              end={
                <>
                  <Button size="md" onClick={() => setCount((n) => n + 1)}>
                    Применить
                  </Button>
                  <Actions label="Меню хедера" />
                </>
              }
            />
          }
        >
          <Text>
            Применено: <output aria-label="Применения">{count}</output>
          </Text>
        </AppShell>
      </Sample>
      <Sample id="C02" title="TopBar: варианты и размеры кнопок">
        <TopBar
          start={<Text>Действия</Text>}
          end={
            <ButtonGroup aria-label="Варианты в хедере">
              <Button size="xs" variant="ghost">
                XS
              </Button>
              <Button size="sm" variant="soft" active>
                SM
              </Button>
              <Button size="md" variant="primary">
                MD
              </Button>
            </ButtonGroup>
          }
        />
        <TopBar
          start={
            <Stack direction="row" wrap gap={2}>
              <Button variant="secondary">Обычная</Button>
              <Button variant="danger">Удалить</Button>
              <Button variant="bracket" prefix="Route:">
                Все
              </Button>
              <Button loading>Загрузка</Button>
              <Button disabled>Недоступно</Button>
              <SplitButton menuLabel="Ещё в хедере" menu={<MenuItem>Экспорт</MenuItem>}>
                Сохранить
              </SplitButton>
            </Stack>
          }
        />
      </Sample>
      <Sample id="C03" title="SectionHeader: длинный заголовок и фильтры">
        <SectionHeader
          start={
            <>
              <Heading level={3}>Профили маршрутизации и подключения ЙЁ</Heading>
              <Badge>12</Badge>
            </>
          }
          end={
            <>
              <Select aria-label="Фильтр раздела">
                <option>Все</option>
                <option>Активные</option>
              </Select>
              <Actions label="Меню раздела" />
            </>
          }
        />
      </Sample>
      <Sample id="C04" title="StatusBar: текст, часы, кнопка, переключатель">
        <StatusBar
          start={
            <>
              <StatusDot tone="success" label="Подключено" />
              <Text>Синхронизация завершена</Text>
              <Timer referenceTime={0} initialElapsed={65000} />
            </>
          }
          end={
            <>
              <Button onClick={() => setCount((n) => n + 1)}>Повторить</Button>
              <Switch label="Онлайн" defaultChecked />
            </>
          }
        />
      </Sample>
      <Sample id="C05" title="BottomBar: навигация и действия">
        <BottomBar mobileOnly={false} aria-label="Нижняя навигация">
          <NavItem icon={<Mark />} active label="Обзор" />
          <NavItem icon={<Mark />} label="Профили" />
          <Indicator count={2} label="Уведомления">
            <IconButton aria-label="Открыть уведомления">
              <Mark />
            </IconButton>
          </Indicator>
        </BottomBar>
      </Sample>
      <Sample id="C06" title="Toolbar: группы, выбор и native editing">
        <ToolbarComposition />
      </Sample>
      <Sample id="C07" title="Dock: Tooltip и Indicator">
        <Dock label="Панель приложений">
          <Tooltip content="Открыть обзор">
            <IconButton aria-label="Обзор приложения">
              <Mark />
            </IconButton>
          </Tooltip>
          <DockSeparator />
          <Indicator count={3} label="Три сообщения">
            <IconButton aria-label="Сообщения">
              <Mark />
            </IconButton>
          </Indicator>
          <IconButton aria-label="Недоступное приложение" disabled>
            <Mark />
          </IconButton>
        </Dock>
      </Sample>
      <Sample id="C08" title="NavRail: header и footer">
        <Button onClick={() => setCollapsed(!collapsed)}>Свернуть навигацию</Button>
        <NavRail
          aria-label="Совместимая навигация"
          collapsed={collapsed}
          header={
            collapsed ? (
              <IconButton aria-label="Поиск навигации">
                <Mark />
              </IconButton>
            ) : (
              <Input aria-label="Поиск навигации" />
            )
          }
          footer={
            <Stack gap={2}>
              <PowerButton
                state="off"
                labels={{ off: "Подключить" }}
                aria-label={collapsed ? "Подключить профиль" : undefined}
              >
                {collapsed ? "" : undefined}
              </PowerButton>
              {!collapsed && <Actions label="Меню профиля" />}
            </Stack>
          }
        >
          <NavGroup title="Маршруты">
            <NavItem icon={<Mark />} label="Обзор" active />
            <NavItem icon={<Mark />} label="Подключения" />
          </NavGroup>
        </NavRail>
      </Sample>
      <Sample id="C09" title="Primitives: формы, редактор, график">
        <Surface material="workspace" border>
          <Grid minColWidth="18em">
            <Box padding="sm">
              <Field label="Адрес в панели">
                {(field) => <Input {...field} defaultValue="irkutsk.example" />}
              </Field>
            </Box>
            <Pane>
              <CodeEditor aria-label="Код в панели" defaultValue={"route: auto\n# ЙЁ"} />
            </Pane>
          </Grid>
          <HairlineGrid minColWidth="12em">
            <HairlineGridItem>
              <Text>Измерение</Text>
              <Progress value={45} label="Загрузка" />
            </HairlineGridItem>
            <HairlineGridItem>
              <Surface material="shell" padding="sm">
                <Text>Вложенный shell</Text>
              </Surface>
            </HairlineGridItem>
          </HairlineGrid>
          <ScrollArea axis="x">
            <Code>route://Москва/Иркутск/ЙЁ</Code>
          </ScrollArea>
        </Surface>
      </Sample>
      <Sample id="C10" title="ListRow: controls в неинтерактивной строке">
        <List bordered>
          <ListRow
            leading={<Avatar name="Елена Ёлкина" size="sm" />}
            title="Профиль Иркутск"
            wrap
            description="Нативная строка с действиями"
            meta={<Badge>TCP</Badge>}
            trailing={
              <>
                <Switch label="Включить профиль" />
                <Button size="xs">Изменить</Button>
              </>
            }
          />
          <ListRow
            title="Выбрать профиль"
            leading={<Mark />}
            meta={<Badge>42 ms</Badge>}
            onClick={() => setCount((n) => n + 1)}
          />
        </List>
      </Sample>
      <Sample id="C11" title="Table и DataTable: действия в ячейках">
        <Table aria-label="Таблица композиций" bordered>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Узел</TableHeaderCell>
              <TableHeaderCell>Состояние</TableHeaderCell>
              <TableHeaderCell>Действия</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>
                <Checkbox label="Выбрать Иркутск" />
                <Badge>IRK</Badge>
              </TableCell>
              <TableCell>
                <Sparkline data={[1, 4, 2]} label="Задержка" />
              </TableCell>
              <TableCell>
                <ButtonGroup>
                  <Button size="xs">Открыть узел</Button>
                  <Actions label="Меню ячейки" size="xs" />
                </ButtonGroup>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <DataTable
          aria-label="Данные композиций"
          rows={[{ id: "irk", name: "Иркутск" }]}
          rowKey={(row) => row.id}
          columns={[
            { id: "name", header: "Узел", cell: (row) => <Text>{row.name}</Text> },
            {
              id: "mode",
              header: "Режим",
              cell: () => (
                <Select aria-label="Режим узла">
                  <option>Auto</option>
                  <option>Direct</option>
                </Select>
              ),
            },
            { id: "action", header: "Действие", cell: () => <Button size="xs">Проверить узел</Button> },
          ]}
        />
      </Sample>
      <Sample id="C12" title="Tabs: retained форма и локальный popup">
        <Tabs value={tab} onValueChange={setTab}>
          <TabList aria-label="Разделы композиций">
            <Tab value="settings" icon={<Mark />} badge={<Badge>2</Badge>}>
              Настройки
            </Tab>
            <Tab value="chart">График</Tab>
          </TabList>
          <TabPanel value="settings" keepMounted>
            <Stack gap={2}>
              <Input aria-label="Черновик вкладки" defaultValue="Сохранённый черновик" />
              {tabTrigger && <Button onClick={() => setTabModal(true)}>Диалог вкладки</Button>}
              <Button
                onClick={() => {
                  setTabModal(true);
                  setTab("chart");
                }}
              >
                Открыть диалог и переключить вкладку
              </Button>
              <Modal open={tabModal} onOpenChange={setTabModal} title="Диалог retained вкладки">
                <Button onClick={() => setTab("chart")}>Переключить вкладку за диалогом</Button>
                <Button
                  onClick={() => {
                    setTabTrigger(false);
                    setTab("chart");
                  }}
                >
                  Удалить триггер и переключить вкладку
                </Button>
              </Modal>
              <Popover
                aria-label="Панель вкладки"
                autoFocus={false}
                trigger={(props) => <Button {...props}>Фильтр вкладки</Button>}
              >
                <Button onClick={() => setTab("chart")}>Переключить из popup</Button>
                <Picker label="Выбор во вкладке" />
              </Popover>
            </Stack>
          </TabPanel>
          <TabPanel value="chart">
            <Chart />
          </TabPanel>
        </Tabs>
      </Sample>
      <Sample id="C13" title="Accordion body: поля и кнопки">
        <Accordion defaultValue={["settings"]}>
          <AccordionItem
            value="settings"
            title={
              <>
                Параметры профиля <Mark />
              </>
            }
          >
            <Stack gap={2}>
              <Field label="Имя профиля">{(field) => <Input {...field} defaultValue="ЙЁ" />}</Field>
              <Button>Обновить профиль</Button>
            </Stack>
          </AccordionItem>
        </Accordion>
      </Sample>
      <Sample id="C14" title="Modal: header, форма, footer, nested menu">
        <Button onClick={() => setModal(true)}>Открыть композицию Modal</Button>
        <Modal
          open={modal}
          onOpenChange={setModal}
          title={
            <>
              Профиль подключения <Badge>IRK</Badge>
            </>
          }
          footer={
            <Stack direction="row" wrap>
              <Button onClick={() => setModal(false)}>Отмена</Button>
              <Button variant="primary" type="submit" form="composition-modal-form">
                Сохранить профиль
              </Button>
            </Stack>
          }
        >
          <form
            id="composition-modal-form"
            onSubmit={(event) => {
              event.preventDefault();
              setModal(false);
            }}
          >
            <Stack gap={3}>
              <Field label="Имя в модалке">
                {(field) => <Input {...field} name="profile" defaultValue="Иркутск" required />}
              </Field>
              <Picker label="Маршрут в модалке" />
              <Actions label="Меню модалки" />
              <Tooltip content="Действие не закрывает окно">
                <Button>Проверить внутри окна</Button>
              </Tooltip>
            </Stack>
          </form>
        </Modal>
      </Sample>
      <Sample id="C15" title="Drawer: навигация и настройки">
        <Button onClick={() => setDrawer(true)}>Открыть композицию Drawer</Button>
        <Drawer
          open={drawer}
          onOpenChange={setDrawer}
          title="Настройки приложения"
          footer={<Button onClick={() => setDrawer(false)}>Готово с настройками</Button>}
        >
          <Stack gap={3}>
            <NavItem label="Общие" icon={<Mark />} active />
            <Fieldset legend="Подключение">
              <Switch label="Автозапуск" />
              <Picker label="Регион в Drawer" />
            </Fieldset>
          </Stack>
        </Drawer>
      </Sample>
      <Sample id="C16" title="Popover и HoverCard: interactive формы">
        <Stack direction="row" wrap>
          <Popover
            aria-label="Форма в Popover"
            trigger={(props) => <Button {...props}>Открыть форму Popover</Button>}
          >
            <Stack gap={2}>
              <Picker label="Регион Popover" />
              <Button>Применить фильтр</Button>
            </Stack>
          </Popover>
          <HoverCard
            aria-label="Карточка профиля"
            trigger={(props) => <Button {...props}>Открыть карточку профиля</Button>}
          >
            <Stack gap={2}>
              <Avatar name="Елена Ёлкина" />
              <Input aria-label="Заметка в карточке" />
              <Button>Сохранить заметку</Button>
            </Stack>
          </HoverCard>
        </Stack>
      </Sample>
      <Sample id="C17" title="FloatingWindow: содержимое и локальное меню">
        <Button onClick={() => setWindowOpen(true)}>Открыть композицию Window</Button>
        <FloatingWindow
          title={
            <>
              <Mark /> Инспектор <Badge>1</Badge>
            </>
          }
          open={windowOpen}
          onOpenChange={setWindowOpen}
          autoFocus
          closeLabel="Закрыть инспектор композиций"
        >
          <Stack gap={2}>
            <Input aria-label="Черновик инспектора" />
            <Actions label="Меню инспектора" />
            <Chart />
          </Stack>
        </FloatingWindow>
      </Sample>
      <Sample id="C18" title="Menu, Menubar, ContextMenu: inline декор">
        <Stack gap={2}>
          <Actions label="Декорированное меню" />
          <Menubar label="Меню приложения">
            <MenubarMenu value="file" label="Файл">
              <MenuItem icon={<Mark />}>
                Профиль <StatusDot label="Сохранено" />
              </MenuItem>
            </MenubarMenu>
          </Menubar>
          <ContextMenu
            aria-label="Контекст профиля"
            trigger={(props) => (
              <div {...props} className="rk-composition-context">
                Контекстное меню: правый клик / Shift+F10
              </div>
            )}
          >
            <MenuItem>
              История <Badge>3</Badge>
            </MenuItem>
          </ContextMenu>
        </Stack>
      </Sample>
      <Sample id="C19" title="Fieldset и InputGroup: форма и inline действие">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setFormResult(JSON.stringify([...new FormData(event.currentTarget).entries()]));
          }}
        >
          <Fieldset legend="Сетевые параметры">
            <Field label="URL">
              {(field) => (
                <InputGroup>
                  <InputAddon>https://</InputAddon>
                  <Input {...field} name="url" defaultValue="irk.example" />
                  <IconButton aria-label="Проверить URL" variant="secondary">
                    <Mark />
                  </IconButton>
                </InputGroup>
              )}
            </Field>
            <Field label="Токен" description="Внешняя подпись и вспомогательное действие">
              {(field) => <Input {...field} name="token" clearable defaultValue="ЙЁ-token" />}
            </Field>
          </Fieldset>
          <Button type="submit">Сохранить сетевые параметры</Button>
        </form>
        <output aria-label="Результат сетевой формы" style={{ overflowWrap: "anywhere" }}>
          {formResult}
        </output>
      </Sample>
      <Sample id="C20" title="Content: CodeBlock actions и Callout body">
        <CodeBlock
          code={"route: auto\n# Кириллица ЙЁ"}
          language="yaml"
          title="profile.yaml"
          showLineNumbers
          actions={<CopyButton value="route: auto">Копировать код</CopyButton>}
        />
        <Callout title="Профиль готов" icon={<Mark />}>
          <Stack gap={2}>
            <Text>Изменения можно проверить до применения.</Text>
            <Button>Проверить профиль</Button>
          </Stack>
        </Callout>
        <Prose>
          <p>
            Обычный текст с <Code>route</Code>, <Kbd>⌘K</Kbd>,{" "}
            <Link href="#compat-C01">ссылкой на хедер</Link>.
          </p>
        </Prose>
      </Sample>
      <Sample id="C21" title="Retained wrappers: draft, busy и popup">
        <Stack gap={2}>
          <Stack direction="row" wrap>
            <Button onClick={() => setBusy(!busy)}>Переключить busy</Button>
            <Button onClick={() => setVisible(!visible)}>Переключить видимость</Button>
          </Stack>
          <BusyOverlay busy={busy} label="Применение настроек">
            <Input aria-label="Черновик под busy" defaultValue="Сохранить" />
          </BusyOverlay>
          <MotionLayer visible={visible}>
            <Input aria-label="Черновик MotionLayer" defaultValue="Сохранить" />
          </MotionLayer>
          <Spoiler maxHeight="4em">
            <Stack gap={2}>
              <Text>Подробные настройки соединения и маршрутизации.</Text>
              <Input aria-label="Черновик Spoiler" />
              <Actions label="Меню Spoiler" />
            </Stack>
          </Spoiler>
        </Stack>
      </Sample>
      <Sample id="C22" title="MasterDetail: chart, Legend и actions">
        <MasterDetail
          compactAt={420}
          master={<ListRow title="Трафик" onClick={() => setCount((n) => n + 1)} />}
          detail={
            <Surface>
              <SectionHeader
                start={<Heading level={4}>Трафик</Heading>}
                end={<Button size="xs">Обновить график</Button>}
              />
              <Legend label="Потоки" items={[{ id: "route", label: "Маршрут", tone: "accent" }]} />
              <Chart showLegend={false} />
            </Surface>
          }
          defaultDetailOpen
        />
      </Sample>
      <Sample id="C23" title="Media: inline presence и gallery">
        <Stack gap={2}>
          <AvatarGroup
            people={[
              { id: "elena", name: "Елена Ёлкина" },
              { id: "ivan", name: "Иван Йотов" },
            ]}
          />
          <Thumbnail src={photo} alt="Вид Байкала" caption="Подпись и отдельное действие" />
          <Button>Открыть альбом</Button>
          <ImageGrid items={images} interactive onItemActivate={setPhotoId} />
          <Lightbox
            items={images}
            value={photoId}
            onValueChange={setPhotoId}
            open={photoId !== null}
            onOpenChange={(open) => {
              if (!open) setPhotoId(null);
            }}
          />
        </Stack>
      </Sample>
      <Sample id="C24" title="Nested Provider: своя тема и сервисы">
        <RootikProvider mode="light" clarity="minimal" data-testid="composition-inner-provider">
          <Surface padding="sm">
            <SectionHeader
              start={<Heading level={4}>Локальная область</Heading>}
              end={<Actions label="Локальное меню" />}
            />
            <ConfirmHost>
              <ToastProvider>
                <Services />
              </ToastProvider>
            </ConfirmHost>
          </Surface>
        </RootikProvider>
      </Sample>
    </div>
  );
}

function ToolbarComposition() {
  return (
    <Toolbar label="Композиционная панель инструментов">
      <ButtonGroup>
        <Button>Назад</Button>
        <Button>Вперёд</Button>
      </ButtonGroup>
      <SplitButton menu={<MenuItem>Дополнительная команда</MenuItem>} menuLabel="Ещё инструменты">
        Применить
      </SplitButton>
      <SegmentedControl aria-label="Режим панели" options={options} defaultValue="auto" />
      <Input aria-label="Поиск на Toolbar" defaultValue="ЙЁ" />
      <Select aria-label="Порядок">
        <option>По имени</option>
        <option>По дате</option>
      </Select>
    </Toolbar>
  );
}
