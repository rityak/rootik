import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button, Heading, RootikProvider, Stack, Surface } from "../index";
import { DesktopEnvironmentDemo } from "./desktop-environment-demo";
export const DesktopEnvironment: Story = () => {
  const [light, setLight] = useState(false),
    [minimal, setMinimal] = useState(false),
    [large, setLarge] = useState(false);
  return (
    <RootikProvider
      mode={light ? "light" : "dark"}
      clarity={minimal ? "minimal" : "rich"}
      fontSize={large ? 20 : 13}
      style={{ minHeight: "100vh", padding: "1em" }}
    >
      <Stack gap={3} style={{ maxWidth: 1000, marginInline: "auto", minWidth: 0 }}>
        <Stack direction="row" wrap>
          <Button onClick={() => setLight(!light)}>Theme</Button>
          <Button onClick={() => setMinimal(!minimal)}>Clarity</Button>
          <Button onClick={() => setLarge(!large)}>20px</Button>
        </Stack>
        <Heading level={2}>Desktop Environment & Guidance</Heading>
        <Surface padding="md">
          <DesktopEnvironmentDemo />
        </Surface>
      </Stack>
    </RootikProvider>
  );
};
DesktopEnvironment.storyName = "Desktop Environment Lab";
