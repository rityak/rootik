import type { Story } from "@ladle/react";
import { type CSSProperties, useState } from "react";
import { AlertTriangleIcon, InfoCircleIcon, ShieldCheckIcon } from "../icons";
import {
  AppShell,
  Backdrop,
  Badge,
  Blockquote,
  Callout,
  type ClarityMode,
  Code,
  CodeBlock,
  HairlineGrid,
  HairlineGridItem,
  Heading,
  Kbd,
  Label,
  Link,
  Prose,
  RootikProvider,
  ScrollArea,
  SectionHeader,
  Slider,
  Stack,
  StatusBar,
  Text,
  type ThemeMode,
  TopBar,
} from "../index";

const SANS_OPTIONS = [
  {
    id: "golos",
    label: "Golos Text (Default)",
    stack:
      '"Golos Text", "Golos Text Fallback", -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", system-ui, sans-serif',
  },
  {
    id: "onest",
    label: "Onest",
    stack: '"Onest", -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", system-ui, sans-serif',
  },
  {
    id: "inter",
    label: "Inter",
    stack: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", system-ui, sans-serif',
  },
  {
    id: "system",
    label: "System Sans",
    stack:
      '-apple-system, BlinkMacSystemFont, "Segoe UI Variable", "Segoe UI", "Noto Sans", system-ui, sans-serif',
  },
] as const;

const MONO_OPTIONS = [
  {
    id: "ibm",
    label: "IBM Plex Mono (Default)",
    stack:
      '"IBM Plex Mono", "IBM Plex Mono Fallback", ui-monospace, "SF Mono", "Cascadia Code", "Noto Sans Mono", monospace',
  },
  {
    id: "jetbrains",
    label: "JetBrains Mono",
    stack: '"JetBrains Mono", ui-monospace, "SF Mono", "Cascadia Code", "Noto Sans Mono", monospace',
  },
  {
    id: "system",
    label: "System Mono",
    stack: 'ui-monospace, "SF Mono", "Cascadia Code", "Segoe UI Mono", "Noto Sans Mono", monospace',
  },
] as const;

const SAMPLE_CONFIG = `# Rootik TUN Routing Configuration (кириллица + латиница)
[tunnel]
interface = "utun4"
mtu = 9000
dns = ["https://1.1.1.1/dns-query", "tls://9.9.9.9"]

[[rules]]
tag = "RULE:AI"
match = ["openai.com", "anthropic.com", "gemini.google.com"]
outbound = "DE-FRA-02" # Франкфурт · VLESS REALITY`;

const pillStyle = (active: boolean): CSSProperties => ({
  padding: "0.28em 0.65em",
  borderRadius: "var(--rk-radius-sm)",
  border: `1px solid ${active ? "var(--rk-primary-border)" : "var(--rk-hairline)"}`,
  background: active ? "var(--rk-primary-container)" : "var(--rk-bg-recessed)",
  color: active ? "var(--rk-on-primary-container)" : "var(--rk-fg-secondary)",
  cursor: "pointer",
  fontFamily: "var(--rk-font-mono)",
  fontSize: "var(--rk-text-xs)",
});

