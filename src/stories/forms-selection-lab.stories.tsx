import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button, Heading, RootikProvider, Stack, Surface } from "../index";
import { FormsSelectionDemo } from "./forms-selection-demo";

export const FormsSelection: Story = () => {
  const [light, setLight] = useState(false);
  const [minimal, setMinimal] = useState(false);
  const [large, setLarge] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [controlled, setControlled] = useState(true);
  return (
    <RootikProvider
      mode={light ? "light" : "dark"}
      clarity={minimal ? "minimal" : "rich"}
      fontSize={large ? 20 : 13}
      style={{ minHeight: "100vh", padding: "var(--rk-space-4)" }}
    >
      <Stack gap={4} style={{ maxWidth: narrow ? 360 : 900, marginInline: "auto" }}>
        <Heading level={2}>Формы и выбор</Heading>
        <Stack direction="row" wrap gap={2}>
          <Button onClick={() => setLight(!light)}>{light ? "Dark" : "Light"}</Button>
          <Button onClick={() => setMinimal(!minimal)}>{minimal ? "Rich" : "Minimal"}</Button>
          <Button active={large} onClick={() => setLarge(!large)}>
            20px
          </Button>
          <Button active={narrow} onClick={() => setNarrow(!narrow)}>
            360px
          </Button>
          <Button active={controlled} onClick={() => setControlled(!controlled)}>
            Controlled
          </Button>
        </Stack>
        <Surface border radius="none" padding="md">
          <FormsSelectionDemo key={String(controlled)} controlled={controlled} />
        </Surface>
      </Stack>
    </RootikProvider>
  );
};
FormsSelection.storyName = "Forms & Selection Lab";
