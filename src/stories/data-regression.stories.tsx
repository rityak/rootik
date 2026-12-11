import type { Story } from "@ladle/react";
import { useState } from "react";
import {
  AreaChart,
  Button,
  type ClarityMode,
  Heading,
  RootikProvider,
  Sparkline,
  Stack,
  Surface,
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
  type ThemeMode,
} from "../index";

const LABELS = [
  "Начало измерения / 00:00",
  "00:01 — локальная сеть",
  "00:02 — прокси",
  "00:03 — туннель",
  "Последняя минута / 00:04",
];

export const DataRegression: Story = () => {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [clarity, setClarity] = useState<ClarityMode>("rich");
  const [large, setLarge] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [shortSeries, setShortSeries] = useState(true);
  const [missingSample, setMissingSample] = useState(false);

  return (
    <RootikProvider
      mode={mode}
      clarity={clarity}
      fontSize={large ? 20 : 13}
      style={{ minHeight: "100vh", padding: "var(--rk-space-4)" }}
    >
      <Stack gap={4} style={{ maxWidth: narrow ? 360 : 1000, marginInline: "auto" }}>
        <Heading level={2}>Данные: регрессионные сценарии</Heading>
        <Stack direction="row" wrap gap={2}>
          <Button size="sm" onClick={() => setMode((value) => (value === "dark" ? "light" : "dark"))}>
            {mode === "dark" ? "Light" : "Dark"}
          </Button>
          <Button size="sm" onClick={() => setClarity((value) => (value === "rich" ? "minimal" : "rich"))}>
            {clarity === "rich" ? "Minimal" : "Rich"}
          </Button>
          <Button size="sm" active={large} onClick={() => setLarge((value) => !value)}>
            Шрифт 20px
          </Button>
          <Button size="sm" active={narrow} onClick={() => setNarrow((value) => !value)}>
            Ширина 360px
          </Button>
        </Stack>

        <Surface material="surface" border radius="none" padding="md">
          <Stack gap={3}>
            <Heading level={3}>Unicode, собственные ID и начальный выбор</Heading>
            <Text tone="secondary">
              Первая вкладка отключена. Tab входит в одну доступную вкладку; стрелки пропускают отключённые.
            </Text>
            <Tabs data-testid="unicode-tabs">
              <TabList aria-label="Разделы с Unicode">
                <Tab value="недоступно" disabled>
                  Отключено
                </Tab>
                <Tab value="сеть" id="regression-custom-tab">
                  Сеть
                </Tab>
                <Tab value="логи">Логи</Tab>
                <Tab value="a/b">a/b</Tab>
                <Tab value="a?b">a?b</Tab>
              </TabList>
              <TabPanel value="сеть" id="regression-custom-panel" keepMounted>
                Сеть: собственные ID связаны автоматически.
              </TabPanel>
              <TabPanel value="логи" keepMounted>
                Логи: кириллические значения имеют разные ID.
              </TabPanel>
              <TabPanel value="a/b" keepMounted>
                Слэш сохраняет уникальность значения.
              </TabPanel>
              <TabPanel value="a?b" keepMounted>
                Вопросительный знак сохраняет уникальность значения.
              </TabPanel>
            </Tabs>
          </Stack>
        </Surface>

        <Surface material="surface" border radius="none" padding="md">
          <Stack gap={3}>
            <Heading level={3}>Общая ось и отсутствующие измерения</Heading>
            <Text tone="secondary">
              Пунктирный ряд заканчивается на третьем замере. Оранжевый ряд содержит все пять замеров; кнопка
              ниже позволяет отдельно проверить отсутствие одного из них.
            </Text>
            <Stack direction="row" wrap gap={2}>
              <Button size="sm" onClick={() => setShortSeries((value) => !value)}>
                {shortSeries ? "Добавить измерения" : "Укоротить ряд"}
              </Button>
              <Button
                size="sm"
                active={missingSample}
                aria-pressed={missingSample}
                onClick={() => setMissingSample((value) => !value)}
              >
                {missingSample ? "Восстановить измерение" : "Имитировать пропуск"}
              </Button>
            </Stack>
            <AreaChart
              data-testid="unequal-chart"
              label="Общая ось: полный и короткий ряды"
              labels={LABELS}
              series={[
                { id: "full", label: "Туннель / полный ряд", data: [1, 3, 5, 2, 4] },
                {
                  id: "short",
                  label: "Прямой маршрут / короткий ряд",
                  data: shortSeries ? [2, 4, 3] : [2, 4, 3, 1, 2],
                  tone: "secondary",
                  dashed: true,
                },
                {
                  id: "gap",
                  label: "Контрольный ряд",
                  data: [3, missingSample ? Number.NaN : 4, 2, 3, 1],
                  tone: "warning",
                },
              ]}
            />
            {missingSample ? (
              <Text tone="secondary">
                Пропуск в 00:01: оранжевая точка слева — замер 00:00. Следующий доступный замер — 00:02,
                поэтому связная линия начинается с середины графика. Пустой интервал не соединяется.
              </Text>
            ) : null}
            <AreaChart
              label="Длинные значения и подписи"
              labels={LABELS}
              formatValue={(value) => `${value.toFixed(2)} мегабайт/сек`}
              series={[
                {
                  id: "long",
                  label: "ОченьДлинныйИдентификаторНаблюдаемогоПодключенияБезПробелов",
                  data: [1, 2, 4, 3, 5],
                  tone: "secondary",
                },
              ]}
            />
          </Stack>
        </Surface>

        <Surface material="surface" border radius="none" padding="md">
          <Stack gap={3}>
            <Heading level={3}>Граничные данные</Heading>
            <Stack direction="row" wrap gap={3}>
              <Text>
                Пусто <Sparkline data={[]} label="Пустые измерения" />
              </Text>
              <Text>
                Одна точка <Sparkline data={[5]} label="Одно измерение" />
              </Text>
              <Text>
                Постоянные <Sparkline data={[5, 5, 5, 5]} label="Постоянные измерения" />
              </Text>
            </Stack>
            <AreaChart
              data-testid="empty-chart"
              label="Пустой график с обратными границами"
              min={10}
              max={0}
              series={[{ id: "empty", label: "Нет измерений", data: [] }]}
            />
            <AreaChart
              label="Не конечные измерения"
              min={Number.NaN}
              max={Number.POSITIVE_INFINITY}
              series={[
                {
                  id: "finite",
                  label: "Два доступных значения",
                  data: [Number.NaN, 5, Number.POSITIVE_INFINITY, 8],
                },
              ]}
            />
          </Stack>
        </Surface>

        <Surface material="surface" border radius="none" padding="md">
          <Stack gap={3}>
            <Heading level={3}>Закреплённая шапка и две оси прокрутки</Heading>
            <Text tone="secondary">
              Прокрутите таблицу: её собственная ограниченная область сохраняет шапку у верхнего края.
            </Text>
            <Table
              stickyHeader
              maxHeight="16rem"
              bordered
              data-testid="sticky-table"
              style={{ minWidth: "40rem" }}
            >
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Процесс</TableHeaderCell>
                  <TableHeaderCell>Адрес</TableHeaderCell>
                  <TableHeaderCell numeric>Измерение</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.from({ length: 30 }, (_, index) => ({
                  id: `process-${index + 1}`,
                  value: index + 1,
                })).map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell mono>очень-длинный-адрес.example:443</TableCell>
                    <TableCell numeric>{row.value} MB/s</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Stack>
        </Surface>
      </Stack>
    </RootikProvider>
  );
};
DataRegression.storyName = "Data Regression";
