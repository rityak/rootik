import { useState } from "react";
import {
  Button,
  ColorPicker,
  ColorSwatches,
  type ColorValue,
  Field,
  Fieldset,
  Input,
  Modal,
  RootikProvider,
  Stack,
  Text,
} from "../index";

const initial: ColorValue = { l: 0.7, c: 0.1, h: 240, alpha: 0.4 };
const palette = [
  { value: "blue", label: "Blue", color: "#80aaff66" },
  { value: "bad", label: "Bad definition", color: "not-a-color" },
  { value: "locked", label: "Unavailable", color: "#ccaaff", disabled: true },
  { value: "clear", label: "Transparent", color: "transparent" },
  { value: "same", label: "Same blue", color: "#80aaff66" },
] as const;
const presets = [
  { value: "sky", label: "Sky", color: initial },
  { value: "amber", label: "Amber", color: { l: 0.8, c: 0.12, h: 80, alpha: 1 } },
  { value: "invisible", label: "Invisible", color: { l: 0.5, c: 0.1, h: 300, alpha: 0 } },
];
export function ColorControlsDemo({ legendControl = true }: { readonly legendControl?: boolean }) {
  const [submitted, setSubmitted] = useState("");
  const [disabled, setDisabled] = useState(false);
  const [cancelReset, setCancelReset] = useState(false);
  const [value, setValue] = useState<ColorValue | null>(initial);
  const [preset, setPreset] = useState("sky");
  const [reject, setReject] = useState(false);
  const [calls, setCalls] = useState(0);
  const [open, setOpen] = useState(false);
  const [empty, setEmpty] = useState(true);
  const [emptyResult, setEmptyResult] = useState("");
  const [paletteMode, setPaletteMode] = useState("normal");
  const choices =
    paletteMode === "duplicate"
      ? [palette[0], palette[0]]
      : paletteMode === "disabled"
        ? palette.map((row) => ({ ...row, disabled: true }))
        : paletteMode === "removed"
          ? palette.filter((row) => row.value !== "blue")
          : palette;
  return (
    <Stack gap={4}>
      <form
        id="color-demo-form"
        onReset={(event) => {
          if (cancelReset) event.preventDefault();
        }}
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Fieldset
          legend={
            legendControl ? (
              <Stack>
                <Text>Appearance</Text>
                <ColorPicker aria-label="Legend color" name="legendColor" defaultValue={initial} />
              </Stack>
            ) : (
              "Appearance"
            )
          }
          disabled={disabled}
        >
          <Field label="Accent color" required>
            {(binding) => <ColorPicker {...binding} name="color" defaultValue={initial} required clearable />}
          </Field>
          <ColorSwatches name="preset" label="Theme palette" options={choices} defaultValue="blue" required />
        </Fieldset>
        <Stack direction="row" wrap>
          <Button type="submit">Submit colors</Button>
          <Button type="reset">Reset colors</Button>
          <Button onClick={() => setDisabled(!disabled)}>Toggle colors disabled</Button>
          <Button onClick={() => setCancelReset(!cancelReset)}>
            Cancel color reset: {String(cancelReset)}
          </Button>
          <Button onClick={() => setPaletteMode("duplicate")}>Duplicate swatch IDs</Button>
          <Button onClick={() => setPaletteMode("disabled")}>Disable all swatches</Button>
          <Button onClick={() => setPaletteMode("removed")}>Remove selected swatch</Button>
          <Button onClick={() => setPaletteMode("normal")}>Restore swatches</Button>
        </Stack>
        <output aria-label="Color form result">{submitted}</output>
      </form>
      <Field label="Controlled color">
        {(binding) => (
          <ColorPicker
            {...binding}
            value={value}
            onValueChange={(next) => {
              setCalls((n) => n + 1);
              if (!reject) setValue(next);
            }}
            clearable
          />
        )}
      </Field>
      <ColorSwatches
        label="Preset editor"
        name="editor-preset"
        options={presets}
        value={preset}
        onValueChange={(next) => {
          if (!reject) {
            setPreset(next);
            setValue(presets.find((item) => item.value === next)?.color ?? null);
          }
        }}
      />
      <Stack direction="row" wrap>
        <Button onClick={() => setReject(!reject)}>Reject color changes: {String(reject)}</Button>
        <Button onClick={() => setValue({ l: Number.NaN, c: 0, h: 0, alpha: 1 })}>
          Invalid controlled color
        </Button>
        <Button onClick={() => setValue(null)}>Empty controlled color</Button>
      </Stack>
      <output aria-label="Color change calls">{calls}</output>
      <output aria-label="Controlled color value">{JSON.stringify(value)}</output>
      <form
        id="empty-palette-form"
        onSubmit={(event) => {
          event.preventDefault();
          setEmptyResult(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <ColorSwatches label="Loaded palette" name="loaded" options={empty ? [] : palette} required />
        <Button onClick={() => setEmpty(!empty)}>Toggle loaded palette</Button>
        <Button type="submit">Submit loaded palette</Button>
        <output aria-label="Loaded palette result">{emptyResult}</output>
      </form>
      <form
        id="external-color-form"
        onSubmit={(event) => {
          event.preventDefault();
          setEmptyResult(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Button type="submit">Submit external color</Button>
        <Button type="reset">Reset external color</Button>
      </form>
      <ColorPicker
        form="external-color-form"
        name="externalColor"
        aria-label="External color"
        defaultValue={initial}
      />
      <ColorPicker form="external-color-form" aria-label="Invalid reset color" value={value} />
      <ColorPicker aria-label="Readonly color" defaultValue={initial} readOnly />
      <Button onClick={() => setOpen(true)}>Open color dialog</Button>
      <Modal open={open} onOpenChange={setOpen} title="Color dialog">
        <RootikProvider mode="dark" clarity="minimal">
          <ColorPicker aria-label="Dialog color" defaultValue={initial} clearable />
          <Input aria-label="After dialog color" />
        </RootikProvider>
      </Modal>
    </Stack>
  );
}
