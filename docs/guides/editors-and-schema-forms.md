# Editors and schema forms

CodeEditor and SchemaForm are core exports using existing tokens and native form controls. They require no editor, parser or schema dependency.

## CodeEditor

```tsx
import { useState } from "react";
import { CodeEditor, Field } from "rootik";

export function ConfigurationEditor() {
  const [text, setText] = useState('{"host":"localhost"}');
  return <Field label="Configuration" description="JSON connection settings">{(binding) =>
    <CodeEditor {...binding} name="configuration" value={text} onValueChange={setText} rows={12} />
  }</Field>;
}
```

The ref, native attributes, style and className target the textarea; `wrapperClassName` targets the surrounding editor. `value/defaultValue/onValueChange` owns text, with native onChange/onKeyDown/onScroll preserved. Browser text editing, selection, IME, validation, disabled/readOnly, FormData and external form ownership remain native. Reset restores uncontrolled defaults after the browser's default action; controlled values and canceled resets remain accepted.

Line numbers are decorative and bounded to 5000 visible gutter entries. Scrolling the textarea synchronizes the gutter locally; long lines stay inside its native horizontal viewport. `lineNumbers={false}` removes it. No syntax highlighting, language server, history engine or virtualization is included. Native typing/undo remains available; optional programmatic indentation follows browser textarea behavior.

Tab navigates normally by default. `captureTab` opts into Tab indentation and Shift+Tab outdent of selected lines. `indent` supports two/four spaces or a tab. Ctrl+M toggles capture so keyboard users can leave the editor; linked `instructions` explains it. The handler ignores composition, modified editing shortcuts, readOnly and disabled controls. A controlled owner that rejects an indentation request keeps its accepted text and selection; stale requests cannot move a later caret.

## SchemaForm

```tsx
import { Button, SchemaForm, type SchemaField } from "rootik";

const fields: readonly SchemaField[] = [
  { name: "host", type: "text", label: "Host", defaultValue: "localhost", required: true },
  { name: "port", type: "number", label: "Port", defaultValue: 8080, min: 1, max: 65535 },
  { name: "route", type: "select", label: "Route", required: true,
    options: [{ value: "direct", label: "Direct" }, { value: "proxy", label: "Proxy" }] },
  { name: "enabled", type: "checkbox", label: "Enable connection", defaultValue: true },
];
export function ConnectionSchema() {
  return <SchemaForm fields={fields} onSubmitValues={(values) => console.log(values)}>
    <Button type="submit">Save</Button><Button type="reset">Reset</Button>
  </SchemaForm>;
}
```

SchemaForm is a real form; its ref/native attributes target that form. Children provide application actions. Flat fields support text/email/url/password/textarea, finite number/null, checkbox boolean and select string. Each field has a unique nonempty safe name, label, optional description, required/disabled and a typed defaultValue. Text fields accept native constraints/placeholder; number accepts min/max/numeric step; select takes unique nonempty option values and a placeholder. Fields cap at 200, options per select at 500. Duplicate/unsafe names, duplicate option values and oversized definitions show `invalidSchemaLabel` and block partial submission. Names are literal FormData keys, with no object-path parsing.

`value/defaultValue/onValueChange` owns a scalar record. Only known fields are projected into each change; missing properties use field defaults, invalid numbers become null, unknown select IDs become empty, and checkbox values are booleans. Data and schema are immutable inputs. Dynamic removal removes native controls and submission keys. Controlled rejection preserves accepted fields. Reset restores uncontrolled form/schema defaults without issuing user changes and respects preventDefault. `disabled` disables the field scope through native fieldset; action children remain available.

`errors` supplies synchronous field messages, rendered with Field ID references and native customValidity. Required/length/pattern/min/max/step remain browser validation. A required unavailable select cannot submit. `onSubmitValues` prevents navigation and receives known enabled canonical values after validity passes; disabled selected options are omitted too. Numbers are numbers/null and checkboxes are booleans in this callback. Native FormData uses ordinary HTML strings and omits unchecked checkboxes/disabled controls. Without onSubmitValues, native action/method submission remains available; native onSubmit can prevent it. The application owns async validation, requests and persistence. This is a typed field-description renderer, not arbitrary JSON Schema or a nested form engine.
