import { expect, test } from "@playwright/test";

const url = "/?scenario=desktop-actions";
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  page.on("console", (message) => {
    if (message.type() === "error") throw new Error(message.text());
  });
});
test("menu keyboard entry, own-level roving and typeahead skip disabled items", async ({ page }) => {
  await page.goto(url);
  const trigger = page.getByRole("button", { name: "Resource menu", exact: true });
  await trigger.focus();
  await trigger.press("ArrowUp");
  await expect(page.getByRole("menuitem", { name: "Archive resource" })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(page.getByRole("menuitem", { name: "Open resource", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Move resource" })).toBeFocused();
  await page.keyboard.press("a");
  await expect(page.getByRole("menuitem", { name: "Archive resource" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});
test("deep submenu Escape restores each trigger and selection closes the whole branch", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Resource menu", exact: true }).click();
  const move = page.getByRole("menuitem", { name: "Move resource" });
  await move.focus();
  await move.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "East", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "North", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: "Other regions" })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(move).toBeFocused();
  await move.press("ArrowRight");
  await page.getByRole("menuitem", { name: "East", exact: true }).click();
  await expect(page.getByLabel("Selected action")).toHaveText("Moved east");
  await expect(page.getByRole("menu")).toHaveCount(0);
});
test("hover submenus survive the pointer gap and siblings switch without accumulating layers", async ({
  page,
}) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Resource menu", exact: true }).click();
  await page.getByRole("menuitem", { name: "Move resource" }).hover();
  const east = page.getByRole("menuitem", { name: "East", exact: true });
  await expect(east).toBeVisible();
  await east.hover();
  await expect(east).toBeVisible();
  await page.getByRole("menuitem", { name: "Export resource" }).hover();
  await expect(east).toHaveCount(0);
  await expect(page.getByRole("menuitem", { name: "JSON", exact: true })).toBeVisible();
  await page.getByRole("menuitem", { name: "JSON", exact: true }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
});
test("radio items have one checked owner and emit one change", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Resource menu", exact: true }).click();
  await expect(page.getByRole("menuitemradio", { name: "By name" })).toHaveAttribute("aria-checked", "true");
  const load = page.getByRole("menuitemradio", { name: "By load" });
  await load.click();
  await expect(load).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("menuitemradio", { name: "By name" })).toHaveAttribute("aria-checked", "false");
  await load.click();
  await expect(page.getByLabel("Sort calls")).toHaveText("1");
  await expect(page.getByRole("menuitemradio", { name: "Locked sort" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Default radio menu" }).click();
  await page.getByRole("menuitemradio", { name: "Comfortable" }).click();
  await expect(page.getByRole("menuitemradio", { name: "Compact", exact: true })).toHaveAttribute(
    "aria-checked",
    "false",
  );
});
test("context pointer menu clamps near the viewport and an inside-region outside click dismisses", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(url);
  const region = page.getByRole("region", { name: "Resource region", exact: true });
  await region.evaluate((node) =>
    node.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 359, clientY: 799 }),
    ),
  );
  const menu = page.getByRole("menu", { name: "Resource context", exact: true });
  await expect(menu).toBeVisible();
  await expect(menu.locator("..")).toHaveAttribute("data-rk-ready", "true");
  const box = await menu.locator("..").boundingBox();
  if (!box) throw new Error("Missing menu bounds");
  expect(box.x).toBeGreaterThanOrEqual(8);
  expect(box.x + box.width).toBeLessThanOrEqual(352);
  expect(box.y + box.height).toBeLessThanOrEqual(793); // The shared positioner rounds pixel coordinates.
  await region.click();
  await expect(menu).toHaveCount(0);
  await expect(region).toBeFocused();
});
test("context keyboard entry returns focus and disabled context preserves native event", async ({ page }) => {
  await page.goto(url);
  const region = page.getByRole("region", { name: "Resource region", exact: true });
  await region.focus();
  await region.press("Shift+F10");
  await expect(page.getByRole("menuitem", { name: "Open resource", exact: true })).toBeFocused();
  const contextId = await region.getAttribute("aria-controls");
  expect(
    await page.evaluate((id) => document.getElementById(id ?? "")?.getAttribute("role"), contextId),
  ).toBe("menu");
  expect(
    await page.locator("[id]").evaluateAll((nodes) => {
      const ids = nodes.map((node) => node.id);
      return new Set(ids).size === ids.length;
    }),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(region).toBeFocused();
  await page.getByRole("button", { name: "Toggle tool disabled" }).click();
  expect(
    await region.evaluate((node) => {
      const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
      node.dispatchEvent(event);
      return event.defaultPrevented;
    }),
  ).toBe(false);
  await expect(page.getByRole("menu")).toHaveCount(0);
});
test("controlled menu owner can reject open requests", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Controlled rejection: false" }).click();
  await page.getByRole("button", { name: "Controlled menu", exact: true }).click();
  await expect(page.getByLabel("Selected action")).toHaveText("Open requested");
  await expect(page.getByRole("menuitem", { name: "Controlled item" })).toHaveCount(0);
});
test("menubar uses one tab stop, switches roots and closes on selection", async ({ page }) => {
  await page.goto(url);
  const bar = page.getByRole("menubar", { name: "Workspace menu" });
  expect(await bar.locator('[tabindex="0"]').count()).toBe(1);
  const file = bar.getByRole("menuitem", { name: "File", exact: true });
  await file.focus();
  await file.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Open resource", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "Undo", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "Zoom in" })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await page.getByRole("menuitem", { name: "Undo", exact: true }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(bar.getByRole("menuitem", { name: "Edit", exact: true })).toBeFocused();
});
test("menubar hover switching and Tab exit close all menus", async ({ page }) => {
  await page.goto(url);
  const bar = page.getByRole("menubar", { name: "Workspace menu" });
  await bar.getByRole("menuitem", { name: "File", exact: true }).click();
  await bar.getByRole("menuitem", { name: "View", exact: true }).hover();
  await expect(page.getByRole("menuitem", { name: "Zoom in" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Refresh resources" })).toBeFocused();
});
test("Toolbar roves, retains native text keys and repairs disabled/removed controls", async ({ page }) => {
  await page.goto(url);
  const bar = page.getByRole("toolbar", { name: "Resource tools" });
  expect(await bar.locator('[tabindex="0"]').count()).toBe(1);
  const first = bar.getByRole("button", { name: "Refresh resources" });
  await first.focus();
  await first.press("ArrowRight");
  await expect(bar.getByRole("button", { name: "Pin resource" })).toBeFocused();
  await page
    .getByRole("button", { name: "Toggle tool removed" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(first).toBeFocused();
  await first.press("End");
  const input = bar.getByRole("textbox");
  await expect(input).toBeFocused();
  await input.press("ArrowLeft");
  await expect(input).toBeFocused();
  await page.getByRole("button", { name: "Toggle tool removed" }).click();
  await page.getByRole("button", { name: "Toggle tool disabled" }).click();
  await first.focus();
  await first.press("ArrowRight");
  await expect(bar.getByRole("button", { name: "Inspect resource" })).toBeFocused();
});
test("vertical and RTL toolbar reserve the correct axes", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Toggle RTL", exact: true }).click();
  const first = page.getByRole("button", { name: "Refresh resources" });
  await first.focus();
  await first.press("ArrowLeft");
  await expect(page.getByRole("button", { name: "Pin resource" })).toBeFocused();
  await page.getByRole("button", { name: "Toggle vertical" }).click();
  await first.focus();
  await first.press("ArrowDown");
  await expect(page.getByRole("button", { name: "Pin resource" })).toBeFocused();
});
test("context submenus stay in a native dialog and inherit the nested provider", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Open action dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Resource dialog", exact: true });
  const region = dialog.getByRole("region", { name: "Dialog region" });
  await region.focus();
  await region.press("Shift+F10");
  const popup = dialog.getByRole("menu", { name: "Dialog context" });
  await expect(popup).toBeVisible();
  expect(await popup.evaluate((node) => node.closest(".rk-root")?.getAttribute("data-rk-clarity"))).toBe(
    "minimal",
  );
  await page.getByRole("menuitem", { name: "Move resource" }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(popup).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(region).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`desktop actions narrow ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(`${url}&mode=${mode}&clarity=${clarity}&font=20`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.getByRole("button", { name: "Resource menu", exact: true }).click();
      await page.getByRole("menuitem", { name: "Move resource" }).hover();
      const popup = page.getByRole("menu", { name: "Move resource", exact: true });
      await expect(popup).toBeVisible();
      const box = await popup.locator("..").boundingBox();
      if (!box) throw new Error("No popup");
      expect(box.x).toBeGreaterThanOrEqual(8);
      expect(box.x + box.width).toBeLessThanOrEqual(352);
    });

test("menu IDREFs target mounted menu roles and disappear after closure", async ({ page }) => {
  await page.goto(url);
  const trigger = page.getByRole("button", { name: "Resource menu", exact: true });
  await expect(trigger).not.toHaveAttribute("aria-controls");
  await trigger.click();
  const id = await trigger.getAttribute("aria-controls");
  expect(await page.evaluate((id) => document.getElementById(id ?? "")?.getAttribute("role"), id)).toBe(
    "menu",
  );
  const sub = page.getByRole("menuitem", { name: "Move resource" });
  await expect(sub).not.toHaveAttribute("aria-controls");
  await sub.focus();
  await sub.press("ArrowRight");
  const subId = await sub.getAttribute("aria-controls");
  expect(await page.evaluate((id) => document.getElementById(id ?? "")?.getAttribute("role"), subId)).toBe(
    "menu",
  );
  await page.keyboard.press("Escape");
  await expect(sub).not.toHaveAttribute("aria-controls");
  await page.keyboard.press("Escape");
  await expect(trigger).not.toHaveAttribute("aria-controls");
});
