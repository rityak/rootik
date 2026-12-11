import { useId, useState } from "react";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Combobox,
  Field,
  Fieldset,
  Input,
  Modal,
  MultiSelect,
  NumberInput,
  RadioGroup,
  type SelectionOption,
  Stack,
  Text,
} from "../index";

export const PROFILE_OPTIONS: readonly SelectionOption[] = [
  { value: "east", label: "Восточный сервер", description: "Иркутск · основной" },
  { value: "offline", label: "Недоступный сервер", disabled: true },
  { value: "west", label: "Западный сервер", description: "Резервный маршрут" },
  { value: "long", label: "ОченьДлинноеИмяСервераДляПроверкиПереносаБезПробелов" },
];
const GROUP_OPTIONS = [
  { value: "core", label: "Основные" },
  { value: "edge", label: "Пограничные" },
  { value: "locked", label: "Защищённые", disabled: true },
  { value: "long", label: "ОченьДлиннаяГруппаМаршрутизацииБезПробелов" },
];
const PROTOCOL_OPTIONS = [
  { value: "tcp", label: "TCP", description: "Надёжная передача" },
  { value: "udp", label: "UDP", description: "Датаграммы" },
  { value: "locked", label: "Системный протокол", disabled: true },
];

export function FormsSelectionDemo({
  controlled = false,
  empty = false,
  initiallyOpen = false,
}: {
  readonly controlled?: boolean;
  readonly empty?: boolean;
  readonly initiallyOpen?: boolean;
}) {
  const extraId = useId();
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState(false);
  const [status, setStatus] = useState<"ready" | "loading" | "error">("ready");
  const [shortOptions, setShortOptions] = useState(false);
  const [modal, setModal] = useState(false);
  const [route, setRoute] = useState<string | null>("auto");
  const [protocols, setProtocols] = useState<string[]>(["tcp", "locked"]);
  const [timeout, setTimeoutValue] = useState<number | null>(1.5);
  const [profile, setProfile] = useState<string | null>(empty ? null : "east");
  const [groups, setGroups] = useState<string[]>(empty ? [] : ["core", "locked"]);
  const [submitted, setSubmitted] = useState("[]");
  const allEnabled = PROTOCOL_OPTIONS.filter((option) => !option.disabled);
  const all = allEnabled.every((option) => protocols.includes(option.value));
  const some = allEnabled.some((option) => protocols.includes(option.value));
  return (
    <Stack gap={4}>
      <Stack direction="row" wrap gap={2}>
        <Button onClick={() => setLocked((value) => !value)}>
          {locked ? "Включить группу" : "Отключить группу"}
        </Button>
        <Button onClick={() => setError((value) => !value)}>Показать ошибку</Button>
        <Button onClick={() => setShortOptions((value) => !value)}>Обновить варианты</Button>
        <Button
          onClick={() =>
            setStatus((value) => (value === "ready" ? "loading" : value === "loading" ? "error" : "ready"))
          }
        >
          Сменить состояние списка
        </Button>
        <Button
          onClick={() => {
            setRoute("direct");
            setProtocols(["udp", "locked"]);
            setTimeoutValue(6);
            setProfile("west");
            setGroups(["edge", "locked"]);
          }}
        >
          Обновить значения
        </Button>
        <Button onClick={() => setModal(true)}>Открыть форму в модалке</Button>
      </Stack>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Stack gap={4}>
          <Field
            label="Адрес сервера"
            required
            description="Имя хоста без протокола"
            error={error ? "Проверьте адрес" : undefined}
            controlDescribedBy={extraId}
          >
            {(field) => <Input {...field} name="server" defaultValue="localhost" />}
          </Field>
          <Text id={extraId} size="xs">
            Настройка локального соединения
          </Text>
          <Fieldset
            legend="Параметры соединения"
            disabled={locked}
            description="Значения отправляются обычной HTML-формой"
          >
            <RadioGroup
              name="route"
              label="Маршрут"
              options={[
                { value: "auto", label: "Автоматический", description: "Выбирать доступный маршрут" },
                { value: "blocked", label: "Заблокированный", disabled: true },
                { value: "direct", label: "Прямой" },
              ]}
              value={controlled ? route : undefined}
              defaultValue="auto"
              onValueChange={setRoute}
              required
            />
            <Checkbox
              label="Выбрать все протоколы"
              checked={all}
              indeterminate={some && !all}
              disabled={!controlled}
              onCheckedChange={(checked) =>
                setProtocols(
                  checked
                    ? [...new Set([...protocols, ...allEnabled.map((option) => option.value)])]
                    : protocols.filter((value) => !allEnabled.some((option) => option.value === value)),
                )
              }
            />
            <CheckboxGroup
              name="protocol"
              label="Протоколы"
              options={PROTOCOL_OPTIONS}
              value={controlled ? protocols : undefined}
              defaultValue={["tcp", "locked"]}
              onValueChange={setProtocols}
              required
            />
            <Field label="Таймаут" description="От 0 до 10 секунд, шаг 0.5" required>
              {(field) => (
                <NumberInput
                  {...field}
                  name="timeout"
                  min={0}
                  max={10}
                  step={0.5}
                  unit="с"
                  value={controlled ? timeout : undefined}
                  defaultValue={1.5}
                  onValueChange={setTimeoutValue}
                  incrementLabel="Увеличить таймаут"
                  decrementLabel="Уменьшить таймаут"
                  clearable
                  clearLabel="Очистить таймаут"
                />
              )}
            </Field>
            <output aria-label="Числовое значение">{timeout === null ? "null" : timeout}</output>
            <Field label="Профиль" description="Поиск по доступным серверам" required>
              {(field) => (
                <Combobox
                  {...field}
                  name="profile"
                  options={
                    shortOptions
                      ? PROFILE_OPTIONS.filter((option) => option.value !== "east")
                      : PROFILE_OPTIONS
                  }
                  value={controlled ? profile : undefined}
                  defaultValue={empty ? null : "east"}
                  onValueChange={setProfile}
                  getValueLabel={(value) =>
                    PROFILE_OPTIONS.find((option) => option.value === value)?.label ?? value
                  }
                  loading={status === "loading"}
                  error={status === "error" ? "Не удалось получить варианты" : undefined}
                  defaultOpen={initiallyOpen}
                  clearLabel="Очистить профиль"
                  toggleLabel="Варианты профиля"
                  loadingText="Загрузка профилей"
                  emptyText="Профилей не найдено"
                  optionsLabel="Профили"
                  resultsLabel={(count) => `Доступно профилей: ${count}`}
                  requiredMessage="Выберите профиль"
                />
              )}
            </Field>
            <Field label="Группы" description="Можно выбрать несколько" required>
              {(field) => (
                <MultiSelect
                  {...field}
                  name="groups"
                  options={GROUP_OPTIONS}
                  value={controlled ? groups : undefined}
                  defaultValue={empty ? [] : ["core", "locked"]}
                  onValueChange={setGroups}
                  removeLabel={(label) => `Убрать ${label}`}
                  clearLabel="Очистить группы"
                  toggleLabel="Варианты групп"
                  optionsLabel="Группы маршрутизации"
                  selectedValuesLabel="Выбранные группы"
                  requiredMessage="Выберите группу"
                />
              )}
            </Field>
          </Fieldset>
          <Stack direction="row" wrap gap={2}>
            <Button type="submit" variant="primary">
              Сохранить форму
            </Button>
            <Button type="reset">Сбросить форму</Button>
          </Stack>
        </Stack>
      </form>
      <section aria-label="Данные формы">
        <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", margin: 0 }}>{submitted}</pre>
      </section>
      <Modal open={modal} onOpenChange={setModal} title="Настройки профиля">
        <Stack gap={3}>
          <Field label="Профиль модалки">
            {(field) => <Combobox {...field} options={PROFILE_OPTIONS} optionsLabel="Профили модалки" />}
          </Field>
          <Field label="Группы модалки">
            {(field) => <MultiSelect {...field} options={GROUP_OPTIONS} />}
          </Field>
        </Stack>
      </Modal>
    </Stack>
  );
}
