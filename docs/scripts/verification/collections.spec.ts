import { expect, type Page, test } from "@playwright/test";

const url = "/?scenario=collections";
const resource = (page: Page) => page.getByRole("combobox", { name: /Resource tree/i });
async function submit(page: Page) {
  await page.getByRole("button", { name: "Submit collections form" }).click();
  return JSON.parse(await page.getByLabel("Collections form result").innerText()) as [string, string][];
}
async function order(page: Page) {
  return page
    .getByRole("list", { name: "Resource order" })
    .locator("[data-rk-sort-id]")
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-rk-sort-id")));
}
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  page.on("console", (message) => {
    if (message.type() === "error") throw new Error(message.text());
  });
});
test("TreeSelect sends known IDs, enters the selected tree row and closes repeated selection", async ({
  page,
}) => {
  await page.goto(url);
  const input = resource(page);
  await expect(input).toHaveValue("Node One");
  await input.focus();
  await input.press("ArrowDown");
  const one = page.getByRole("treeitem", { name: "Node One", exact: true });
  await expect(one).toBeFocused();
  await one.press("Enter");
  await expect(page.getByRole("dialog", { name: "Resource hierarchy", exact: true })).toHaveCount(0);
  await expect(input).toBeFocused();
  expect(await submit(page)).toContainEqual(["resource", "east-1"]);
});
test("TreeSelect query keeps ancestor paths and is not the native form value", async ({ page }) => {
  await page.goto(url);
  const input = resource(page);
  await input.fill("Three");
  await expect(input).toBeFocused();
  const tree = page.getByRole("tree", { name: "Resource hierarchy", exact: true });
  await expect(tree.getByRole("treeitem", { name: "West region", exact: true })).toBeVisible();
  await expect(tree.getByRole("treeitem", { name: "East region", exact: true })).toHaveCount(0);
  const three = tree.getByRole("treeitem", { name: "Node Three", exact: true });
  await three.click();
  await expect(input).toHaveValue("Node Three");
  const data = await submit(page);
  expect(data).toContainEqual(["resource", "west-1"]);
  expect(data.flat()).not.toContain("Three");
});
test("TreeSelect keeps branch selection separate and ignores disabled subtree activation", async ({
  page,
}) => {
  await page.goto(url);
  const input = resource(page);
  await input.press("ArrowDown");
  const east = page.getByRole("treeitem", { name: "East region", exact: true });
  await east.click();
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await east.click();
  const disabled = page.getByRole("treeitem", { name: "Node Two", exact: true });
  await disabled.focus();
  await disabled.press("Enter");
  await page.keyboard.press("Escape");
  await expect(input).toHaveValue("Node One");
  await expect(input).toBeFocused();
});
test("TreeSelect clear validates the focusable input and native reset restores defaults", async ({
  page,
}) => {
  await page.goto(url);
  const input = resource(page);
  await input.locator("..").getByRole("button", { name: "Clear selection", exact: true }).click();
  await page.getByRole("button", { name: "Submit collections form" }).click();
  await expect(input).toBeFocused();
  expect(await input.evaluate((node) => (node as HTMLInputElement).validity.valid)).toBe(false);
  await page.getByRole("button", { name: "Reset collections form" }).click();
  await expect(input).toHaveValue("Node One");
  expect(await submit(page)).toContainEqual(["resource", "east-1"]);
});
test("TreeSelect cancelled reset, disabled fieldset and first legend follow native form ownership", async ({
  page,
}) => {
  await page.goto(url);
  const input = resource(page);
  await input.fill("Four");
  await page.getByRole("treeitem", { name: "Node Four", exact: true }).click();
  await page.getByRole("button", { name: "Cancel collection reset: false" }).click();
  await page.getByRole("button", { name: "Reset collections form" }).click();
  await expect(input).toHaveValue("Node Four");
  await page.getByRole("button", { name: "Toggle collection disabled" }).click();
  await expect(input).toBeDisabled();
  await expect(page.getByRole("combobox", { name: "Legend choice" })).toBeEnabled();
  expect(await submit(page)).toEqual([["legend", "west-1"]]);
});
test("TreeSelect controlled rejection, unavailable IDs and options removal do not invent values", async ({
  page,
}) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Reject changes: false" }).click();
  const controlled = page.getByRole("combobox", { name: /Controlled tree/i });
  await controlled.fill("Three");
  await page.getByRole("treeitem", { name: "Node Three", exact: true }).click();
  await expect(controlled).toHaveValue("Node One");
  await expect(page.getByLabel("Tree change calls")).toHaveText("1");
  await page.getByRole("button", { name: "Unknown selected ID" }).click();
  await expect(controlled).toHaveValue("");
  await page.getByRole("button", { name: "Disabled selected ID" }).click();
  await expect(controlled).toHaveValue("Node Two");
  await page.getByRole("button", { name: "Remove first tree node" }).click();
  expect(await resource(page).evaluate((node) => (node as HTMLInputElement).validity.valid)).toBe(false);
});
test("TreeSelect Tab exits the popup through the input and clears mounted IDREF", async ({ page }) => {
  await page.goto(url);
  const input = resource(page);
  await expect(input).not.toHaveAttribute("aria-controls");
  await input.press("ArrowDown");
  const popup = page.getByRole("dialog", { name: "Resource hierarchy", exact: true });
  await expect(popup).toBeVisible();
  await expect(input).toHaveAttribute("aria-controls", (await popup.getAttribute("id")) ?? "");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("textbox", { name: "After tree control" })).toBeFocused();
  await expect(input).not.toHaveAttribute("aria-controls");
});
test("TreeSelect inside Modal uses local Provider and closes one Escape level", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Open collection dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Collection dialog", exact: true });
  const input = dialog.getByRole("combobox", { name: "Dialog tree" });
  await input.fill("Three");
  const tree = dialog.getByRole("tree", { name: "Dialog hierarchy" });
  await expect(tree).toBeVisible();
  expect(await tree.evaluate((node) => node.closest(".rk-root")?.getAttribute("data-rk-clarity"))).toBe(
    "minimal",
  );
  await tree.getByRole("treeitem", { name: "Node Three", exact: true }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("Node Three");
  await expect(dialog).toBeVisible();
  await input.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await expect(input).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});
