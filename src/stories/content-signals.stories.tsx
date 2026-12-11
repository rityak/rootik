import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button, Heading, RootikProvider, Stack, Surface } from "../index";
import { ContentSignalsDemo } from "./content-signals-demo";
export const ContentSignals: Story = () => {
  const [referenceTime] = useState(() => Date.now());
  const [light, setLight] = useState(false);
  const [minimal, setMinimal] = useState(false);
  const [large, setLarge] = useState(false);
  return (
    <RootikProvider
      mode={light ? "light" : "dark"}
      clarity={minimal ? "minimal" : "rich"}
      fontSize={large ? 20 : 13}
      style={{ minHeight: "100vh", padding: "1em" }}
    >
      <Stack gap={3} style={{ maxWidth: 1000, minWidth: 0, marginInline: "auto" }}>
        <Stack direction="row" wrap>
          <Button onClick={() => setLight(!light)}>Theme</Button>
          <Button onClick={() => setMinimal(!minimal)}>Clarity</Button>
          <Button onClick={() => setLarge(!large)}>20px</Button>
        </Stack>
        <Heading level={2}>Content Signals</Heading>
        <Surface padding="md">
          <ContentSignalsDemo referenceTime={referenceTime} />
        </Surface>
      </Stack>
    </RootikProvider>
  );
};
ContentSignals.storyName = "Content Signals Lab";
