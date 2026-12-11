import { useState } from "react";
import {
  Button,
  CodeEditor,
  Field,
  Heading,
  type SchemaField,
  SchemaForm,
  type SchemaValues,
  Stack,
} from "../index";
export const connectionFields: readonly SchemaField[] = Object.freeze([
  { type: "text", name: "host", label: "Server host", defaultValue: "localhost", required: true },
  {
    type: "number",
    name: "port",
    label: "Server port",
    defaultValue: 8080,
    min: 1,
    max: 65535,
    required: true,
  },
  {
    type: "select",
    name: "route",
    label: "Server route",
    defaultValue: "direct",
    required: true,
    options: [
      { value: "direct", label: "Direct" },
      { value: "proxy", label: "Proxy" },
      { value: "old", label: "Unavailable", disabled: true },
    ],
  },
  { type: "checkbox", name: "enabled", label: "Enable connection", defaultValue: true },
  { type: "textarea", name: "notes", label: "Connection notes", defaultValue: "Ready" },
  { type: "text", name: "locked", label: "Locked field", defaultValue: "secret", disabled: true },
]);
export function EditorsDemo() {
  const [reject, setReject] = useState(false),
    [capture, setCapture] = useState(false),
    [disabled, setDisabled] = useState(false),
    [cancelReset, setCancelReset] = useState(false),
    [error, setError] = useState(false),
    [invalid, setInvalid] = useState(false),
    [removed, setRemoved] = useState(false),
    [text, setText] = useState("first\nsecond\nthird"),
    [values, setValues] = useState<SchemaValues>({}),
    [payload, setPayload] = useState(""),
    [native, setNative] = useState(""),
    [codePayload, setCodePayload] = useState("");
  const fields = invalid
    ? [...connectionFields, connectionFields[0]].filter((field): field is SchemaField => field !== undefined)
    : connectionFields.filter((field) => !(removed && field.name === "notes"));
  return (
    <Stack gap={4} style={{ minWidth: 0 }}>
      <Stack direction="row" wrap>
        <Button onClick={() => setCapture(!capture)}>Capture editor Tab</Button>
        <Button onClick={() => setReject(!reject)}>Reject editor changes</Button>
        <Button onClick={() => setDisabled(!disabled)}>Disable editors</Button>
        <Button onClick={() => setCancelReset(!cancelReset)}>Cancel editor reset</Button>
        <Button onClick={() => setError(!error)}>Toggle server error</Button>
        <Button onClick={() => setInvalid(!invalid)}>Invalid schema</Button>
        <Button onClick={() => setRemoved(!removed)}>Remove notes field</Button>
        <Button
          onClick={() => {
            setValues({ route: "missing" });
            setReject(true);
          }}
        >
          Unknown route value
        </Button>
      </Stack>
      <Heading level={3}>Code editing</Heading>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setCodePayload(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
        onReset={(event) => {
          if (cancelReset) event.preventDefault();
        }}
      >
        <Field label="Connection configuration">
          {(binding) => (
            <CodeEditor
              {...binding}
              name="config"
              value={text}
              onValueChange={(next) => {
                if (!reject) setText(next);
              }}
              captureTab={capture}
              disabled={disabled}
            />
          )}
        </Field>
        <Field label="Uncontrolled configuration">
          {(binding) => (
            <CodeEditor {...binding} name="draft" defaultValue="default text" disabled={disabled} />
          )}
        </Field>
        <Button type="submit">Submit configurations</Button>
        <Button type="reset">Reset configurations</Button>
      </form>
      <output aria-label="Configuration payload">{codePayload}</output>
      <Heading level={3}>Schema driven connection form</Heading>
      <SchemaForm
        fields={fields}
        value={reject ? values : undefined}
        onValueChange={(next) => {
          if (!reject) setValues(next);
        }}
        disabled={disabled}
        errors={error ? { host: "Server is unavailable" } : {}}
        onReset={(event) => {
          if (cancelReset) event.preventDefault();
        }}
        onSubmitValues={(next, event) => {
          setPayload(JSON.stringify(next));
          setNative(JSON.stringify([...new FormData(event.currentTarget).entries()]));
        }}
      >
        <Stack direction="row" wrap>
          <Button type="submit">Submit schema</Button>
          <Button type="reset">Reset schema</Button>
        </Stack>
      </SchemaForm>
      <output aria-label="Schema values payload">{payload}</output>
      <output aria-label="Schema native payload">{native}</output>
      <Button>After editors</Button>
    </Stack>
  );
}
