import type { Story } from "@ladle/react";
import { StrictMode, useId, useRef, useState } from "react";
import {
  Button,
  type ClarityMode,
  CommandPalette,
  Heading,
  Input,
  Menu,
  MenuItem,
  Modal,
  Popover,
  RootikProvider,
  SegmentedControl,
  Stack,
  Surface,
  Text,
  type ThemeMode,
  Tooltip,
} from "../index";

function RegressionHarness({ initial }: { readonly initial: "modal" | "palette" | "closed" }) {
  const [modalOpen, setModalOpen] = useState(initial === "modal");
  const [paletteOpen, setPaletteOpen] = useState(initial === "palette");
  const [nestedOpen, setNestedOpen] = useState(false);
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [clarity, setClarity] = useState<ClarityMode>("rich");
  const [selected, setSelected] = useState("Автоматически");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();

  return (
    <RootikProvider
      mode={mode}
      clarity={clarity}
      style={{ minHeight: "100vh", padding: "var(--rk-space-5)" }}
    >
      <Surface material="workspace" border padding="lg">
        <Stack gap={4}>
          <Heading level={2}>Проверка композиции оверлеев</Heading>
          <Text tone="secondary">
            StrictMode: первоначальное открытие, вложенные порталы, последовательный Escape и возврат фокуса.
          </Text>
          <Stack direction="row" gap={3} wrap>
            <SegmentedControl<ThemeMode>
              aria-label="Режим темы"
              value={mode}
              onValueChange={setMode}
              options={[
                { value: "dark", label: "Dark" },
                { value: "light", label: "Light" },
              ]}
            />
            <SegmentedControl<ClarityMode>
              aria-label="Режим прозрачности"
              value={clarity}
              onValueChange={setClarity}
              options={[
                { value: "rich", label: "Rich" },
                { value: "minimal", label: "Minimal" },
              ]}
            />
          </Stack>
          <Stack direction="row" gap={3} wrap>
            <Button onClick={() => setModalOpen(true)}>Открыть модальное окно</Button>
            <Button onClick={() => setPaletteOpen(true)}>Команды · Ctrl/Cmd+K</Button>
          </Stack>
          <Text>Маршрут: {selected}</Text>
        </Stack>
      </Surface>

      <Modal
        title="Настройки соединения"
        description="Меню и подсказки остаются внутри активного диалога. Escape закрывает верхний слой."
        open={modalOpen}
        onOpenChange={setModalOpen}
      >
        <Stack gap={4}>
          <Text id={descriptionId}>Существующее описание кнопки сохраняется вместе с подсказкой.</Text>
          <Tooltip content="Дополнительные сведения о подключении" delay={0}>
            <Button ref={triggerRef} aria-describedby={descriptionId}>
              Сведения о соединении
            </Button>
          </Tooltip>
          <Popover
            aria-label="Параметры маршрутизации"
            trigger={(props) => <Button {...props}>Параметры маршрутизации</Button>}
          >
            {({ close }) => (
              <Stack gap={3}>
                <Input aria-label="Название маршрута" defaultValue="Основной маршрут" />
                <Menu trigger={(props) => <Button {...props}>Выбрать маршрут</Button>}>
                  <MenuItem onSelect={() => setSelected("Автоматически")}>Автоматически</MenuItem>
                  <MenuItem disabled>Недоступный узел</MenuItem>
                  <MenuItem onSelect={() => setSelected("Прямое соединение")}>Прямое соединение</MenuItem>
                </Menu>
                <Button onClick={close}>Применить параметры</Button>
              </Stack>
            )}
          </Popover>
          <Button onClick={() => setNestedOpen(true)}>Открыть вложенный диалог</Button>

          <RootikProvider theme="obsidianAmber" clarity="minimal">
            <Surface material="recessed" border padding="md">
              <Popover
                aria-label="Локальная тема"
                trigger={(props) => <Button {...props}>Меню локального провайдера</Button>}
              >
                <Text>Amber / minimal наследуются внутри нативного диалога.</Text>
              </Popover>
            </Surface>
          </RootikProvider>
        </Stack>
        <Modal title="Подтверждение" open={nestedOpen} onOpenChange={setNestedOpen}>
          <Button onClick={() => setNestedOpen(false)}>Вернуться к настройкам</Button>
        </Modal>
      </Modal>

      <CommandPalette
        aria-label="Команды проверки"
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        hotkey="mod+k"
        items={[
          { id: "disabled", label: "Недоступная команда", disabled: true },
          { id: "settings", label: "Открыть настройки", group: "Окна", onSelect: () => setModalOpen(true) },
          {
            id: "automatic",
            label: "Автоматический маршрут",
            group: "Маршруты",
            onSelect: () => setSelected("Автоматически"),
          },
        ]}
      />
    </RootikProvider>
  );
}

export const InitialOpenModal: Story = () => (
  <StrictMode>
    <RegressionHarness initial="modal" />
  </StrictMode>
);
InitialOpenModal.storyName = "Initial open modal · StrictMode";

export const InitialOpenPalette: Story = () => (
  <StrictMode>
    <RegressionHarness initial="palette" />
  </StrictMode>
);
InitialOpenPalette.storyName = "Initial open palette · StrictMode";

export const NestedOverlays: Story = () => (
  <StrictMode>
    <RegressionHarness initial="closed" />
  </StrictMode>
);
NestedOverlays.storyName = "Nested overlays & local themes";
