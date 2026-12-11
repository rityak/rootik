import { expect, type Page, test } from "@playwright/test";

const url = "/?scenario=color-controls";
const initial = "oklch(0.7 0.1 240 / 0.4)";
const inputOf = (page: Page) => page.getByRole("textbox", { name: /Accent color/i });
const pickerOf = (page: Page) => inputOf(page).locator("..").locator("..");
async function data(page: Page) {
  await page.getByRole("button", { name: "Submit colors", exact: true }).click();
  return JSON.parse(await page.getByLabel("Color form result").innerText()) as [string, string][];
}
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  page.on("console", (m) => {
    if (m.type() === "error") throw new Error(m.text());
  });
});
test("color form contains accepted color and palette ID without editor channels", async ({ page }) => {
  await page.goto(url);
  const result = await data(page);
  expect(result).toEqual([
    ["legendColor", initial],
    ["color", initial],
    ["preset", "blue"],
  ]);
});
test("hex alpha and strict RGB/OKLCH formats commit through the text editor", async ({ page }) => {
  await page.goto(url);
  const input = inputOf(page);
  for (const [draft, expected] of [
    ["#f008", / \/ 0\.533\)$/],
    ["rgba(255, 0, 0, 0.5)", / \/ 0\.5\)$/],
    ["rgb(100% 0% 0% / 25%)", / \/ 0\.25\)$/],
    ["oklch(50% 25% 1turn / 25%)", /^oklch\(0\.5 0\.1 0 \/ 0\.25\)$/],
    ["transparent", /^oklch\(0 0 0 \/ 0\)$/],
  ]) {
    await input.fill(String(draft));
    await input.press("Enter");
    await expect(input).toHaveValue(expected as RegExp);
    expect((await data(page)).find(([name]) => name === "color")?.[1]).toMatch(expected as RegExp);
  }
});
test("malformed color text never becomes the theme fallback or a submitted value", async ({ page }) => {
  await page.goto(url);
  const input = inputOf(page);
  const baseline = await data(page);
  for (const invalid of [
    "#12",
    "#12345",
    "rgb(1 2)",
    "rgb(1,2,3/0.4)",
    "oklch(1.2 0.1 0)",
    "rgba(0,0,0,2)",
    "oklch(0.5 0.1 0)trailing",
    "blue",
    "NaN",
    "rgb(1e309 0 0)",
  ]) {
    await input.fill(invalid);
    await input.press("Enter");
    await expect(input).toHaveValue(invalid);
    expect(await input.evaluate((node) => (node as HTMLInputElement).validity.valid)).toBe(false);
    await page.getByRole("button", { name: "Submit colors", exact: true }).click();
    await expect(input).toBeFocused();
    expect(JSON.parse(await page.getByLabel("Color form result").innerText())).toEqual(baseline);
    await input.press("Escape");
    await expect(input).toHaveValue(initial);
  }
});
test("native RGB chooser preserves the accepted alpha channel", async ({ page }) => {
  await page.goto(url);
  const picker = pickerOf(page);
  await picker.locator('input[type="color"]').fill("#00ff00");
  await expect(inputOf(page)).toHaveValue(/ \/ 0\.4\)$/);
  await expect(picker.getByRole("spinbutton", { name: /Opacity/i })).toHaveValue("40");
  expect((await data(page)).find(([name]) => name === "color")?.[1]).toMatch(/ \/ 0\.4\)$/);
});
test("channel editing and alpha slider use finite values with canonical precision", async ({ page }) => {
  await page.goto(url);
  const picker = pickerOf(page);
  await picker.getByRole("spinbutton", { name: /Lightness/i }).fill("75");
  await picker.getByRole("spinbutton", { name: /Chroma/i }).fill("0.2");
  await picker.getByRole("spinbutton", { name: /^Hue/i }).fill("360");
  await picker.getByRole("spinbutton", { name: /Opacity/i }).fill("50");
  await expect(inputOf(page)).toHaveValue("oklch(0.75 0.2 0 / 0.5)");
  const slider = picker.getByRole("slider", { name: "Opacity slider" });
  await slider.focus();
  await slider.press("End");
  await expect(inputOf(page)).toHaveValue("oklch(0.75 0.2 0)");
});
test("invalid channel draft blocks native submission and Escape restores accepted channels", async ({
  page,
}) => {
  await page.goto(url);
  const lightness = pickerOf(page).getByRole("spinbutton", { name: /Lightness/i });
  await lightness.fill("120");
  await page.getByRole("button", { name: "Submit colors", exact: true }).click();
  await expect(lightness).toBeFocused();
  await expect(inputOf(page)).toHaveValue(initial);
  await lightness.press("Escape");
  await expect(lightness).toHaveValue("70");
  expect(await data(page)).toContainEqual(["color", initial]);
});
test("controlled picker rejects changes once and invalid external data remains invalid", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Reject color changes: false" }).click();
  const input = page.getByRole("textbox", { name: /Controlled color/i });
  await input.fill("#ff0000");
  await input.press("Enter");
  await expect(input).toHaveValue(initial);
  await expect(page.getByLabel("Color change calls")).toHaveText("1");
  await page.getByRole("button", { name: "Invalid controlled color" }).click();
  expect(await input.evaluate((node) => (node as HTMLInputElement).validationMessage)).toBe(
    "Color channels must be finite",
  );
  expect(
    await input
      .locator("..")
      .locator("..")
      .evaluate((node) => node.innerHTML.includes("NaN")),
  ).toBe(false);
});
test("clear required color validates at the text input and native reset restores defaults", async ({
  page,
}) => {
  await page.goto(url);
  const input = inputOf(page);
  await pickerOf(page).getByRole("button", { name: "Clear color", exact: true }).click();
  await page.getByRole("button", { name: "Submit colors", exact: true }).click();
  await expect(input).toBeFocused();
  expect(await input.evaluate((node) => (node as HTMLInputElement).validity.valid)).toBe(false);
  await page.getByRole("button", { name: "Reset colors", exact: true }).click();
  await expect(input).toHaveValue(initial);
  await input.fill("#000");
  await input.press("Enter");
  await page.getByRole("button", { name: "Cancel color reset: false" }).click();
  await page.getByRole("button", { name: "Reset colors", exact: true }).click();
  await expect(input).toHaveValue("oklch(0 0 0)");
});
test("color fields honor native disabled fieldset and first legend exception", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Toggle colors disabled" }).click();
  await expect(inputOf(page)).toBeDisabled();
  await expect(page.getByRole("textbox", { name: "Legend color" })).toBeEnabled();
  expect(await data(page)).toEqual([["legendColor", initial]]);
});
test("palette radio keyboard skips invalid and disabled definitions and reset preserves names", async ({
  page,
}) => {
  await page.goto(url);
  const group = page.getByRole("radiogroup", { name: "Theme palette", exact: true });
  await expect(group.getByRole("radio", { name: "Bad definition", exact: true })).toBeDisabled();
  const blue = group.getByRole("radio", { name: "Blue", exact: true });
  await blue.focus();
  await blue.press("ArrowDown");
  const transparent = group.getByRole("radio", { name: "Transparent", exact: true });
  await expect(transparent).toBeChecked();
  expect(await data(page)).toContainEqual(["preset", "clear"]);
  await page.getByRole("button", { name: "Reset colors", exact: true }).click();
  await expect(blue).toBeChecked();
});
test("required empty palette stays invalid until an available swatch is chosen", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Submit loaded palette" }).click();
  const empty = page.getByRole("radio", { name: "No colors available", exact: true });
  await expect(empty).toBeFocused();
  await expect(page.getByLabel("Loaded palette result")).toHaveText("");
  await page.getByRole("button", { name: "Toggle loaded palette" }).click();
  const group = page.getByRole("radiogroup", { name: "Loaded palette", exact: true });
  await group.getByRole("radio", { name: "Blue", exact: true }).focus();
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Submit loaded palette" }).click();
  await expect(page.getByLabel("Loaded palette result")).toHaveText('[["loaded","blue"]]');
});
test("external color form owner and readonly controls preserve native behavior", async ({ page }) => {
  await page.goto(url);
  const input = page.getByRole("textbox", { name: "External color" });
  await input.fill("#fff");
  await input.press("Enter");
  await page.getByRole("button", { name: "Submit external color" }).click();
  await expect(page.getByLabel("Loaded palette result")).toHaveText('[["externalColor","oklch(1 0 0)"]]');
  await page.getByRole("button", { name: "Reset external color" }).click();
  await expect(input).toHaveValue(initial);
  const readonly = page.getByRole("textbox", { name: "Readonly color" });
  await expect(readonly).toHaveAttribute("readonly", "");
  await expect(readonly.locator("..").locator("..").locator('input[type="color"]')).toBeDisabled();
});
test("color draft Escape is local before the native dialog closes", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Open color dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Color dialog", exact: true });
  const input = dialog.getByRole("textbox", { name: "Dialog color", exact: true });
  await input.fill("broken");
  await input.press("Escape");
  await expect(input).toHaveValue(initial);
  await expect(dialog).toBeVisible();
  await input.press("Escape");
  await expect(dialog).toHaveCount(0);
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`color controls narrow ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(`${url}&mode=${mode}&clarity=${clarity}&font=20`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await inputOf(page).fill("oklch(0.6 0.1 20 / 0)");
      await inputOf(page).press("Enter");
      await expect(inputOf(page)).toHaveValue("oklch(0.6 0.1 20 / 0)");
    });

test("swatch option removal, disabled selection and duplicate IDs cannot satisfy required", async ({
  page,
}) => {
  await page.goto(url);
  for (const action of ["Remove selected swatch", "Disable all swatches", "Duplicate swatch IDs"]) {
    await page.getByRole("button", { name: action, exact: true }).click();
    const group = page.getByRole("radiogroup", { name: "Theme palette", exact: true });
    await page.getByRole("button", { name: "Submit colors", exact: true }).click();
    await expect(page.getByLabel("Color form result")).toHaveText("");
    expect(
      await group
        .locator('input[type="radio"]')
        .evaluateAll((nodes) => nodes.some((node) => !(node as HTMLInputElement).checkValidity())),
    ).toBe(true);
    if (action === "Duplicate swatch IDs")
      await expect(group.getByRole("alert")).toHaveText("Swatch IDs must be unique");
    await page.getByRole("button", { name: "Restore swatches", exact: true }).click();
    await expect(group.getByRole("radio", { name: "Blue", exact: true })).toBeChecked();
  }
  expect((await data(page)).at(-1)).toEqual(["preset", "blue"]);
});

test("controlled swatches restore accepted checked state when owner rejects", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Reject color changes: false", exact: true }).click();
  const group = page.getByRole("radiogroup", { name: "Preset editor", exact: true });
  await group.getByRole("radio", { name: "Amber", exact: true }).click();
  await expect(group.getByRole("radio", { name: "Sky", exact: true })).toBeChecked();
  await expect(group.getByRole("radio", { name: "Amber", exact: true })).not.toBeChecked();
  await expect(page.getByRole("textbox", { name: "Controlled color", exact: true })).toHaveValue(initial);
});

test("native reset keeps an invalid externally controlled color invalid", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Invalid controlled color", exact: true }).click();
  const input = page.getByRole("textbox", { name: "Invalid reset color", exact: true });
  expect(await input.evaluate((node) => (node as HTMLInputElement).validationMessage)).toBe(
    "Color channels must be finite",
  );
  await page.getByRole("button", { name: "Reset external color", exact: true }).click();
  await expect(input).toHaveValue("");
  expect(await input.evaluate((node) => (node as HTMLInputElement).validationMessage)).toBe(
    "Color channels must be finite",
  );
});
