import { useState } from "react";
import { Button, ColorPicker, ColorSwatches, type ColorValue, Field } from "rootik";

const initial: ColorValue = { l: 0.7, c: 0.1, h: 240, alpha: 0.4 };
export function ConsumerColorControls() {
  const [result, setResult] = useState("");
  return (
    <section aria-label="Installed color controls">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setResult(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Field label="Installed accent" required>
          {(binding) => <ColorPicker {...binding} name="accent" defaultValue={initial} required clearable />}
        </Field>
        <ColorSwatches
          name="theme"
          label="Installed palette"
          defaultValue="sky"
          required
          options={[
            { value: "sky", label: "Sky", color: initial },
            { value: "clear", label: "Clear", color: "transparent" },
          ]}
        />
        <Button type="submit">Submit installed colors</Button>
        <Button type="reset">Reset installed colors</Button>
        <output aria-label="Installed color result">{result}</output>
      </form>
    </section>
  );
}
