import { useState } from "react";
import {
  Button,
  Calendar,
  DatePicker,
  DateRange,
  Field,
  Fieldset,
  FileDrop,
  RangeSlider,
  Stack,
  TokenField,
} from "../index";
export function ExtendedFormsDemo() {
  const [disabled, setDisabled] = useState(false);
  const [cancelReset, setCancelReset] = useState(false);
  const [result, setResult] = useState("");
  return (
    <Stack gap={3}>
      <Stack direction="row" wrap>
        <Button onClick={() => setDisabled(!disabled)}>Toggle form disabled</Button>
        <Button onClick={() => setCancelReset(!cancelReset)}>Cancel reset: {String(cancelReset)}</Button>
      </Stack>
      <form
        id="extended-form"
        onReset={(event) => {
          if (cancelReset) event.preventDefault();
        }}
        onSubmit={(event) => {
          event.preventDefault();
          setResult(
            JSON.stringify(
              [...new FormData(event.currentTarget).entries()].map(([key, value]) => [
                key,
                typeof value === "string" ? value : value.name,
              ]),
            ),
          );
        }}
      >
        <Fieldset disabled={disabled} legend="Import settings">
          <Stack gap={4}>
            <Field label="Free tokens" required>
              {(field) => (
                <TokenField
                  {...field}
                  name="tag"
                  defaultValue={["tcp"]}
                  validateToken={(token) => (token.includes(" ") ? "Use a single word" : null)}
                />
              )}
            </Field>
            <Field label="Maintenance date">
              {(field) => (
                <DatePicker
                  {...field}
                  name="day"
                  referenceDate="2026-12-09"
                  defaultValue="2026-12-09"
                  min="2026-01-01"
                  max="2027-12-31"
                  clearable
                />
              )}
            </Field>
            <DateRange
              referenceDate="2026-12-09"
              startName="from"
              endName="to"
              label="Report period"
              defaultValue={{ start: "2026-12-01", end: "2026-12-31" }}
              presets={[
                { id: "week", label: "December week", value: { start: "2026-12-07", end: "2026-12-13" } },
              ]}
            />
            <RangeSlider
              label="CPU interval"
              lowerLabel="Minimum CPU"
              upperLabel="Maximum CPU"
              lowerName="low"
              upperName="high"
              min={0}
              max={100}
              step={0.5}
              defaultValue={[10, 80]}
            />
            <FileDrop
              name="config"
              label="Configuration file"
              accept=".json,application/json"
              maxSize={1024 * 1024}
            />
            <Stack direction="row" wrap>
              <Button type="submit" variant="primary">
                Submit extended form
              </Button>
              <Button type="reset">Reset extended form</Button>
            </Stack>
          </Stack>
        </Fieldset>
      </form>
      <output aria-label="Extended form result">{result}</output>
      <Calendar referenceDate="2024-02-29" defaultValue="2024-02-29" label="Inline calendar" />
    </Stack>
  );
}
