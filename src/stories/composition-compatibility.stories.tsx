import type { Story } from "@ladle/react";
import { useState } from "react";
import { Button, Field, Heading, Input, RootikProvider, Select, Stack, Text } from "../index";
import { CompositionCompatibilityDemo } from "./composition-compatibility-demo";

export const CompositionCompatibility: Story = () => {
  const [mode, setMode] = useState<"dark" | "light">("dark"),
    [minimal, setMinimal] = useState(false),
    [font, setFont] = useState(13),
    [density, setDensity] = useState<"compact" | "default" | "comfortable">("default"),
    [width, setWidth] = useState("100%"),
    [rtl, setRtl] = useState(false),
    [flush, setFlush] = useState(false);
  return (
    <RootikProvider
      mode={mode}
      clarity={minimal ? "minimal" : "rich"}
      fontSize={font}
      density={density}
      dir={rtl ? "rtl" : "ltr"}
      style={{ minHeight: "100vh", padding: "1em" }}
    >
      <Stack gap={3}>
        <Heading level={2}>Совместимость композиций</Heading>
        <Text tone="secondary">
          Действия, поля и контент в разных контейнерах. Ширина меняет сам контейнер, а не только окно.
        </Text>
        <Stack direction="row" wrap gap={2}>
          <Button onClick={() => setMode(mode === "dark" ? "light" : "dark")}>{mode}</Button>
          <Button onClick={() => setMinimal(!minimal)}>{minimal ? "minimal" : "rich"}</Button>
          <Button onClick={() => setRtl(!rtl)}>{rtl ? "RTL" : "LTR"}</Button>
          <Button onClick={() => setFlush(!flush)}>{flush ? "flush" : "framed"}</Button>
          <Field label="Размер текста">
            <Select
              aria-label="Размер текста"
              value={font}
              onChange={(event) => setFont(Number(event.currentTarget.value))}
            >
              <option value={13}>13px</option>
              <option value={20}>20px</option>
              <option value={26}>26px</option>
            </Select>
          </Field>
          <Field label="Плотность">
            <Select
              aria-label="Плотность"
              value={density}
              onChange={(event) => setDensity(event.currentTarget.value as typeof density)}
            >
              <option>compact</option>
              <option>default</option>
              <option>comfortable</option>
            </Select>
          </Field>
          <Field label="Ширина контейнера">
            <Input
              aria-label="Ширина контейнера"
              value={width}
              onChange={(event) => setWidth(event.currentTarget.value)}
              placeholder="100%, 360px, 280px"
            />
          </Field>
        </Stack>
        <div style={{ width, maxWidth: "100%", minWidth: 0 }}>
          <CompositionCompatibilityDemo chrome={flush ? "flush" : "framed"} />
        </div>
      </Stack>
    </RootikProvider>
  );
};
CompositionCompatibility.storyName = "Composition Compatibility Lab";
