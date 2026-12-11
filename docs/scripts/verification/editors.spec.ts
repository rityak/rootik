import { expect, test } from "@playwright/test";
import { type SchemaField, schemaValues, validSchema } from "../../../src/editors/schema-model";

test.beforeEach(async ({ page }) => {
  await page.goto("/?scenario=editors");
});
test("editor retains native text entry, default Tab navigation and form serialization", async ({ page }) => {
  const editor = page.getByRole("textbox", { name: "Connection configuration", exact: true });
  await editor.fill('{"host":"north"}');
  await editor.press("Tab");
  await expect(editor).not.toBeFocused();
  await page.getByRole("button", { name: "Submit configurations", exact: true }).click();
  await expect(page.getByLabel("Configuration payload", { exact: true })).toContainText("north");
  await expect(editor.locator("..").locator(".rk-code-editor-gutter")).toHaveText("1");
});
test("opt-in indentation preserves selection, outdents all selected lines and has a keyboard exit", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Capture editor Tab" }).click();
  const editor = page.getByRole("textbox", { name: "Connection configuration", exact: true });
  await editor.focus();
  await editor.evaluate((input: HTMLTextAreaElement) => input.setSelectionRange(0, 12));
  await editor.press("Tab");
  await expect(editor).toHaveValue("  first\n  second\nthird");
  await editor.press("Shift+Tab");
  await expect(editor).toHaveValue("first\nsecond\nthird");
  await editor.press("Control+m");
  await editor.press("Tab");
  await expect(editor).not.toBeFocused();
});
test("editor indentation at an empty first line and controlled rejection preserve accepted text", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Capture editor Tab" }).click();
  const editor = page.getByRole("textbox", { name: "Connection configuration", exact: true });
  await editor.fill("\nnext");
  await editor.evaluate((input: HTMLTextAreaElement) => input.setSelectionRange(0, 1));
  await editor.press("Tab");
  await expect(editor).toHaveValue("  \nnext");
  await page.getByRole("button", { name: "Reject editor changes" }).click();
  await editor.fill("rejected");
  await expect(editor).toHaveValue("  \nnext");
});
test("native textarea reset preserves controlled ownership, restores defaults and respects cancellation", async ({
  page,
}) => {
  const editor = page.getByRole("textbox", { name: "Uncontrolled configuration", exact: true });
  await editor.fill("edited");
  await page.getByRole("button", { name: "Reset configurations" }).click();
  await expect(editor).toHaveValue("default text");
  await editor.fill("kept");
  await page.getByRole("button", { name: "Cancel editor reset" }).click();
  await page.getByRole("button", { name: "Reset configurations" }).click();
  await expect(editor).toHaveValue("kept");
});
test("schema native controls serialize canonical typed values and omit disabled fields", async ({ page }) => {
  await page.getByRole("textbox", { name: "Server host", exact: true }).fill("north");
  await page.getByRole("spinbutton", { name: "Server port", exact: true }).fill("9000");
  await page.getByRole("combobox", { name: "Server route", exact: true }).selectOption("proxy");
  const enabled = page.getByRole("checkbox", { name: "Enable connection", exact: true });
  await enabled.focus();
  await enabled.press("Space");
  await page.getByRole("button", { name: "Submit schema" }).click();
  await expect(page.getByLabel("Schema values payload", { exact: true })).toHaveText(
    '{"host":"north","port":9000,"route":"proxy","enabled":false,"notes":"Ready"}',
  );
  const native = await page.getByLabel("Schema native payload", { exact: true }).innerText();
  expect(native).not.toContain("locked");
  expect(native).not.toContain("enabled");
  expect(native).toContain('["port","9000"]');
});
test("schema required and external error validity block submission and clear when errors resolve", async ({
  page,
}) => {
  const host = page.getByRole("textbox", { name: "Server host", exact: true });
  await host.fill("");
  await page.getByRole("button", { name: "Submit schema" }).click();
  await expect(host).toBeFocused();
  await expect(page.getByLabel("Schema values payload", { exact: true })).toBeEmpty();
  await host.fill("localhost");
  await page.getByRole("button", { name: "Toggle server error" }).click();
  await expect(host).toHaveAttribute("aria-invalid", "true");
  expect(await host.evaluate((input: HTMLInputElement) => input.validationMessage)).toBe(
    "Server is unavailable",
  );
  await page.getByRole("button", { name: "Submit schema" }).click();
  await expect(page.getByLabel("Schema values payload", { exact: true })).toBeEmpty();
  await page.getByRole("button", { name: "Toggle server error" }).click();
  await page.getByRole("button", { name: "Submit schema" }).click();
  await expect(page.getByLabel("Schema values payload", { exact: true })).toContainText("localhost");
});
test("schema reset uses schema defaults, disabled scope and dynamic field removal follow native data", async ({
  page,
}) => {
  const host = page.getByRole("textbox", { name: "Server host", exact: true });
  await host.fill("edited");
  await page.getByRole("button", { name: "Reset schema" }).click();
  await expect(host).toHaveValue("localhost");
  await page.getByRole("button", { name: "Remove notes field" }).click();
  await page.getByRole("button", { name: "Submit schema" }).click();
  await expect(page.getByLabel("Schema values payload", { exact: true })).not.toContainText("notes");
  await page.getByRole("button", { name: "Disable editors" }).click();
  await expect(host).toBeDisabled();
  await page.getByRole("button", { name: "Submit schema" }).click();
  await expect(page.getByLabel("Schema values payload", { exact: true })).toHaveText("{}");
});
test("schema rejects unknown accepted options and controlled edits without changing native displayed value", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Unknown route value" }).click();
  const route = page.getByRole("combobox", { name: "Server route", exact: true });
  await expect(route).toHaveValue("");
  await route.selectOption("proxy");
  await expect(route).toHaveValue("");
  await page.getByRole("button", { name: "Submit schema" }).click();
  await expect(page.getByLabel("Schema values payload", { exact: true })).toBeEmpty();
});
test("schema model bounds materialization, protects literal names and projects immutable scalar data", () => {
  const field = { name: "host", label: "Host", type: "text" } as const;
  expect(validSchema([field, field])).toBe(false);
  expect(validSchema(Array.from({ length: 201 }, (_, index) => ({ ...field, name: String(index) })))).toBe(
    false,
  );
  expect(validSchema([{ ...field, name: "__proto__" }])).toBe(false);
  expect(
    validSchema([
      {
        name: "mode",
        label: "Mode",
        type: "select",
        options: [
          { value: "a", label: "A" },
          { value: "a", label: "Duplicate" },
        ],
      },
    ]),
  ).toBe(false);
  const fields: readonly SchemaField[] = [
    { type: "number", name: "port", label: "Port" },
    { type: "checkbox", name: "enabled", label: "Enabled" },
  ];
  const values = Object.freeze({ port: Infinity, enabled: true, extra: "ignored" });
  expect(schemaValues(fields, values)).toEqual({ port: null, enabled: true });
  expect(values.port).toBe(Infinity);
});
test("editor scroll synchronizes a bounded gutter and readonly indentation leaves native navigation", async ({
  page,
}) => {
  const editor = page.getByRole("textbox", { name: "Connection configuration", exact: true });
  // Keep the stress payload inside the browser instead of a 6000-line protocol call log.
  await editor.evaluate((node: HTMLTextAreaElement) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
    setter?.call(node, "line\n".repeat(6000));
    node.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await expect
    .poll(() =>
      editor
        .locator("..")
        .locator(".rk-code-editor-gutter")
        .evaluate((node) => (node.textContent ?? "").split("\n").length),
    )
    .toBe(5000);
  expect(await editor.locator("..").evaluate((node) => node.clientHeight)).toBeLessThan(400);
  await editor.evaluate((node: HTMLTextAreaElement) => {
    node.scrollTop = 500;
  });
  await expect
    .poll(() =>
      editor
        .locator("..")
        .locator(".rk-code-editor-gutter")
        .evaluate((node) => node.scrollTop),
    )
    .toBe(500);
  await page.getByRole("button", { name: "Capture editor Tab" }).click();
  await editor.evaluate((node: HTMLTextAreaElement) => {
    node.readOnly = true;
  });
  await editor.focus();
  await editor.press("Tab");
  await expect(editor).not.toBeFocused();
});
test("invalid schema is explicit and cannot submit a partial form", async ({ page }) => {
  await page.getByRole("button", { name: "Invalid schema" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Server host", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Submit schema" }).click();
  await expect(page.getByLabel("Schema values payload", { exact: true })).toBeEmpty();
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`editor narrow large type ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 });
      await page.goto(`/?scenario=editors&mode=${mode}&clarity=${clarity}&font=20`);
      await page
        .getByRole("textbox", { name: "Connection configuration", exact: true })
        .fill("a very long code line ".repeat(100));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    });