test("SortableList keyboard draft commits once and pins disabled slots", async ({ page }) => {
  await page.goto(url);
  const handle = page.getByRole("button", { name: "Move Alpha", exact: true });
  await handle.focus();
  await handle.press("Space");
  await handle.press("ArrowDown");
  expect(await order(page)).toEqual(["beta", "locked", "alpha", "gamma"]);
  await expect(handle).toBeFocused();
  await expect(page.getByLabel("Order change calls")).toHaveText("0");
  await handle.press("Enter");
  await expect(page.getByLabel("Order change calls")).toHaveText("1");
  await expect(page.getByLabel("Accepted order")).toHaveText('["beta","locked","alpha","gamma"]');
  await expect(handle).toBeFocused();
  await expect(page.getByRole("button", { name: "Move Locked" })).toBeDisabled();
});
test("SortableList Escape cancels draft and leaves nested input state untouched", async ({ page }) => {
  await page.goto(url);
  const draft = page.getByRole("textbox", { name: "Draft Alpha" });
  await draft.fill("Persistent text");
  await draft.press("ArrowDown");
  await expect(page.getByLabel("Order change calls")).toHaveText("0");
  const handle = page.getByRole("button", { name: "Move Alpha", exact: true });
  await handle.press("Space");
  await handle.press("End");
  await handle.press("Escape");
  expect(await order(page)).toEqual(["alpha", "locked", "beta", "gamma"]);
  await expect(draft).toHaveValue("Persistent text");
  await expect(page.getByLabel("Order change calls")).toHaveText("0");
});
test("SortableList controlled rejection restores accepted order after a request", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Reject changes: false" }).click();
  const handle = page.getByRole("button", { name: "Move Alpha", exact: true });
  await handle.press("Space");
  await handle.press("End");
  await handle.press("Enter");
  expect(await order(page)).toEqual(["alpha", "locked", "beta", "gamma"]);
  await expect(page.getByLabel("Order change calls")).toHaveText("1");
  await expect(page.getByRole("status").filter({ hasText: "drop: Move Alpha" })).toHaveText(
    "drop: Move Alpha. Position 1 of 4.",
  );
  await expect(handle).toBeFocused();
});
test("SortableList cancels stale draft when owner removes the dragged item", async ({ page }) => {
  await page.goto(url);
  const handle = page.getByRole("button", { name: "Move Alpha", exact: true });
  await handle.press("Space");
  await handle.press("End");
  await page
    .getByRole("button", { name: "Remove dragged item" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(handle).toHaveCount(0);
  await expect(page.getByLabel("Order change calls")).toHaveText("0");
  await expect(page.getByRole("button", { name: "Move Beta" })).toBeFocused();
});
test("SortableList pointer capture commits reordered data once", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1500 });
  await page.goto(url);
  const list = page.getByRole("list", { name: "Resource order" });
  await list.scrollIntoViewIfNeeded();
  const start = await page.getByRole("button", { name: "Move Alpha", exact: true }).boundingBox(),
    end = await page.getByRole("button", { name: "Move Gamma", exact: true }).boundingBox();
  if (!start || !end) throw new Error("Missing drag handles");
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByLabel("Accepted order")).toHaveText('["beta","locked","gamma","alpha"]');
  await expect(page.getByLabel("Order change calls")).toHaveText("1");
});
test("OverflowList reserves More, keeps priority items and exposes the hidden actions", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Narrow actions" }).click();
  const list = page.getByRole("list", { name: "Measured actions" });
  await expect(page.getByLabel("Visible action IDs")).toHaveText('["gamma"]');
  await expect(list.getByRole("button", { name: "Gamma action 0", exact: true })).toBeVisible();
  await list.getByRole("button", { name: /More actions:/ }).click();
  await page.getByRole("menuitem", { name: "Run Alpha action" }).click();
  await expect(page.getByLabel("Overflow action result")).toHaveText("Alpha action");
});
test("OverflowList keeps one mounted action instance across resize and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto(url);
  const alpha = page.getByRole("button", { name: "Alpha action 0", exact: true });
  await alpha.click();
  await page
    .getByRole("button", { name: "Narrow actions" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(page.getByRole("button", { name: /More actions:/ })).toBeFocused();
  await expect(page.locator("#overflow-alpha")).toHaveCount(1);
  await expect(page.locator("#overflow-alpha")).toHaveText("Alpha action 1");
  await page.getByRole("button", { name: "Wide actions" }).click();
  await expect(page.getByRole("button", { name: "Alpha action 1", exact: true })).toBeVisible();
  const ids = await page.locator("[id]").evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);
});
test("OverflowList zero-fit remains accessible and does not steal focus on resize", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Tiny actions" }).click();
  await expect(page.getByLabel("Visible action IDs")).toHaveText("[]");
  const more = page.getByRole("button", { name: "More actions: 5", exact: true });
  await expect(more).toBeVisible();
  await expect(page.getByRole("button", { name: "Tiny actions" })).toBeFocused();
  await more.click();
  await expect(page.getByRole("menuitem")).toHaveCount(5);
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`collections narrow ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(`${url}&mode=${mode}&clarity=${clarity}&font=20`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await resource(page).press("ArrowDown");
      const popup = page.getByRole("dialog", { name: "Resource hierarchy", exact: true });
      await expect(popup).toBeVisible();
      await expect(popup).toHaveAttribute("data-rk-ready", "true");
      const box = await popup.boundingBox();
      if (!box) throw new Error("No popup");
      expect(box.x).toBeGreaterThanOrEqual(7);
      expect(box.x + box.width).toBeLessThanOrEqual(353);
    });

test("external TreeSelect form ownership resets accepted IDs and readOnly preserves native behavior", async ({
  page,
}) => {
  await page.goto("/?scenario=collection-contracts");
  const input = page.getByRole("combobox", { name: "External tree" });
  await input.fill("Two");
  await page.getByRole("treeitem", { name: "Two", exact: true }).click();
  await page.getByRole("button", { name: "Submit external tree" }).click();
  await expect(page.getByLabel("External collection result")).toHaveText('[["external","two"]]');
  await page.getByRole("button", { name: "Reset external tree" }).click();
  await expect(input).toHaveValue("One");
  await page.getByRole("combobox", { name: "Read only tree" }).press("ArrowDown");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("invalid collection IDs diagnose safely and recover when data is replaced", async ({ page }) => {
  await page.goto("/?scenario=collection-contracts");
  const input = page.getByRole("combobox", { name: "Invalid tree" });
  await input.press("ArrowDown");
  await expect(page.getByRole("alert")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Toggle invalid items" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await input.press("ArrowDown");
  await expect(page.getByRole("treeitem", { name: "Root", exact: true })).toBeVisible();
});
test("uncontrolled sortable accepts order without mutating frozen source data", async ({ page }) => {
  await page.goto("/?scenario=collection-contracts");
  const list = page.getByRole("list", { name: "Uncontrolled sortable" });
  expect(
    await list
      .locator("[data-rk-sort-id]")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-rk-sort-id"))),
  ).toEqual(["c", "a", "b"]);
  const handle = page.getByRole("button", { name: "Uncontrolled move C" });
  await handle.press("Space");
  await handle.press("End");
  await handle.press("Enter");
  await expect(page.getByLabel("Uncontrolled order result")).toHaveText('["a","b","c"]');
  const primitive = page.getByRole("list", { name: "Primitive sortable" });
  await primitive.getByRole("button", { name: "Move undefined" }).press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  expect(
    await primitive
      .locator("[data-rk-sort-id]")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-rk-sort-id"))),
  ).toEqual(["1", "undefined"]);
});
test("horizontal RTL sorting uses the physical keyboard axis and cleanup cancels active work", async ({
  page,
}) => {
  await page.goto("/?scenario=collection-contracts");
  await page.getByRole("button", { name: "Toggle horizontal RTL" }).click();
  const handle = page.getByRole("button", { name: "Uncontrolled move C" });
  await handle.press("Space");
  await handle.press("ArrowLeft");
  await handle.press("Enter");
  await expect(page.getByLabel("Uncontrolled order result")).toHaveText('["a","c","b"]');
  await handle.press("Space");
  await handle.press("End");
  await page
    .getByRole("button", { name: "Toggle collection mount" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(page.getByRole("list", { name: "Uncontrolled sortable" })).toHaveCount(0);
  await page.getByRole("button", { name: "Toggle collection mount" }).click();
  await expect(page.getByRole("button", { name: "Uncontrolled move C" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});
test("overflow focus returns to a visible action when More disappears or the focused action is removed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto(url);
  await page.getByRole("button", { name: "Narrow actions" }).click();
  const more = page.getByRole("button", { name: /More actions:/ });
  await more.focus();
  await page
    .getByRole("button", { name: "Wide actions" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  const alpha = page.getByRole("button", { name: "Alpha action 0", exact: true });
  await expect(alpha).toBeFocused();
  await page
    .getByRole("button", { name: "Remove focused action" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(page.getByRole("button", { name: "Beta action 0", exact: true })).toBeFocused();
});

test("TreeSelect rejects synchronous activation after its native fieldset is disabled", async ({ page }) => {
  await page.goto(url);
  const input = resource(page);
  await input.fill("Three");
  await page.getByRole("treeitem", { name: "Node Three", exact: true }).evaluate((node) => {
    const fieldset = document.getElementById("collections-form")?.querySelector("fieldset");
    if (!fieldset) throw new Error("No fieldset");
    fieldset.disabled = true;
    (node as HTMLElement).click();
  });
  await expect(input).toHaveValue("Node One");
  await expect(input).toBeDisabled();
  await expect(page.getByRole("dialog", { name: "Resource hierarchy", exact: true })).toHaveCount(0);
});
test("pointer cancellation restores the accepted order without a callback", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1500 });
  await page.goto(url);
  const handle = page.getByRole("button", { name: "Move Alpha", exact: true });
  await handle.scrollIntoViewIfNeeded();
  await handle.evaluate((node) =>
    node.addEventListener(
      "pointerdown",
      (event) => Object.assign(window, { collectionPointerId: (event as PointerEvent).pointerId }),
      { once: true },
    ),
  );
  const start = await handle.boundingBox();
  const end = await page.getByRole("button", { name: "Move Gamma", exact: true }).boundingBox();
  if (!start || !end) throw new Error("No handles");
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2);
  await handle.evaluate((node) =>
    node.dispatchEvent(
      new PointerEvent("pointercancel", {
        bubbles: true,
        pointerId: (window as Window & { collectionPointerId?: number }).collectionPointerId,
      }),
    ),
  );
  await page.mouse.up();
  await expect(page.getByLabel("Accepted order")).toHaveText('["alpha","locked","beta","gamma"]');
  await expect(page.getByLabel("Order change calls")).toHaveText("0");
  await expect(handle).toHaveAttribute("aria-pressed", "false");
});
test("unmounting an active pointer reorder releases capture without committing", async ({ page }) => {
  await page.goto("/?scenario=collection-contracts");
  const handle = page.getByRole("button", { name: "Uncontrolled move C" });
  const rect = await handle.boundingBox();
  if (!rect) throw new Error("No handle");
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await page.mouse.down();
  await page
    .getByRole("button", { name: "Toggle collection mount" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await page.mouse.up();
  await expect(page.getByLabel("Uncontrolled order result")).toHaveText("");
  await page.getByRole("button", { name: "Toggle collection mount" }).click();
  await expect(page.getByRole("button", { name: "Uncontrolled move C" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});

test("overflow resizing preserves an active native modal and its editing focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/?scenario=collection-contracts");
  await page.getByRole("button", { name: "Open A inspector", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Overflow inspector", exact: true });
  const input = dialog.getByRole("textbox", { name: "Inspector note" });
  await input.fill("Keep editing");
  await page.setViewportSize({ width: 260, height: 900 });
  await expect(page.locator('[aria-label="Modal actions"] > .rk-overflow-more')).not.toHaveAttribute(
    "data-rk-hidden",
    "true",
  );
  await expect(dialog).toBeVisible();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("Keep editing");
  await input.press("End");
  await input.press("!");
  await expect(input).toHaveValue("Keep editing!");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "More inspector actions", exact: true })).toBeFocused();
});
