import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button, RootikProvider, Stack, Surface } from "../index";
import { ApplicationWorkbenchDemo } from "./application-workbench-demo";

export const Workbench: Story = () => {
  const [light, setLight] = useState(false);
  const [minimal, setMinimal] = useState(false);
  const [large, setLarge] = useState(false);
  const [narrow, setNarrow] = useState(false);
  return (
    <RootikProvider
      mode={light ? "light" : "dark"}
      clarity={minimal ? "minimal" : "rich"}
      fontSize={large ? 20 : 13}
      style={{ minHeight: "100vh", padding: "var(--rk-space-4)" }}
    >
      <Stack gap={4} style={{ maxWidth: narrow ? 360 : 900, marginInline: "auto", minWidth: 0 }}>
        <Stack direction="row" wrap gap={2}>
          <Button onClick={() => setLight(!light)}>Тема: {light ? "light" : "dark"}</Button>
          <Button onClick={() => setMinimal(!minimal)}>Вид: {minimal ? "minimal" : "rich"}</Button>
          <Button active={large} onClick={() => setLarge(!large)}>
            20px
          </Button>
          <Button active={narrow} onClick={() => setNarrow(!narrow)}>
            360px
          </Button>
        </Stack>
        <Surface border radius="none" padding="md">
          <ApplicationWorkbenchDemo />
        </Surface>
      </Stack>
    </RootikProvider>
  );
};
Workbench.storyName = "Application Workbench Lab";
