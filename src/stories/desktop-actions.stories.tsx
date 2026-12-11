import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button, Heading, RootikProvider, Stack, Surface } from "../index";
import { DesktopActionsDemo } from "./desktop-actions-demo";
export const DesktopActions: Story = () => {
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
      <Stack style={{ maxWidth: "70em", marginInline: "auto" }}>
        <Stack direction="row" wrap>
          <Button onClick={() => setLight(!light)}>Theme</Button>
          <Button onClick={() => setMinimal(!minimal)}>Clarity</Button>
          <Button onClick={() => setLarge(!large)}>20px</Button>
        </Stack>
        <Heading level={2}>Desktop Actions</Heading>
        <Surface padding="md">
          <DesktopActionsDemo />
        </Surface>
      </Stack>
    </RootikProvider>
  );
};
DesktopActions.storyName = "Desktop Actions Lab";
