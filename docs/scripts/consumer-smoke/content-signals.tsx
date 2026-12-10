import { useState } from "react";
import { Button, Indicator, Input, Spoiler, Timer } from "rootik";

const reference = Date.UTC(2026, 11, 9);
export function ConsumerContentSignals() {
  const [clicks, setClicks] = useState(0);
  return (
    <section aria-label="Installed content signals">
      <Timer aria-label="Installed elapsed timer" referenceTime={reference} initialElapsed={3661000} />
      <Timer aria-label="Installed countdown timer" referenceTime={reference} duration={60500} />
      <Spoiler maxHeight="3em" showLabel="Show installed details" hideLabel="Hide installed details">
        <p>{"Installed release details. ".repeat(40)}</p>
        <Input aria-label="Installed detail draft" defaultValue="Keep installed text" />
      </Spoiler>
      <Indicator label="120 installed notifications" count={120}>
        <Button onClick={() => setClicks((n) => n + 1)}>Installed inbox</Button>
      </Indicator>
      <output aria-label="Installed inbox clicks">{clicks}</output>
    </section>
  );
}
