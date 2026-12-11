import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button, Heading, RootikProvider, Stack, Surface } from "../index";
import { DataWorkspaceDemo } from "./data-workspace-demo";
import { ExtendedFormsDemo } from "./extended-forms-demo";

function Lab({ forms = false }: { readonly forms?: boolean }) {
  const [light, setLight] = useState(false);
  const [minimal, setMinimal] = useState(false);
  const [large, setLarge] = useState(false);
  return (
    <RootikProvider
      mode={light ? "light" : "dark"}
      clarity={minimal ? "minimal" : "rich"}
      fontSize={large ? 20 : 13}
      style={{ minHeight: "100vh", padding: "var(--rk-space-4)" }}
    >
      <Stack gap={4} style={{ maxWidth: 1100, marginInline: "auto", minWidth: 0 }}>
        <Stack direction="row" wrap>
          <Button onClick={() => setLight(!light)}>Theme</Button>
          <Button onClick={() => setMinimal(!minimal)}>Clarity</Button>
          <Button onClick={() => setLarge(!large)}>20px</Button>
        </Stack>
        <Heading level={2}>{forms ? "Extended Forms" : "Data Workspace"}</Heading>
        <Surface border radius="none" padding="md">
          {forms ? <ExtendedFormsDemo /> : <DataWorkspaceDemo />}
        </Surface>
      </Stack>
    </RootikProvider>
  );
}
export const Workspace: Story = () => <Lab />;
export const ExtendedForms: Story = () => <Lab forms />;
Workspace.storyName = "Data Workspace Lab";
ExtendedForms.storyName = "Extended Forms Lab";