export const TypographyAndProseLab: Story = () => {
  const [sansId, setSansId] = useState<(typeof SANS_OPTIONS)[number]["id"]>("golos");
  const [monoId, setMonoId] = useState<(typeof MONO_OPTIONS)[number]["id"]>("ibm");
  const [fontSize, setFontSize] = useState(13);
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [clarity, setClarity] = useState<ClarityMode>("rich");

  const sans = SANS_OPTIONS.find((opt) => opt.id === sansId) ?? SANS_OPTIONS[0];
  const mono = MONO_OPTIONS.find((opt) => opt.id === monoId) ?? MONO_OPTIONS[0];

  return (
    <RootikProvider
      mode={mode}
      clarity={clarity}
      fontSize={fontSize}
      style={
        {
          height: "100vh",
          width: "100%",
          "--rk-font-sans": sans.stack,
          "--rk-font-mono": mono.stack,
        } as CSSProperties
      }
    >
      <AppShell
        chrome="framed"
        backdrop={<Backdrop mode="baked" intensity="soft" />}
        topBar={
          <TopBar
            start={
              <Text mono weight="semibold">
                <Text tone="accent" mono weight="semibold">
                  ROOTIK
                </Text>
                {" // FONT PAIRING & PROSE LAB"}
              </Text>
            }
            end={
              <Stack direction="row" gap={2} align="center">
                <button
                  type="button"
                  style={pillStyle(clarity === "minimal")}
                  onClick={() => setClarity((c) => (c === "rich" ? "minimal" : "rich"))}
                >
                  {clarity === "minimal" ? "MINIMAL (A11Y)" : "RICH"}
                </button>
                <button
                  type="button"
                  style={pillStyle(mode === "light")}
                  onClick={() => setMode((m) => (m === "dark" ? "light" : "dark"))}
                >
                  {mode.toUpperCase()}
                </button>
              </Stack>
            }
          />
        }
        statusBar={
          <StatusBar
            start={
              <span>
                SANS: {sans.label.toUpperCase()} · MONO: {mono.label.toUpperCase()}
              </span>
            }
            end={<span>BASE: {fontSize}PX · CYRILLIC + LATIN</span>}
          />
        }
      >
        <SectionHeader
          start={<Heading level={3}>Сравнение шрифтов (Кириллица + Латиница) и Markdown Prose</Heading>}
          end={
            <Stack direction="row" gap={2} align="center" wrap>
              <Kbd>⌘K</Kbd>
              <Kbd>Ctrl+B</Kbd>
              <Kbd>ESC</Kbd>
            </Stack>
          }
        />

        <ScrollArea style={{ flex: 1 }}>
          <HairlineGrid minColWidth="240px">
            <HairlineGridItem>
              <Stack gap={2}>
                <Label>UI Sans (кириллица)</Label>
                <Stack direction="row" gap={2} wrap>
                  {SANS_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      style={pillStyle(sansId === opt.id)}
                      onClick={() => setSansId(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </Stack>
              </Stack>
            </HairlineGridItem>

            <HairlineGridItem>
              <Stack gap={2}>
                <Label>Monospace (code-style)</Label>
                <Stack direction="row" gap={2} wrap>
                  {MONO_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      style={pillStyle(monoId === opt.id)}
                      onClick={() => setMonoId(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </Stack>
              </Stack>
            </HairlineGridItem>

            <HairlineGridItem>
              <Stack gap={2}>
                <Label>{`Базовый размер (${fontSize}\u00A0px)`}</Label>
                <Stack direction="row" gap={2} align="center">
                  <Slider
                    aria-label="Базовый размер шрифта"
                    min={12}
                    max={18}
                    step={1}
                    value={fontSize}
                    onValueChange={setFontSize}
                  />
                  <Text mono tabular size="xs" tone="secondary">
                    {"12–18\u00A0px"}
                  </Text>
                </Stack>
              </Stack>
            </HairlineGridItem>
          </HairlineGrid>

          <HairlineGrid minColWidth="340px">
            {/* Left: Atomic Typography Primitives */}
            <HairlineGridItem>
              <Stack gap={4}>
                <Label tone="accent">АТОМАРНАЯ ТИПОГРАФИКА</Label>

                <Stack gap={2}>
                  <Heading level={1}>H1 — Маршрутизация трафика и узлы</Heading>
                  <Heading level={2}>H2 — Мониторинг активных соединений</Heading>
                  <Heading level={3}>H3 — Группы правил и политики доступа</Heading>
                  <Heading level={4}>H4 — Подробности сессии utun4</Heading>
                </Stack>

                <Stack gap={1}>
                  <Text as="p">
                    Основной текст ({fontSize}px): съешь ещё этих мягких французских булок, да выпей чаю. The
                    quick brown fox jumps over 0123456789.
                  </Text>
                  <Text as="p" tone="secondary" size="sm">
                    Вторичный текст: жёсткая сетка <Code>1px</Code> без карточного супа, ссылка{" "}
                    <Link href="#spec">на спецификацию OKLCH</Link> и быстрый вызов <Kbd>⌘K</Kbd>.
                  </Text>
                  <Text mono tabular size="sm" tone="accent">
                    {"↓ 14.82\u00A0MB/s · ↑ 642\u00A0KB/s · RTT 24.3\u00A0ms · "}
                    <bdi>185.22.142.19:443</bdi>
                  </Text>
                </Stack>

                <Blockquote caption="Rootik 2.0 Design Philosophy · DEC-007">
                  Интерфейс строится как инженерный пульт управления: спокойная база, точечная семантика и
                  мгновенная читаемость плотных данных.
                </Blockquote>

                <Stack gap={2}>
                  <Callout tone="info" title="Офлайн-шрифты (DEC-011)" icon={<InfoCircleIcon size="sm" />}>
                    После выбора лучшей пары в этом стенде мы упакуем локальные <Code>.woff2</Code> в
                    опциональный <Code>rootik/fonts.css</Code> для работы без сети.
                  </Callout>
                  <Callout tone="success" title="Контраст WCAG AA" icon={<ShieldCheckIcon size="sm" />}>
                    Все роли текста и акцентов автоматически проходят проверку контрастности в OKLCH.
                  </Callout>
                  <Callout tone="warning" title="Запечённые текстуры" icon={<AlertTriangleIcon size="sm" />}>
                    Живые анимируемые SVG-фильтры поверх <Code>backdrop-filter</Code> запрещены правилами
                    проекта.
                  </Callout>
                </Stack>

                <CodeBlock
                  title="tunnel.toml"
                  language="TOML"
                  code={SAMPLE_CONFIG}
                  showLineNumbers
                  actions={
                    <Badge variant="bracket" tone="accent">
                      READONLY
                    </Badge>
                  }
                />
              </Stack>
            </HairlineGridItem>

            {/* Right: Raw Markdown HTML inside <Prose> */}
            <HairlineGridItem>
              <Stack gap={3}>
                <Label tone="accent">Markdown / Prose контейнер</Label>
                <Prose lang="ru">
                  <h1>Руководство по архитектуре Rootik</h1>
                  <p>
                    Обёртка <code>&lt;Prose&gt;</code> предназначена для прямого рендера HTML из{" "}
                    <strong>react-markdown</strong>, <em>marked</em> или <code>MDX</code>. Никаких лишних
                    классов на тегах не требуется — <del>карточный суп</del> заменён строгими <code>1px</code>
                    -разделителями.
                  </p>

                  <h2>Ключевые принципы слоя</h2>
                  <ul>
                    <li>
                      Единая шкала размеров от <code>--rk-font-size</code> (по умолчанию <code>13px</code>).
                    </li>
                    <li>
                      Поддержка <strong>кириллицы</strong> и <code>tabular-nums</code> в таблицах.
                    </li>
                    <li>
                      Полная совместимость с <a href="#minimal">режимом минимализма (A11y)</a>.
                    </li>
                  </ul>

                  <h3>Чек-лист релиза (GFM Task List)</h3>
                  <ul>
                    <li>
                      <input type="checkbox" defaultChecked readOnly /> OKLCH-генератор и экстрактор из обоев
                    </li>
                    <li>
                      <input type="checkbox" defaultChecked readOnly /> Монолитный <code>AppShell</code> (
                      <code>framed</code> и <code>flush</code>)
                    </li>
                    <li>
                      <input type="checkbox" readOnly /> Интерактивные контролы и <code>[x]</code>-тогглы
                      (Этап 3)
                    </li>
                  </ul>

                  <blockquote>
                    <p>
                      «Хорошая типографика в инженерном интерфейсе незаметна: взгляд считывает структуру,
                      статус и цифры за доли секунды».
                    </p>
                  </blockquote>

                  <h4>Матрица выходных узлов</h4>
                  <table>
                    <thead>
                      <tr>
                        <th>Узел</th>
                        <th>Протокол</th>
                        <th>Задержка</th>
                        <th>Статус</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <code>DE-FRA-02</code>
                        </td>
                        <td>VLESS · REALITY</td>
                        <td>{"24\u00A0ms"}</td>
                        <td>Активен</td>
                      </tr>
                      <tr>
                        <td>
                          <code>NL-AMS-01</code>
                        </td>
                        <td>WireGuard</td>
                        <td>{"31\u00A0ms"}</td>
                        <td>Резерв</td>
                      </tr>
                      <tr>
                        <td>
                          <code>CH-ZRH-01</code>
                        </td>
                        <td>Hysteria2</td>
                        <td>{"36\u00A0ms"}</td>
                        <td>Стелс</td>
                      </tr>
                    </tbody>
                  </table>

                  <pre>
                    <code>{`import { Prose, RootikProvider } from "rootik";
import "rootik/styles.css";
import "rootik/fonts.css"; // опциональные локальные шрифты`}</code>
                  </pre>
                </Prose>
              </Stack>
            </HairlineGridItem>
          </HairlineGrid>
        </ScrollArea>
      </AppShell>
    </RootikProvider>
  );
};
TypographyAndProseLab.storyName = "Typography Lab";
