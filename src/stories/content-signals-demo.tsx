import { useState } from "react";
import type { IndicatorPlacement } from "../feedback/indicator";
import {
  Button,
  Heading,
  Indicator,
  Input,
  Menu,
  MenuItem,
  Modal,
  Spoiler,
  Stack,
  Text,
  Timer,
} from "../index";

export const signalsReference = Date.UTC(2026, 11, 9);
const paragraphs = Array.from(
  { length: 10 },
  (_, i) =>
    `Entry ${i + 1}. Изменения конфигурации применяются после проверки. Длинное описание доступно целиком при раскрытии, а заметка сохраняется при сворачивании.`,
);
export function ContentSignalsDemo({
  referenceTime = signalsReference,
}: {
  readonly referenceTime?: number;
}) {
  const [running, setRunning] = useState(false);
  const [reset, setReset] = useState(0);
  const [duration, setDuration] = useState(5000);
  const [mounted, setMounted] = useState(true);
  const [ends, setEnds] = useState(0);
  const [zeroEnds, setZeroEnds] = useState(0);
  const [short, setShort] = useState(false);
  const [limit, setLimit] = useState<number | string>("6em");
  const [narrow, setNarrow] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [reject, setReject] = useState(false);
  const [requests, setRequests] = useState(0);
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(137);
  const [showZero, setShowZero] = useState(false);
  const [visible, setVisible] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [dot, setDot] = useState(false);
  const [rtl, setRtl] = useState(false);
  const [clicks, setClicks] = useState(0);
  return (
    <Stack gap={4}>
      <section aria-label="Session clocks">
        <Heading level={3}>Session time</Heading>
        {mounted && (
          <Stack direction="row" wrap gap={4}>
            <Text>
              Elapsed{" "}
              <Timer
                aria-label="Elapsed session"
                referenceTime={referenceTime}
                initialElapsed={61000}
                running={running}
                resetKey={reset}
              />
            </Text>
            <Text>
              Remaining{" "}
              <Timer
                aria-label="Countdown session"
                referenceTime={referenceTime}
                duration={duration}
                running={running}
                resetKey={reset}
                onEnd={() => setEnds((n) => n + 1)}
              />
            </Text>
          </Stack>
        )}
        <Stack direction="row" wrap gap={4}>
          <Text>
            Zero duration:{" "}
            <Timer
              aria-label="Zero countdown"
              referenceTime={referenceTime}
              duration={0}
              running
              onEnd={() => setZeroEnds((n) => n + 1)}
            />
          </Text>
          <Text>
            Custom format:{" "}
            <Timer
              aria-label="Custom time format"
              referenceTime={referenceTime}
              initialElapsed={3661500}
              format={(ms, direction) => `${direction}: ${ms}ms`}
            />
          </Text>
        </Stack>
        <Stack direction="row" wrap>
          <Button onClick={() => setRunning(!running)}>{running ? "Pause timers" : "Start timers"}</Button>
          <Button onClick={() => setReset((n) => n + 1)}>Reset timers</Button>
          <Button onClick={() => setDuration(10000)}>Extend countdown</Button>
          <Button onClick={() => setDuration(Number.NaN)}>Invalid time</Button>
          <Button onClick={() => setMounted(!mounted)}>{mounted ? "Remove timers" : "Mount timers"}</Button>
        </Stack>
        <Text as="p">
          Completions: <output aria-label="Countdown completions">{ends}</output>
        </Text>
        <Text as="p">
          Zero duration completions: <output aria-label="Zero completions">{zeroEnds}</output>
        </Text>
      </section>
      <section
        aria-label="Release details"
        style={{ width: narrow ? "15em" : "100%", maxWidth: "100%", minWidth: 0 }}
      >
        <Heading level={3}>Release notes</Heading>
        <Spoiler
          data-testid="main-spoiler"
          maxHeight={limit}
          showLabel="Show details"
          hideLabel="Hide details"
        >
          {(short ? paragraphs.slice(0, 1) : paragraphs).map((p) => (
            <p key={p}>{p}</p>
          ))}
          {!short && (
            <>
              <Input aria-label="Detail note" defaultValue="Saved note" />
              <Menu trigger={(props) => <Button {...props}>Detail actions</Button>}>
                <MenuItem>Copy detail</MenuItem>
              </Menu>
              <Button onClick={() => setOpen(true)}>Open detail dialog</Button>
              <Modal open={open} onOpenChange={setOpen} title="Detail dialog">
                <Input aria-label="Dialog detail note" />
              </Modal>
            </>
          )}
        </Spoiler>
        <Stack direction="row" wrap>
          <Button onClick={() => setShort(!short)}>Shorten content</Button>
          <Button onClick={() => setLimit("80em")}>Raise content limit</Button>
          <Button onClick={() => setLimit("6em")}>Restore content limit</Button>
          <Button onClick={() => setNarrow(!narrow)}>Narrow content</Button>
        </Stack>
      </section>
      <Spoiler data-testid="short-spoiler" maxHeight="8em">
        <Text>Short text fits without a toggle.</Text>
      </Spoiler>
      <Spoiler
        data-testid="controlled-spoiler"
        expanded={expanded}
        onExpandedChange={(next) => {
          setRequests((n) => n + 1);
          if (!reject) setExpanded(next);
        }}
        maxHeight="3em"
        showLabel="Show controlled details"
        hideLabel="Hide controlled details"
      >
        {paragraphs.slice(0, 3).map((p) => (
          <p key={p}>{p}</p>
        ))}
        <Input aria-label="Controlled detail note" />
      </Spoiler>
      <Stack direction="row" wrap>
        <Button onClick={() => setReject(!reject)}>Reject disclosure changes: {String(reject)}</Button>
        <Button onClick={() => setExpanded(false)}>Collapse controlled disclosure</Button>
        <Button onClick={() => setExpanded(true)}>Expand controlled disclosure</Button>
      </Stack>
      <Text>
        Disclosure requests: <output aria-label="Disclosure requests">{requests}</output>
      </Text>
      <section aria-label="Notifications" dir={rtl ? "rtl" : "ltr"}>
        <Heading level={3}>Notifications</Heading>
        <Stack direction="row" wrap style={{ padding: "1em", gap: "var(--rk-space-8)" }}>
          <Indicator
            data-testid="inbox-indicator"
            hidden={hidden}
            label={dot ? "New messages" : `${count} unread messages`}
            count={count}
            showZero={showZero}
            visible={visible}
            dot={dot}
          >
            <Button onClick={() => setClicks((n) => n + 1)}>Inbox</Button>
          </Indicator>
          {(["top-start", "top-end", "bottom-start", "bottom-end"] as const).map(
            (placement: IndicatorPlacement) => (
              <Indicator
                key={placement}
                data-testid={`placement-${placement}`}
                count={5}
                label={`Messages ${placement}`}
                placement={placement}
                overlap="circle"
                tone="accent"
              >
                <Button style={{ borderRadius: "50%", width: "3em", height: "3em" }}>
                  {placement.startsWith("top") ? "↑" : "↓"}
                </Button>
              </Indicator>
            ),
          )}
        </Stack>
        <Stack direction="row" wrap>
          <Button onClick={() => setCount(0)}>Reset notifications</Button>
          <Button onClick={() => setShowZero(!showZero)}>Show zero</Button>
          <Button onClick={() => setVisible(!visible)}>Toggle marker</Button>
          <Button onClick={() => setHidden(!hidden)}>Toggle whole indicator</Button>
          <Button onClick={() => setCount(Number.NaN)}>Invalid count</Button>
          <Button onClick={() => setDot(!dot)}>Dot mode</Button>
          <Button onClick={() => setRtl(!rtl)}>RTL notifications</Button>
        </Stack>
        <Text>
          Inbox actions: <output aria-label="Inbox clicks">{clicks}</output>
        </Text>
      </section>
      <Input aria-label="After content signals" />
    </Stack>
  );
}
