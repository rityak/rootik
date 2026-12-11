import { useState } from "react";
import { Button, CodeEditor, Field, SchemaForm } from "rootik";
export function ConsumerEditors() {
  const [payload, setPayload] = useState("");
  return (
    <section aria-label="Installed editors">
      <form>
        <Field label="Installed code editor">
          {(binding) => (
            <CodeEditor {...binding} name="config" defaultValue={"line one\nline two"} captureTab />
          )}
        </Field>
        <Button type="reset">Installed editor reset</Button>
      </form>
      <SchemaForm
        fields={[
          {
            name: "host",
            label: "Installed schema host",
            type: "text",
            defaultValue: "localhost",
            required: true,
          },
          { name: "port", label: "Installed schema port", type: "number", defaultValue: 8080 },
          { name: "enabled", label: "Installed schema enabled", type: "checkbox", defaultValue: true },
        ]}
        onSubmitValues={(next) => setPayload(JSON.stringify(next))}
      >
        <Button type="submit">Installed schema save</Button>
      </SchemaForm>
      <output aria-label="Installed schema payload">{payload}</output>
    </section>
  );
}
