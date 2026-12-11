export type SchemaValue = string | number | boolean | null;
export type SchemaValues = Readonly<Record<string, SchemaValue>>;
interface SchemaBase {
  readonly name: string;
  readonly label: string;
  readonly description?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
}
export interface SchemaTextField extends SchemaBase {
  readonly type: "text" | "email" | "url" | "password" | "textarea";
  readonly defaultValue?: string;
  readonly placeholder?: string;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly pattern?: string;
}
export interface SchemaNumberField extends SchemaBase {
  readonly type: "number";
  readonly defaultValue?: number | null;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
}
export interface SchemaCheckboxField extends SchemaBase {
  readonly type: "checkbox";
  readonly defaultValue?: boolean;
}
export interface SchemaSelectField extends SchemaBase {
  readonly type: "select";
  readonly defaultValue?: string;
  readonly placeholder?: string;
  readonly options: readonly {
    readonly value: string;
    readonly label: string;
    readonly disabled?: boolean;
  }[];
}
export type SchemaField = SchemaTextField | SchemaNumberField | SchemaCheckboxField | SchemaSelectField;
export function validSchema(fields: readonly SchemaField[]) {
  if (fields.length > 200) return false;
  const names = new Set<string>();
  for (const field of fields) {
    if (
      !field.name.trim() ||
      ["__proto__", "constructor", "prototype"].includes(field.name) ||
      names.has(field.name)
    )
      return false;
    names.add(field.name);
    if (
      field.type === "select" &&
      (field.options.length > 500 ||
        field.options.some((option) => !option.value) ||
        new Set(field.options.map((option) => option.value)).size !== field.options.length)
    )
      return false;
  }
  return true;
}
export function schemaValues(fields: readonly SchemaField[], input: SchemaValues): SchemaValues {
  return Object.fromEntries(
    fields.map((field) => {
      const raw = Object.hasOwn(input, field.name) ? input[field.name] : field.defaultValue;
      const value =
        field.type === "checkbox"
          ? raw === true
          : field.type === "number"
            ? typeof raw === "number" && Number.isFinite(raw)
              ? raw
              : null
            : field.type === "select"
              ? field.options.some((option) => option.value === raw)
                ? String(raw)
                : ""
              : typeof raw === "string"
                ? raw
                : "";
      return [field.name, value];
    }),
  );
}
