import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/?scenario=media");
});
test("avatars expose names, Unicode initials and a truthful overflow count", async ({ page }) => {
  await expect(page.getByTestId("media-avatar")).toHaveAccessibleName("Анна Ёлкина");
  await expect(page.getByTestId("media-avatar")).toHaveText("АЁ");
  const group = page.getByRole("list", { name: "Route maintainers" });
  await expect(group.getByRole("listitem")).toHaveCount(3);
  await expect(group.getByRole("img", { name: "2 more people" })).toBeVisible();
});
test("failed images retain labels and replacing the source restores the image", async ({ page }) => {
  const thumbnail = page.getByTestId("media-thumbnail");
  await expect(thumbnail.getByRole("img", { name: "Route preview" })).toHaveClass("rk-media-fallback");
  await page.getByRole("button", { name: "Replace image source" }).click();
  await expect(thumbnail.locator("img")).toHaveCount(1);
  await expect
    .poll(() =>
      thumbnail
        .locator("img")
        .evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
    )
    .toBe(true);
  await expect(page.getByTestId("media-avatar").locator("img")).toHaveCount(1);
});
test("grid native selection opens a local dialog and restores trigger focus on Escape", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "South mountains", exact: true });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Route photographs" });
  await expect(dialog.getByRole("img", { name: "South mountains", exact: true })).toBeVisible();
  await expect(page.getByLabel("Selected media", { exact: true })).toHaveText("south");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
test("lightbox keyboard skips disabled data and dynamic removal keeps an existing view", async ({ page }) => {
  await page.getByRole("button", { name: "Open viewer", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("status")).toHaveText("2 / 3");
  await dialog.getByRole("button", { name: "Remove South inside viewer" }).click();
  await expect(dialog.getByRole("status")).toHaveText("1 / 2");
  await expect(dialog.getByRole("img", { name: "North mountains", exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Next image" }).click();
  await expect(dialog.getByRole("img", { name: "East mountains", exact: true })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Next image" })).toBeDisabled();
});
test("controlled media rejection leaves the accepted image and reports the requested ID", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Reject changes" }).click();
  await page.getByRole("button", { name: "Open viewer", exact: true }).click();
  await page.getByRole("button", { name: "Next image" }).click();
  await expect(page.getByLabel("Selected media", { exact: true })).toHaveText("north");
  await expect(page.getByRole("dialog").getByRole("status")).toHaveText("1 / 3");
  await expect(page.getByLabel("Media requests", { exact: true })).toHaveText("1");
});
test("PIN normalizes pasted text once, validates full length and serializes one native value", async ({
  page,
}) => {
  const pin = page.getByRole("textbox", { name: "Connection code", exact: true });
  await expect(pin).toHaveAttribute("autocomplete", "one-time-code");
  await expect.poll(() => pin.evaluate((input: HTMLInputElement) => input.validity.valid)).toBe(false);
  await pin.fill("123-456 789");
  await expect(pin).toHaveValue("123456");
  await expect(page.getByLabel("Code completions", { exact: true })).toHaveText("1");
  await page.getByRole("textbox", { name: "Recovery code" }).fill("a-b c4");
  await page.getByRole("textbox", { name: "Controlled code" }).fill("9876");
  await page.getByRole("button", { name: "Submit codes" }).click();
  await expect(page.getByLabel("Media form payload", { exact: true })).toContainText('["pin","123456"]');
  await expect(page.getByLabel("Media form payload", { exact: true })).toContainText('["recovery","ABC4"]');
  await expect(page.getByLabel("Media form payload", { exact: true })).toContainText('["external","9999"]');
});
test("PIN native reset restores defaults without completion callbacks, controlled values remain accepted", async ({
  page,
}) => {
  await page.getByRole("textbox", { name: "Connection code", exact: true }).fill("123456");
  await page.getByRole("textbox", { name: "Controlled code" }).fill("9876");
  await expect(page.getByLabel("Code completions", { exact: true })).toHaveText("2");
  await page.getByRole("textbox", { name: "External code" }).fill("8888");
  await page.getByRole("button", { name: "Reset codes" }).click();
  await expect(page.getByRole("textbox", { name: "Connection code", exact: true })).toHaveValue("12");
  await expect(page.getByRole("textbox", { name: "Controlled code" })).toHaveValue("9876");
  await expect(page.getByRole("textbox", { name: "External code" })).toHaveValue("9999");
  await expect(page.getByLabel("Code completions", { exact: true })).toHaveText("2");
});
test("cancelled reset and native fieldset disabling preserve code ownership", async ({ page }) => {
  const pin = page.getByRole("textbox", { name: "Connection code", exact: true });
  await pin.fill("123456");
  await page.getByRole("button", { name: "Cancel reset", exact: true }).click();
  await page.getByRole("button", { name: "Reset codes" }).click();
  await expect(pin).toHaveValue("123456");
  await page.getByRole("button", { name: "Disable codes" }).click();
  await expect(pin).toBeDisabled();
  expect(
    await pin.evaluate((input: HTMLInputElement) => [...new FormData(input.form ?? undefined).keys()]),
  ).toEqual(["external"]);
});
test("controlled PIN rejection emits no completion and retains canonical accepted input", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Reject changes" }).click();
  const input = page.getByRole("textbox", { name: "Controlled code" });
  await input.fill("9876");
  await expect(input).toHaveValue("12");
  await expect(page.getByLabel("Code completions", { exact: true })).toHaveText("0");
});
test("PIN composition commits only at composition end", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Controlled code" });
  await input.dispatchEvent("compositionstart");
  await input.evaluate((node: HTMLInputElement) => {
    node.value = "1234";
    node.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true, data: "1234" }));
  });
  await expect(page.getByLabel("Code completions", { exact: true })).toHaveText("0");
  await input.dispatchEvent("compositionend");
  await expect(input).toHaveValue("1234");
  await expect(page.getByLabel("Code completions", { exact: true })).toHaveText("1");
});
test("QR remains a bounded static image with opaque scan contrast and original Unicode text", async ({
  page,
}) => {
  const qr = page.getByTestId("media-qr");
  await expect(qr).toHaveAccessibleName("Connection QR");
  await expect(qr.locator("desc")).toHaveText("rootik://connect/Привет 🌍");
  expect(await qr.locator(".rk-qr-paper").evaluate((node) => getComputedStyle(node).fill)).toBe(
    "rgb(255, 255, 255)",
  );
  await page.getByRole("textbox", { name: "QR payload" }).fill("x".repeat(271));
  await expect(qr).toHaveAttribute("data-rk-invalid", "true");
  await expect(qr.locator("path")).toHaveCount(0);
  await page.getByRole("textbox", { name: "QR payload" }).fill("hello");
  await expect(qr).not.toHaveAttribute("data-rk-invalid");
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`media narrow/large type ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/?scenario=media&mode=${mode}&clarity=${clarity}&font=20`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await page.getByRole("button", { name: "Open viewer", exact: true }).click();
      await expect(page.getByRole("dialog").getByRole("button", { name: "Next image" })).toBeInViewport();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("button", { name: "Open viewer", exact: true })).toBeFocused();
    });
