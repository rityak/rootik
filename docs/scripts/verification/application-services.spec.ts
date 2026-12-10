import { expect, type Page, test } from "@playwright/test";

const url = "/?scenario=application-services";
const action = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const result = (page: Page) => page.getByLabel("Service result", { exact: true });
async function compact(page: Page) {
  await page.goto(url);
  await action(page, "Compact workspace").click();
  await expect(page.getByTestId("services-master-detail")).toHaveAttribute("data-rk-compact", "true");
}
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  page.on("console", (message) => {
    if (message.type() === "error") throw new Error(message.text());
  });
});
test("MasterDetail desktop reuses SplitPane and mounts both views once", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("region", { name: "Resource list", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Resource details", exact: true })).toBeVisible();
  await expect(page.getByRole("separator", { name: "Resize panels", exact: true })).toBeVisible();
  await expect(action(page, "Back to list")).toBeHidden();
  await expect(page.getByTestId("services-master-detail").locator(".rk-master-view")).toHaveCount(2);
});
test("compact MasterDetail preserves drafts and restores the selected master focus", async ({ page }) => {
  await compact(page);
  await action(page, "Open Beta").click();
  await expect(page.getByRole("region", { name: "Resource details", exact: true })).toBeFocused();
  await expect(page.getByRole("region", { name: "Resource list", exact: true })).toBeHidden();
  await page.getByRole("textbox", { name: "Resource draft", exact: true }).fill("Retain this draft");
  await action(page, "Back to list").click();
  await expect(action(page, "Open Beta")).toBeFocused();
  await action(page, "Open Beta").click();
  await expect(page.getByRole("textbox", { name: "Resource draft", exact: true })).toHaveValue(
    "Retain this draft",
  );
});
test("MasterDetail controlled rejection and removed master target preserve focus safety", async ({
  page,
}) => {
  await compact(page);
  await action(page, "Reject navigation: false").click();
  await action(page, "Open Alpha").click();
  await expect(page.getByRole("region", { name: "Resource list", exact: true })).toBeVisible();
  await action(page, "Reject navigation: true").click();
  await action(page, "Open Alpha").click();
  await action(page, "Remove selected resource").click();
  await action(page, "Back to list").click();
  await expect(page.getByRole("region", { name: "Resource list", exact: true })).toBeFocused();
});
test("native Modal pins a compact pane until close and then applies external navigation", async ({
  page,
}) => {
  await compact(page);
  await action(page, "Open Alpha").click();
  await action(page, "Open resource dialog").click();
  const dialog = page.getByRole("dialog", { name: "Resource dialog", exact: true });
  await expect(dialog).toBeVisible();
  await page.getByRole("textbox", { name: "Resource dialog field", exact: true }).focus();
  await action(page, "Show master externally").evaluate((node) => (node as HTMLButtonElement).click());
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Resource dialog field", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Resource list", exact: true })).toBeVisible();
  await expect(action(page, "Open Alpha")).toBeFocused();
});
test("danger confirm focuses Cancel and settles once with native focus restoration", async ({ page }) => {
  await page.goto(url);
  await action(page, "Confirm deletion").click();
  const dialog = page.getByRole("alertdialog", { name: "Delete profile?", exact: true });
  await expect(dialog.getByRole("button", { name: "Cancel", exact: true })).toBeFocused();
  await dialog.getByRole("button", { name: "Delete profile", exact: true }).click();
  await expect(result(page)).toHaveText("delete:true");
  await expect(action(page, "Confirm deletion")).toBeFocused();
  await action(page, "Confirm deletion").click();
  await page.keyboard.press("Escape");
  await expect(result(page)).toHaveText("delete:false");
});
test("confirm and prompt requests are FIFO and an optional empty prompt is accepted", async ({ page }) => {
  await page.goto(url);
  await action(page, "Queue two requests").click();
  const first = page.getByRole("alertdialog", { name: "First queued", exact: true });
  await first.getByRole("button", { name: "Confirm", exact: true }).click();
  const second = page.getByRole("dialog", { name: "Second queued", exact: true });
  await expect(second.getByRole("textbox", { name: "Queued name", exact: true })).toBeFocused();
  await second.getByRole("textbox", { name: "Queued name", exact: true }).fill("");
  await second.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(result(page)).toHaveText('[true,""]');
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});
test("cancelAll settles active and queued requests without opening the second dialog", async ({ page }) => {
  await page.goto(url);
  await action(page, "Queue two requests").click();
  await action(page, "Cancel queued dialogs").click();
  await expect(result(page)).toHaveText("[false,null]");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});
