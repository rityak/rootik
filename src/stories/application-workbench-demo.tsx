import { useState } from "react";
import {
  Breadcrumbs,
  BusyOverlay,
  Button,
  ButtonGroup,
  Combobox,
  CopyButton,
  DataState,
  type DataStatus,
  Drawer,
  Field,
  Heading,
  Highlight,
  Input,
  InputAddon,
  InputGroup,
  MenuItem,
  Meter,
  Pagination,
  PasswordInput,
  Progress,
  ProgressRing,
  Skeleton,
  Spinner,
  SplitButton,
  Stack,
  Stepper,
  Text,
  Timeline,
  Truncate,
} from "../index";

export function ApplicationWorkbenchDemo({ initialOpen = false }: { readonly initialOpen?: boolean }) {
  const [status, setStatus] = useState<DataStatus>("loading");
  const [busy, setBusy] = useState(false);
  const [drawer, setDrawer] = useState(initialOpen);
  const [page, setPage] = useState(1);
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState("Изменений нет");
  return (
    <Stack gap={4} style={{ minWidth: 0 }}>
      <Breadcrumbs
        label="Разделы проекта"
        items={[
          { id: "home", label: "Rootik", href: "#rootik" },
          { id: "jobs", label: "Задания" },
        ]}
      />
      <Heading level={2}>Рабочая область</Heading>
      <Stack direction="row" wrap gap={2}>
        <ButtonGroup aria-label="Состояние задания">
          <Button onClick={() => setStatus("loading")}>Загрузка</Button>
          <Button onClick={() => setStatus("error")}>Сбой запроса</Button>
          <Button onClick={() => setStatus("empty")}>Пустой ответ</Button>
          <Button onClick={() => setStatus("ready")}>Получить данные</Button>
        </ButtonGroup>
        <Button onClick={() => setBusy(!busy)} active={busy}>
          {busy ? "Завершить обновление" : "Обновить область"}
        </Button>
        <Button onClick={() => setDrawer(true)}>Настроить задание</Button>
      </Stack>
      <Stack direction="row" gap={4} wrap style={{ alignItems: "center" }}>
        <ProgressRing label="Прогресс задания" value={64}>
          64%
        </ProgressRing>
        <Stack gap={2} style={{ flex: 1, minWidth: "10em" }}>
          <Text>Обработка 64 из 100</Text>
          <Progress label="Обработано" value={64} />
          <Meter label="Квота хранилища" value={38} tone="success" />
        </Stack>
        <Spinner label="Подключение к узлу" />
      </Stack>
      <BusyOverlay busy={busy} label="Обновление данных">
        <DataState
          status={status}
          error="Узел не ответил вовремя."
          errorTitle="Не удалось загрузить задания"
          loadingLabel="Загрузка заданий"
          emptyTitle="Заданий пока нет"
          retryLabel="Повторить запрос"
          onRetry={() => setStatus("ready")}
          loadingContent={<Skeleton lines={4} />}
        >
          {() => (
            <Stack gap={4}>
              <Stack direction="row" wrap gap={2}>
                <SplitButton
                  variant="primary"
                  onClick={() => setSaved("Задание запущено")}
                  menuLabel="Другие действия задания"
                  groupLabel="Действия задания"
                  menu={
                    <>
                      <MenuItem onSelect={() => setSaved("Задание дублировано")}>Дублировать</MenuItem>
                      <MenuItem disabled>Архивировать</MenuItem>
                    </>
                  }
                >
                  Запустить
                </SplitButton>
                <CopyButton
                  value={`rootik://jobs/page/${page}`}
                  copiedLabel="Скопировано"
                  errorLabel="Не удалось скопировать"
                >
                  Копировать адрес
                </CopyButton>
              </Stack>
              <Input aria-label="Поиск задания" placeholder="Поиск по заданиям" />
              <Text>
                <Highlight text="Синхронизация маршрутов и конфигурации" query="маршрутов" />
              </Text>
              <Truncate text="/var/lib/rootik/workspaces/production/routing/generated/extraordinarily-long-configuration-filename.json" />
              <Timeline
                aria-label="История задания"
                items={[
                  {
                    id: "queued",
                    title: "Поставлено в очередь",
                    time: "10:21",
                    dateTime: "2026-12-09T10:21:00+08:00",
                    description: "Выбран узел East",
                    tone: "success",
                    statusLabel: "Завершено",
                  },
                  {
                    id: "sync",
                    title: "Синхронизация",
                    time: "10:22",
                    dateTime: "2026-12-09T10:22:00+08:00",
                    current: true,
                    description: "Передача таблицы маршрутов",
                    statusLabel: "Выполняется",
                  },
                ]}
              />
              <Pagination
                label="Страницы заданий"
                page={page}
                pageCount={1000}
                onPageChange={setPage}
                getPageHref={(next) => `#jobs-page-${next}`}
              />
            </Stack>
          )}
        </DataState>
      </BusyOverlay>
      <output aria-label="Результат действия">{saved}</output>
      <Drawer
        open={drawer}
        onOpenChange={setDrawer}
        title="Настройки задания"
        description="Подключение и авторизация"
        closeLabel="Закрыть настройки"
        footer={
          <Button type="submit" form="workbench-settings" variant="primary">
            Сохранить задание
          </Button>
        }
      >
        <form
          id="workbench-settings"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setSaved(`Сохранено: ${data.get("host")}`);
            setDrawer(false);
          }}
        >
          <Stack gap={4}>
            <Stepper
              label="Шаги настройки"
              activeStep={step}
              onStepChange={setStep}
              steps={[
                { id: "connect", label: "Подключение" },
                { id: "auth", label: "Доступ" },
                { id: "done", label: "Готово", disabled: true },
              ]}
            />
            <Field label="Адрес узла" htmlFor="workbench-host">
              <InputGroup aria-label="Адрес подключения">
                <InputAddon>https://</InputAddon>
                <Input id="workbench-host" name="host" required defaultValue="east.rootik.local" />
              </InputGroup>
            </Field>
            <Field label="Пароль узла">
              {(field) => (
                <PasswordInput
                  {...field}
                  name="password"
                  defaultValue="rootik-secret"
                  required
                  showLabel="Показать пароль"
                  hideLabel="Скрыть пароль"
                />
              )}
            </Field>
            <Field label="Профиль узла">
              {(field) => (
                <Combobox
                  {...field}
                  name="profile"
                  defaultValue="east"
                  options={[
                    { value: "east", label: "Восточный" },
                    { value: "west", label: "Западный" },
                  ]}
                />
              )}
            </Field>
            <Button type="reset">Сбросить настройки</Button>
            <Text tone="muted">Изменения вступят в силу при следующем запуске задания.</Text>
          </Stack>
        </form>
      </Drawer>
    </Stack>
  );
}
