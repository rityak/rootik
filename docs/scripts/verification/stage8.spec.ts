import { expect, type Locator, type Page, test } from "@playwright/test";

const errors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") messages.push(message.text());
  });
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));
async function setChecked(input: Locator, checked: boolean) {
  if ((await input.isChecked()) !== checked) {
    await input.focus();
    await input.press("Space");
  }
}
const contracts = "/?scenario=stage8-contracts";
const forms = "/?scenario=extended-forms";
async function submit(page: Page) {
  await page.getByRole("button", { name: "Submit extended form", exact: true }).click();
  const output = page.getByLabel("Extended form result", { exact: true });
  await expect(output).not.toHaveText("");
  return JSON.parse(await output.innerText()) as [string, string][];
}

test("table selection spans pages, omits unavailable rows and clears through the bar", async ({ page }) => {
  await page.goto("/?scenario=workspace");
  const table = page.getByRole("table", { name: "Resources", exact: true });
  await setChecked(table.getByRole("checkbox", { name: "Select available rows on this page" }), true);
  await expect(page.getByRole("region", { name: "Selected rows" })).toContainText("4 selected");
  await expect(table.getByRole("checkbox", { name: "Select node-2", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Next page", exact: true }).click();
  await setChecked(table.getByRole("checkbox", { name: "Select available rows on this page" }), true);
  await expect(page.getByRole("region", { name: "Selected rows" })).toContainText("9 selected");
  await page.getByRole("button", { name: "Clear selection", exact: true }).click();
  await expect(page.getByRole("region", { name: "Selected rows" })).toHaveCount(0);
  await expect(table).toBeFocused();
});
test("stable numeric sort places null last in both directions and keeps external IDs", async ({ page }) => {
  await page.goto(contracts);
  const table = page.getByRole("table", { name: "Client table" });
  const rows = () =>
    table.locator("tbody tr").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-rk-row")));
  await table.getByRole("button", { name: "Number", exact: true }).click();
  expect(await rows()).toEqual(["two", "four", "one", "three"]);
  await table.getByRole("button", { name: "Number", exact: true }).click();
  expect(await rows()).toEqual(["one", "two", "four", "three"]);
  await setChecked(table.getByRole("checkbox", { name: "Select one", exact: true }), true);
  await expect(page.getByLabel("Selected IDs")).toHaveText("remote,one");
  await table.getByRole("button", { name: "Name", exact: true }).click();
  expect(await rows()).toEqual(["three", "two", "one", "four"]);
});
test("manual pagination uses total count while manual sorting leaves received rows intact", async ({
  page,
}) => {
  await page.goto(contracts);
  const table = page.getByRole("table", { name: "Manual table" });
  const nav = table.locator("..").locator("..").getByRole("navigation");
  await expect(nav.locator('[aria-current="page"]')).toHaveText("3");
  await nav.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByLabel("Manual page")).toHaveText("4");
  await table.getByRole("button", { name: "Name", exact: true }).click();
  await expect(table.locator("tbody tr").first()).toHaveAttribute("data-rk-row", "one");
  await page.getByRole("button", { name: "Duplicate IDs" }).click();
  await expect(
    page.getByText("Row and column IDs must be unique; at least one column is required.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("table", { name: "Manual table" })).toHaveCount(0);
});
test("columns and deferred filters operate independently from sorting and pagination", async ({ page }) => {
  await page.goto("/?scenario=workspace");
  const table = page.getByRole("table", { name: "Resources" });
  await page.getByRole("button", { name: "Columns", exact: true }).click();
  await page.getByRole("menuitemcheckbox", { name: "CPU", exact: true }).click();
  await expect(table.getByRole("columnheader", { name: "CPU", exact: true })).toHaveCount(0);
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Region filters" }).click();
  await setChecked(page.getByRole("checkbox", { name: /West/ }), false);
  await expect(table.locator("tbody")).toContainText("west");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.getByRole("button", { name: "Region filters" }).click();
  await setChecked(page.getByRole("checkbox", { name: /West/ }), false);
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(table.locator("tbody")).not.toContainText("west");
});
test("columns menu protects the final visible data column", async ({ page }) => {
  await page.goto(contracts);
  await page.getByRole("button", { name: "Column visibility" }).click();
  await page.getByRole("menuitemcheckbox", { name: "Number", exact: true }).click();
  await expect(page.getByRole("menuitemcheckbox", { name: "Name", exact: true })).toBeDisabled();
});
test("tree focus is separate from selection and repairs removed branches", async ({ page }) => {
  await page.goto(contracts);
  const tree = page.getByRole("tree", { name: "Mutable tree" });
  const root = tree.getByRole("treeitem", { name: "Root", exact: true });
  await root.focus();
  await page.keyboard.press("ArrowDown");
  const child = tree.getByRole("treeitem", { name: "Child", exact: true });
  await expect(child).toBeFocused();
  await expect(child).toHaveAttribute("aria-selected", "false");
  await page.keyboard.press("Enter");
  await expect(child).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(root).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(child).toHaveCount(0);
  await page
    .getByRole("button", { name: "Remove tree branch" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(tree.getByRole("treeitem", { name: "Other" })).toBeFocused();
});
test("free tokens validate duplicates and IME, serialize committed strings, and reset", async ({ page }) => {
  await page.goto(forms);
  const input = page.getByRole("textbox", { name: "Free tokens" });
  await input.fill("udp");
  await input.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(page.getByRole("button", { name: "Remove udp" })).toHaveCount(0);
  await input.press("Enter");
  await expect(page.getByRole("button", { name: "Remove udp" })).toBeVisible();
  await input.fill("tcp");
  await input.press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "Token already exists" })).toBeVisible();
  await input.fill("");
  expect((await submit(page)).filter(([name]) => name === "tag")).toEqual([
    ["tag", "tcp"],
    ["tag", "udp"],
  ]);
  await page.getByRole("button", { name: "Reset extended form" }).click();
  await expect(page.getByRole("button", { name: "Remove udp" })).toHaveCount(0);
  await input.focus();
  await input.press("Backspace");
  await expect(page.getByRole("button", { name: "Remove tcp" })).toBeFocused();
  await page.keyboard.press("Delete");
  await page.getByRole("button", { name: "Submit extended form" }).click();
  await expect(input).toBeFocused();
});
test("date input rejects impossible days and commits ISO dates to FormData", async ({ page }) => {
  await page.goto(forms);
  const input = page.getByRole("textbox", { name: "Maintenance date" });
  await input.fill("2026-02-31");
  await input.press("Enter");
  expect(await input.evaluate((node) => (node as HTMLInputElement).checkValidity())).toBe(false);
  await input.fill("2026-02-28");
  await input.press("Enter");
  expect((await submit(page)).find(([name]) => name === "day")).toEqual(["day", "2026-02-28"]);
});
test("calendar handles leap years and page navigation without timezone conversion", async ({ page }) => {
  await page.goto(contracts);
  const calendar = page.getByRole("grid", { name: "Leap calendar" }).locator("..");
  const leap = calendar.getByRole("button", { name: /February 29, 2024/ });
  await leap.focus();
  await leap.press("Enter");
  await expect(leap.locator("..")).toHaveAttribute("aria-selected", "true");
  await leap.press("Shift+PageDown");
  await expect(calendar.getByRole("button", { name: /February 28, 2025/ })).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect(calendar.getByRole("button", { name: /March 28, 2025/ })).toBeFocused();
});
test("all-disabled calendar and controlled month have bounded keyboard behavior", async ({ page }) => {
  await page.goto(contracts);
  const disabled = page.getByRole("grid", { name: "Disabled calendar" });
  expect(await disabled.locator("button:not(:disabled)").count()).toBe(0);
  const grid = page.getByRole("grid", { name: "Controlled calendar" });
  const button = grid.getByRole("button", { name: /February 29, 2024/ });
  await button.focus();
  await button.press("PageDown");
  await expect(grid.getByRole("button", { name: /March/ })).toHaveCount(0);
  await expect(page.getByText("Use valid ISO dates and ordered bounds", { exact: true })).toBeVisible();
});
test("date popup uses a calendar focus and Escape preserves outer content", async ({ page }) => {
  await page.goto(forms);
  const picker = page.getByRole("textbox", { name: "Maintenance date" }).locator("..");
  await picker.getByRole("button", { name: "Open calendar" }).click();
  const popup = page.getByRole("dialog", { name: "Choose date" });
  await expect(popup).toBeVisible();
  expect(
    await popup
      .locator("button[data-day]")
      .evaluateAll((nodes) => nodes.some((node) => node === document.activeElement)),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);
});
test("date range validates incomplete and reversed values, presets and native reset", async ({ page }) => {
  await page.goto(forms);
  const start = page.getByRole("textbox", { name: "Start date" });
  const end = page.getByRole("textbox", { name: "End date" });
  await start.fill("2027-01-01");
  await start.press("Enter");
  await page.getByRole("button", { name: "Submit extended form" }).click();
  await expect(end).toBeFocused();
  expect(await end.evaluate((node) => (node as HTMLInputElement).validationMessage)).toContain("ordered");
  await page.getByRole("button", { name: "December week" }).click();
  const data = await submit(page);
  expect(data.filter(([name]) => ["from", "to"].includes(name))).toEqual([
    ["from", "2026-12-07"],
    ["to", "2026-12-13"],
  ]);
  await page.getByRole("button", { name: "Reset extended form" }).click();
  await expect(start).toHaveValue("2026-12-01");
  await expect(end).toHaveValue("2026-12-31");
});
test("two range thumbs clamp at each other and preserve fractional step and FormData", async ({ page }) => {
  await page.goto(forms);
  const lower = page.getByRole("slider", { name: "Minimum CPU" });
  const upper = page.getByRole("slider", { name: "Maximum CPU" });
  await lower.focus();
  await lower.press("End");
  await expect(lower).toHaveValue("80");
  await upper.focus();
  await upper.press("Home");
  await expect(upper).toHaveValue("80");
  await lower.focus();
  await lower.press("ArrowLeft");
  await expect(lower).toHaveValue("79.5");
  expect((await submit(page)).filter(([name]) => ["low", "high"].includes(name))).toEqual([
    ["low", "79.5"],
    ["high", "80"],
  ]);
  await page.goto(contracts);
  expect(
    await page.getByTestId("extreme-range").evaluate((node) => /NaN|Infinity/.test(node.innerHTML)),
  ).toBe(false);
});
test("native fieldset disabling and canceled reset preserve extended controls", async ({ page }) => {
  await page.goto(forms);
  const token = page.getByRole("textbox", { name: "Free tokens" });
  await token.fill("udp");
  await token.press("Enter");
  await page.getByRole("button", { name: "Cancel reset: false" }).click();
  await page.getByRole("button", { name: "Reset extended form" }).click();
  await expect(page.getByRole("button", { name: "Remove udp" })).toBeVisible();
  await page.getByRole("button", { name: "Toggle form disabled" }).click();
  await expect(token).toBeDisabled();
  await expect(page.getByRole("button", { name: "Open calendar" }).first()).toBeDisabled();
  await expect(page.getByRole("slider", { name: "Minimum CPU" })).toBeDisabled();
});
test("file chooser atomically rejects a bad file and preserves the native accepted payload", async ({
  page,
}) => {
  await page.goto(forms);
  const input = page.getByLabel("Configuration file", { exact: true });
  await input.setInputFiles({ name: "config.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await input.setInputFiles({ name: "bad.txt", mimeType: "text/plain", buffer: Buffer.from("bad") });
  await expect(page.getByRole("status").filter({ hasText: "Files rejected" })).toBeVisible();
  expect((await submit(page)).find(([name]) => name === "config")).toEqual(["config", "config.json"]);
  await page.getByRole("button", { name: "Reset extended form" }).click();
  expect(await input.evaluate((node) => (node as HTMLInputElement).files?.length)).toBe(0);
});
test("dropped files and FileList agree before form serialization", async ({ page }) => {
  await page.goto(forms);
  await page
    .getByLabel("Configuration file", { exact: true })
    .locator("..")
    .evaluate((node) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(["{}"], "drop.json", { type: "application/json" }));
      node.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: transfer }));
    });
  expect((await submit(page)).find(([name]) => name === "config")).toEqual(["config", "drop.json"]);
});
test("editable retains a rejected draft and cancels pending results after owner changes", async ({
  page,
}) => {
  await page.goto(contracts);
  await page.getByRole("button", { name: "Reject editor" }).click();
  await page.getByRole("button", { name: "Edit: Initial" }).click();
  const input = page.getByRole("textbox", { name: "Edit value" });
  await input.fill("Draft");
  await input.press("Enter");
  await expect(page.getByText("Unable to save", { exact: true })).toBeVisible();
  await expect(input).toHaveValue("Draft");
  await input.press("Escape");
  await expect(page.getByRole("button", { name: "Edit: Initial" })).toBeFocused();
  await page.getByRole("button", { name: "Delay editor" }).click();
  await page.getByRole("button", { name: "Edit: Initial" }).click();
  await input.fill("Pending");
  await input.press("Enter");
  await page
    .getByRole("button", { name: "Change editor owner" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await page
    .getByRole("button", { name: "Resolve editor" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(input).toHaveValue("External");
  await expect(page.getByLabel("Editor calls")).toHaveText("0");
});
test("async editing preserves focus after the user moves to another control", async ({ page }) => {
  await page.goto(contracts);
  await page.getByRole("button", { name: "Delay editor" }).click();
  await page.getByRole("button", { name: "Edit: Initial" }).click();
  const input = page.getByRole("textbox", { name: "Edit value" });
  await input.fill("Saved");
  await input.press("Enter");
  const outside = page.getByRole("button", { name: "Resolve editor" });
  await outside.click();
  await expect(page.getByRole("button", { name: "Edit: Saved" })).toBeVisible();
  await expect(outside).toBeFocused();
  await expect(page.getByLabel("Editor calls")).toHaveText("1");
});
test("JSON inspector preserves literal text and does not execute getters or cycles", async ({ page }) => {
  await page.goto(contracts);
  const json = page.getByRole("tree", { name: "Cyclic JSON" });
  await expect(json).toContainText("[Circular]");
  await expect(json).toContainText("[Accessor not evaluated]");
  await expect(json.locator("img,script")).toHaveCount(0);
  await expect(json.locator("mark")).toHaveText("img");
  const group = page.getByRole("treeitem", { name: /a\/b: Object/ });
  await group.focus();
  await group.press("ArrowRight");
  const key = page.getByRole("treeitem", { name: "~key: 42" });
  await key.click();
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: (value: string) => {
          Object.assign(window, { copiedPath: value });
          return Promise.resolve();
        },
      },
    }),
  );
  await json.locator("..").getByRole("button", { name: "Copy path", exact: true }).click();
  expect(await page.evaluate(() => (window as Window & { copiedPath?: string }).copiedPath)).toBe(
    "/a~1b/~0key",
  );
  await json.getByRole("treeitem").first().click();
  await json.locator("..").getByRole("button", { name: "Copy value", exact: true }).click();
  await expect(json.locator("..").getByRole("button", { name: "Unable to copy JSON" })).toBeVisible();
});
test("stream reader pauses follow, retains position on append and reports removed history", async ({
  page,
}) => {
  await page.goto(contracts);
  const log = page.getByRole("log", { name: "Streaming log" });
  await log.hover();
  await page.mouse.wheel(0, -10000);
  await expect(page.getByRole("button", { name: "Jump to latest" })).toBeVisible();
  const top = await log.evaluate((node) => node.scrollTop);
  await page.getByRole("button", { name: "Append contract log" }).click();
  expect(await log.evaluate((node) => node.scrollTop)).toBeCloseTo(top, 0);
  await expect(page.getByText("1 new entries", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Trim logs" }).click();
  await expect(page.getByText("Earlier history was removed", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Jump to latest" }).click();
  expect(await log.evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop)).toBeLessThan(
    3,
  );
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`extended forms 360px 20px ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(`${forms}&mode=${mode}&clarity=${clarity}&font=20`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const picker = page.getByRole("textbox", { name: "Maintenance date" }).locator("..");
      await picker.getByRole("button", { name: "Open calendar" }).click();
      const popup = page.getByRole("dialog", { name: "Choose date" });
      expect(
        await popup.evaluate((node) => {
          const r = node.getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
        }),
      ).toBe(true);
    });

test("relative time uses a single opt-in clock and removes the last timer", async ({ page }) => {
  const base = Date.parse("2026-12-09T08:00:00Z");
  await page.clock.install({ time: new Date(base) });
  await page.addInitScript({
    content: `(() => { const active = new Set(); const start = window.setInterval.bind(window); const stop = window.clearInterval.bind(window); window.__rootikIntervals = active; window.setInterval = (...args) => { const id = start(...args); active.add(id); return id; }; window.clearInterval = (id) => { active.delete(id); return stop(id); }; })();`,
  });
  await page.goto(contracts);
  const initialTimers = await page.evaluate(
    () => (window as unknown as { __rootikIntervals: Set<number> }).__rootikIntervals.size,
  );
  await page.getByRole("button", { name: "Mount clocks" }).click();
  expect(
    await page.evaluate(
      () => (window as unknown as { __rootikIntervals: Set<number> }).__rootikIntervals.size,
    ),
  ).toBe(initialTimers + 1);
  await page.clock.fastForward(61000);
  await expect(page.getByText("2 minutes ago", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Mount clocks" }).click();
  expect(
    await page.evaluate(
      () => (window as unknown as { __rootikIntervals: Set<number> }).__rootikIntervals.size,
    ),
  ).toBe(initialTimers);
});
test("disabled file drop rejects synchronous drops before the observer rerenders", async ({ page }) => {
  await page.goto(forms);
  const input = page.getByLabel("Configuration file", { exact: true });
  await input.evaluate((node) => {
    const input = node as HTMLInputElement;
    const fieldset = input.closest("fieldset");
    if (!fieldset) throw new Error("Missing fieldset");
    fieldset.disabled = true;
    const transfer = new DataTransfer();
    transfer.items.add(new File(["{}"], "disabled.json", { type: "application/json" }));
    input.parentElement?.dispatchEvent(
      new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
  });
  expect(await input.evaluate((node) => (node as HTMLInputElement).files?.length)).toBe(0);
});
test("native extended form controls follow external form ownership", async ({ page }) => {
  await page.goto(forms);
  const data = await page.getByRole("textbox", { name: "Free tokens" }).evaluate((node) => {
    const fieldset = node.closest("fieldset");
    if (!fieldset) throw new Error("Missing group");
    const form = document.createElement("form");
    form.id = "external-stage8";
    document.body.append(form);
    for (const element of fieldset.querySelectorAll("input,fieldset")) element.setAttribute("form", form.id);
    const before = [...new FormData(form).entries()]
      .filter(([name]) => name === "tag" || name === "from" || name === "low")
      .map(([name, value]) => [name, String(value)]);
    form.reset();
    return before;
  });
  expect(data).toEqual([
    ["tag", "tcp"],
    ["from", "2026-12-01"],
    ["low", "10"],
  ]);
});

test("lazy clipboard factories do not write after source replacement", async ({ page }) => {
  await page.goto(contracts);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: (value: string) => {
          Object.assign(window, { lazyCopied: value });
          return Promise.resolve();
        },
      },
    }),
  );
  await page.getByRole("button", { name: "Lazy copy", exact: true }).click();
  await page.getByRole("button", { name: "Change lazy source" }).click();
  await page.getByRole("button", { name: "Resolve lazy source" }).click();
  expect(await page.evaluate(() => (window as Window & { lazyCopied?: string }).lazyCopied)).toBeUndefined();
  await page.getByRole("button", { name: "Lazy copy", exact: true }).click();
  await page.getByRole("button", { name: "Resolve lazy source" }).click();
  await expect
    .poll(() => page.evaluate(() => (window as Window & { lazyCopied?: string }).lazyCopied))
    .toBe("second");
});

test("calendar popup remains compact on a wide form", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(forms);
  await page.getByRole("button", { name: "Open calendar", exact: true }).first().click();
  const popup = page.locator(".rk-date-picker-popup");
  const box = await popup.boundingBox();
  if (!box) throw new Error("Calendar did not mount");
  expect(box.width).toBeLessThan(400);
  expect(box.x).toBeGreaterThanOrEqual(8);
  expect(box.x + box.width).toBeLessThanOrEqual(1272);
  expect(await popup.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
});

test("calendar selection inside Drawer closes one layer and restores the input", async ({ page }) => {
  await page.goto(contracts);
  await page.getByRole("button", { name: "Open date drawer" }).click();
  const drawer = page.getByRole("dialog", { name: "Date drawer", exact: true });
  const input = drawer.getByRole("textbox", { name: "Drawer day" });
  await drawer.getByRole("button", { name: "Open calendar", exact: true }).click();
  const popup = drawer.getByRole("dialog", { name: "Drawer calendar", exact: true });
  await expect(popup).toBeVisible();
  await popup.getByRole("button", { name: "Thursday, December 10, 2026", exact: true }).click();
  await expect(input).toHaveValue("2026-12-10");
  await expect(input).toBeFocused();
  await expect(popup).toHaveCount(0);
  await expect(drawer).toBeVisible();
  await drawer.getByRole("button", { name: "Open calendar", exact: true }).click();
  await expect(popup).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);
  await expect(drawer).toBeVisible();
  await expect(input).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
});