test("prompt validates native required and async errors, then returns accepted text", async ({ page }) => {
  await page.goto(url);
  await action(page, "Async prompt").click();
  const dialog = page.getByRole("dialog", { name: "Rename profile", exact: true }),
    input = dialog.getByRole("textbox", { name: "Profile name", exact: true });
  await expect(input).toHaveValue("bad");
  await expect(input).toBeFocused();
  expect(
    await input.evaluate((node) => [
      (node as HTMLInputElement).selectionStart,
      (node as HTMLInputElement).selectionEnd,
    ]),
  ).toEqual([0, 3]);
  await input.fill("");
  await dialog.getByRole("button", { name: "Confirm", exact: true }).click();
  expect(await input.evaluate((node) => (node as HTMLInputElement).checkValidity())).toBe(false);
  await input.fill("bad");
  await input.press("Enter");
  await expect(dialog.getByRole("alert")).toHaveText("Reserved name");
  await input.fill("Accepted name");
  await input.press("Enter");
  await expect(result(page)).toHaveText("prompt:Accepted name");
});
test("editing a pending prompt invalidates stale validation and submit can be retried", async ({ page }) => {
  await page.goto(url);
  await action(page, "Async prompt").click();
  const dialog = page.getByRole("dialog", { name: "Rename profile", exact: true }),
    input = dialog.getByRole("textbox", { name: "Profile name", exact: true });
  await input.press("Enter");
  await input.fill("fresh");
  await page.waitForTimeout(400);
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(input).toHaveValue("fresh");
  await input.press("Enter");
  await expect(result(page)).toHaveText("prompt:fresh");
});
test("Cancel remains available during validation and stale completion cannot affect the next request", async ({
  page,
}) => {
  await page.goto(url);
  await action(page, "Async prompt").click();
  const dialog = page.getByRole("dialog", { name: "Rename profile", exact: true });
  await dialog.getByRole("textbox", { name: "Profile name", exact: true }).press("Enter");
  await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(result(page)).toHaveText("prompt:null");
  await action(page, "Confirm deletion").click();
  await page.waitForTimeout(400);
  await expect(page.getByRole("alertdialog", { name: "Delete profile?", exact: true })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
});
test("AbortSignal cancels active and queued requests independently", async ({ page }) => {
  await page.goto(url);
  await action(page, "Expiring confirm").click();
  await expect(result(page)).toHaveText("expired:false");
  await action(page, "Queue with cancelled second").click();
  await page.waitForTimeout(400);
  const first = page.getByRole("alertdialog", { name: "Queue survivor", exact: true });
  await first.getByRole("button", { name: "Confirm", exact: true }).click();
  await expect(result(page)).toHaveText("[true,false]");
  await expect(page.getByRole("alertdialog", { name: "Cancelled before display", exact: true })).toHaveCount(
    0,
  );
});
test("unmounting ConfirmHost resolves pending requests and a fresh host can be mounted", async ({ page }) => {
  await page.goto(url);
  await action(page, "Unmountable confirm").click();
  await action(page, "Remove confirmation service").click();
  await expect(result(page)).toHaveText("unmounted:false");
  await action(page, "Mount confirmation service").click();
  await action(page, "Confirm deletion").click();
  await page
    .getByRole("alertdialog", { name: "Delete profile?", exact: true })
    .getByRole("button", { name: "Cancel", exact: true })
    .click();
  await expect(result(page)).toHaveText("delete:false");
});
test("nested hosts retain local Provider and native dialog ownership", async ({ page }) => {
  await compact(page);
  await action(page, "Open Alpha").click();
  await action(page, "Open resource dialog").click();
  const parent = page.getByRole("dialog", { name: "Resource dialog", exact: true });
  await parent.getByRole("button", { name: "Confirm from dialog", exact: true }).click();
  const inner = parent.getByRole("alertdialog", { name: "Inner confirmation", exact: true });
  await expect(inner).toBeVisible();
  expect(await inner.evaluate((node) => node.closest(".rk-root")?.getAttribute("data-rk-mode"))).toBe(
    "light",
  );
  await inner.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(parent).toBeVisible();
  await expect(parent.getByRole("button", { name: "Confirm from dialog", exact: true })).toBeFocused();
  await expect(result(page)).toHaveText("inner:false");
});
test("ShortcutsSheet groups, searches labels/descriptions/keys and clears query on close", async ({
  page,
}) => {
  await page.goto(url);
  await action(page, "Open shortcuts sheet").click();
  const dialog = page.getByRole("dialog", { name: "Application shortcuts", exact: true }),
    search = dialog.getByRole("textbox", { name: "Search shortcuts", exact: true });
  await expect(dialog.getByRole("heading", { name: "Navigation", exact: true })).toBeVisible();
  await search.fill("keep current");
  await expect(dialog.getByText("Save profile", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Find resources", { exact: true })).toHaveCount(0);
  await search.fill("none");
  await expect(dialog.getByRole("status")).toHaveText("No shortcuts found");
  await page.keyboard.press("Escape");
  await expect(action(page, "Open shortcuts sheet")).toBeFocused();
  await action(page, "Open shortcuts sheet").click();
  await expect(search).toHaveValue("");
  await expect(dialog.locator("kbd")).toHaveCount(6);
});
test("ShortcutsSheet reports duplicate IDs without ambiguous rows", async ({ page }) => {
  await page.goto(url);
  await action(page, "Duplicate shortcut IDs").click();
  await action(page, "Open shortcuts sheet").click();
  const dialog = page.getByRole("dialog", { name: "Application shortcuts", exact: true });
  await expect(dialog.getByRole("alert")).toHaveText("Shortcut and group IDs must be unique");
  await expect(dialog.locator("kbd")).toHaveCount(0);
});
test("TOC has real Unicode fragment links, scrolls its container and focuses the heading", async ({
  page,
}) => {
  await page.goto(url);
  const nav = page.getByRole("navigation", { name: "Profile contents", exact: true });
  await page.evaluate(() => history.replaceState({ application: "retained" }, ""));
  const link = nav.getByRole("link", { name: "Routing", exact: true });
  await expect(link).toHaveAttribute("href", `#${encodeURIComponent("маршрут / routing")}`);
  await link.click();
  const heading = page.getByRole("heading", { name: "Routing", exact: true });
  await expect(heading).toBeFocused();
  await expect(link).toHaveAttribute("aria-current", "location");
  expect(decodeURIComponent(new URL(page.url()).hash.slice(1))).toBe("маршрут / routing");
  expect(await page.evaluate(() => history.state.application)).toBe("retained");
  const delta = await heading.evaluate(
    (node) => node.getBoundingClientRect().top - (node.closest("article")?.getBoundingClientRect().top ?? 0),
  );
  expect(delta).toBeGreaterThanOrEqual(11);
  expect(delta).toBeLessThanOrEqual(14);
  await page.getByRole("textbox", { name: "After application services", exact: true }).focus();
  await expect(heading).not.toHaveAttribute("tabindex", "-1");
});
test("TOC scroll-spy follows container position and dynamic section removal", async ({ page }) => {
  await page.goto(url);
  const nav = page.getByRole("navigation", { name: "Profile contents", exact: true });
  await page.getByRole("article", { name: "Profile document", exact: true }).evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await expect(nav.getByRole("link", { name: "Security", exact: true })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await action(page, "Remove security section").click();
  await expect(nav.getByRole("link", { name: "Routing", exact: true })).toHaveAttribute(
    "aria-current",
    "location",
  );
});
test("TOC responds to URL history and initial fragment without losing native hrefs", async ({ page }) => {
  await page.goto(`${url}#${encodeURIComponent("маршрут / routing")}`);
  const nav = page.getByRole("navigation", { name: "Profile contents", exact: true });
  await expect(nav.getByRole("link", { name: "Routing", exact: true })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await nav.getByRole("link", { name: "Security", exact: true }).click();
  await page.goBack();
  await expect(nav.getByRole("link", { name: "Routing", exact: true })).toHaveAttribute(
    "aria-current",
    "location",
  );
});
test("modified TOC clicks remain native links and controlled active rejection is respected", async ({
  page,
}) => {
  await page.goto(url);
  const nav = page.getByRole("navigation", { name: "Profile contents", exact: true });
  const modified = await nav.getByRole("link", { name: "Routing", exact: true }).evaluate((node) => {
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true });
    node.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(modified).toBe(false);
  await action(page, "Reject active section: false").click();
  await nav.getByRole("link", { name: "Security", exact: true }).click();
  await expect(nav.getByRole("link", { name: "Overview", exact: true })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await expect(nav.getByRole("link", { name: "Security", exact: true })).not.toHaveAttribute("aria-current");
});
test("TOC document scrolling and invalid IDs use the same accessible contract", async ({ page }) => {
  await page.goto(url);
  await action(page, "Use document scrolling").click();
  const nav = page.getByRole("navigation", { name: "Profile contents", exact: true });
  await nav.getByRole("link", { name: "Routing", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Routing", exact: true })).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await action(page, "Duplicate section IDs").click();
  await expect(nav.getByRole("alert")).toHaveText("Section IDs must be unique");
  await expect(nav.getByRole("link")).toHaveCount(0);
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`services narrow ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${url}&mode=${mode}&clarity=${clarity}&font=20`);
      await expect(page.getByTestId("services-master-detail")).toHaveAttribute("data-rk-compact", "true");
      await action(page, "Open Alpha").click();
      await expect(action(page, "Back to list")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      await action(page, "Open shortcuts sheet").click();
      const dialog = page.getByRole("dialog", { name: "Application shortcuts", exact: true });
      await expect(dialog).toBeVisible();
      expect(await dialog.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
    });

test("prompt catches a rejected validator and leaves Cancel available", async ({ page }) => {
  await page.goto(url);
  await action(page, "Async prompt").click();
  const dialog = page.getByRole("dialog", { name: "Rename profile", exact: true });
  const input = dialog.getByRole("textbox", { name: "Profile name", exact: true });
  await input.fill("throw");
  await input.press("Enter");
  await expect(dialog.getByRole("alert")).toHaveText("Could not validate the value");
  await expect(dialog.getByRole("button", { name: "Cancel", exact: true })).toBeEnabled();
});
test("unmounting TOC restores temporary heading tabindex and stops scroll-spy callbacks", async ({
  page,
}) => {
  await page.goto(url);
  await page
    .getByRole("navigation", { name: "Profile contents", exact: true })
    .getByRole("link", { name: "Routing", exact: true })
    .click();
  const heading = page.getByRole("heading", { name: "Routing", exact: true });
  await expect(heading).toHaveAttribute("tabindex", "-1");
  await action(page, "Toggle contents").evaluate((node) => (node as HTMLButtonElement).click());
  await expect(heading).not.toHaveAttribute("tabindex", "-1");
  const count = await page.getByLabel("Active section requests", { exact: true }).innerText();
  await page.getByRole("article", { name: "Profile document", exact: true }).evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await page.waitForTimeout(100);
  await expect(page.getByLabel("Active section requests", { exact: true })).toHaveText(count);
});

test("a mounting Modal is kept visible when the same action requests a pane switch", async ({ page }) => {
  await compact(page);
  await action(page, "Open Alpha").click();
  await action(page, "Open dialog and return master").click();
  const dialog = page.getByRole("dialog", { name: "Resource dialog", exact: true });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((node) => node.contains(node.ownerDocument.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Resource list", exact: true })).toBeVisible();
});
