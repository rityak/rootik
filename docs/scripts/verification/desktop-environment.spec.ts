import { expect, type Page, test } from "@playwright/test";
import { windowRect } from "../../../src/desktop/window-model";

const messages = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  messages.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/?scenario=desktop-environment");
});
test.afterEach(({ page }) => expect(messages.get(page)).toEqual([]));
test("window keyboard movement/resize and rejected ownership preserve native fields", async ({ page }) => {
  await page.getByRole("button", { name: "Open Inspector", exact: true }).click();
  const window = page.getByRole("dialog", { name: "Inspector", exact: true });
  const move = window.getByRole("button", { name: "Move Inspector" });
  await move.focus();
  await move.press("ArrowRight");
  await expect(page.getByLabel("Window geometry", { exact: true })).toContainText('"x":42');
  await window.getByRole("textbox", { name: "Inspector draft" }).fill("edited");
  await window.getByRole("button", { name: "Resize Inspector" }).press("ArrowDown");
  await expect(page.getByLabel("Window geometry", { exact: true })).toContainText('"height":270');
  await page
    .getByRole("button", { name: "Reject desktop changes" })
    .evaluate((node: HTMLButtonElement) => node.click());
  await move.press("ArrowRight");
  await expect(page.getByLabel("Window geometry", { exact: true })).toContainText('"x":42');
  await expect(window.getByRole("textbox")).toHaveValue("edited");
});
test("window pointer drafts commit once and Escape cancels captured movement", async ({ page }) => {
  await page.getByRole("button", { name: "Open Inspector", exact: true }).click();
  const handle = page.getByRole("button", { name: "Move Inspector" });
  const box = await handle.boundingBox();
  if (!box) throw new Error("Missing handle");
  await page.mouse.move(box.x + 30, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x + 90, box.y + 52);
  await expect(page.getByLabel("Window geometry", { exact: true })).toContainText('"x":32');
  await page.mouse.up();
  await expect(page.getByLabel("Window geometry", { exact: true })).toContainText('"x":92');
  const current = await handle.boundingBox();
  if (!current) throw new Error("Missing handle");
  await page.mouse.move(current.x + 30, current.y + 12);
  await page.mouse.down();
  await page.mouse.move(current.x + 70, current.y + 42);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(page.getByLabel("Window geometry", { exact: true })).toContainText('"x":92');
});
test("multiple windows use explicit activation and retain local popup/focus lifecycle", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open Inspector", exact: true });
  await trigger.click();
  await page.getByRole("button", { name: "Open Notes", exact: true }).click();
  await expect(page.getByLabel("Active window", { exact: true })).toHaveText("b");
  await page.getByRole("button", { name: "Close Notes" }).click();
  await page.getByRole("button", { name: "Inspector actions" }).click();
  await expect(page.getByRole("button", { name: "Local inspector action" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Inspector actions" })).toBeFocused();
  await page.getByRole("button", { name: "Close Inspector" }).click();
  await expect(trigger).toBeFocused();
});
test("window normalization handles all finite bounds without mutating input", () => {
  const input = Object.freeze({ x: Infinity, y: -200, width: Number.NaN, height: Number.MAX_VALUE });
  const rect = windowRect(input, { width: 100, height: 80 });
  expect(rect).toEqual({ x: 0, y: 0, width: 100, height: 80 });
  expect(input.x).toBe(Infinity);
});
test("Dock reuses native roving and skips disabled actions; separators stay semantic", async ({ page }) => {
  const dock = page.getByRole("toolbar", { name: "Workspace dock" });
  await expect(dock.getByRole("separator")).toHaveCount(1);
  await expect(dock.locator('button[tabindex="0"]')).toHaveCount(1);
  await dock.getByRole("button", { name: "Overview", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(dock.getByRole("button", { name: "Workspace settings" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Dock selection", { exact: true })).toHaveText("settings");
});
test("PowerButton expresses app-owned pressed, busy and retry states with native disabled", async ({
  page,
}) => {
  expect(
    await page.locator(".rk-power-glyph").evaluate((node) => node.getBoundingClientRect().width),
  ).toBeGreaterThan(10);
  await page.getByRole("button", { name: "Connect", exact: true }).click();
  await expect(page.getByRole("button", { name: "Connected", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("button", { name: "Power pending" }).click();
  const pending = page.getByRole("button", { name: "Connecting", exact: true });
  await expect(pending).toBeDisabled();
  await expect(pending).toHaveAttribute("aria-busy", "true");
  await page.getByRole("button", { name: "Power error" }).click();
  await expect(page.getByRole("button", { name: "Retry connection", exact: true })).toBeEnabled();
});
test("HoverCard preview leaves focus unchanged, bridges hover gap and supports interactive pin/escape", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Route details", exact: true });
  await trigger.hover();
  const card = page.getByRole("dialog", { name: "Route details card", exact: true });
  await expect(card).toBeVisible();
  await expect(card.getByRole("textbox")).not.toBeFocused();
  await card.hover();
  await expect(card).toBeVisible();
  await trigger.click();
  await expect(card.getByRole("textbox")).toBeFocused();
  await card.getByRole("button", { name: "Inspect route" }).click();
  await expect(page.getByLabel("Card inspections", { exact: true })).toHaveText("1");
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
test("HoverCard disabled/unmounted previews cancel pending timers and controlled rejection stays closed", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Route details", exact: true });
  await trigger.dispatchEvent("pointerenter");
  await page
    .getByRole("button", { name: "Mount hover card" })
    .evaluate((node: HTMLButtonElement) => node.click());
  await page.waitForTimeout(180);
  await expect(page.getByRole("dialog", { name: "Route details card" })).toHaveCount(0);
  await expect(page.getByLabel("Hover requests", { exact: true })).toHaveText("0");
  await page.getByRole("button", { name: "Mount hover card" }).click();
  await page.getByRole("button", { name: "Disable hover card" }).click();
  await expect(trigger).toBeDisabled();
  await page.getByRole("button", { name: "Disable hover card" }).click();
  await page.getByRole("button", { name: "Reject desktop changes" }).click();
  await trigger.hover();
  await expect.poll(() => page.getByLabel("Hover requests", { exact: true }).innerText()).toBe("1");
  await expect(page.getByRole("dialog", { name: "Route details card" })).toHaveCount(0);
});
test("Tour navigates keyed targets, updates missing states, finishes once and restores launch focus", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Start workspace tour" });
  await trigger.click();
  let dialog = page.getByRole("dialog", { name: "Workspace overview", exact: true });
  await expect(page.locator(".rk-tour-outline")).toHaveCount(1);
  await dialog.getByRole("button", { name: "Next", exact: true }).click();
  dialog = page.getByRole("dialog", { name: "Connection address", exact: true });
  await expect(page.getByLabel("Accepted tour step", { exact: true })).toHaveText("connection");
  await dialog.getByRole("button", { name: "Remove current target" }).click();
  await expect(dialog.getByRole("status")).toContainText("unavailable");
  await expect(page.locator(".rk-tour-outline")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Next", exact: true }).click();
  dialog = page.getByRole("dialog", { name: "Optional resource", exact: true });
  await dialog.getByRole("button", { name: "Finish", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.getByLabel("Finished tours", { exact: true })).toHaveText("1");
});
test("Tour observers and frames are cleaned when the journey closes", async ({ page }) => {
  await page.addInitScript(() => {
    const Original = window.ResizeObserver;
    let live = 0;
    Object.defineProperty(window, "desktopLiveObservers", { get: () => live });
    window.ResizeObserver = class extends Original {
      private active = true;
      constructor(callback: ResizeObserverCallback) {
        super(callback);
        live++;
      }
      disconnect() {
        if (this.active) {
          this.active = false;
          live--;
        }
        super.disconnect();
      }
    };
  });
  await page.reload();
  const count = () =>
    page.evaluate(() => (window as Window & { desktopLiveObservers?: number }).desktopLiveObservers ?? 0);
  await expect.poll(count).toBe(0);
  await page.getByRole("button", { name: "Start workspace tour" }).click();
  await expect.poll(count).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect.poll(count).toBe(0);
});
test("Tour controlled rejection retains accepted step and removed IDs fall back without callbacks", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Reject desktop changes" }).click();
  await page.getByRole("button", { name: "Start workspace tour" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Workspace overview", exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Remove first tour step" })
    .evaluate((node: HTMLButtonElement) => node.click());
  await expect(page.getByRole("dialog", { name: "Connection address", exact: true })).toBeVisible();
  await expect(page.getByLabel("Accepted tour step", { exact: true })).toHaveText("overview");
  await page.keyboard.press("Escape");
  await expect(page.locator(".rk-tour-outline")).toHaveCount(0);
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`desktop windows/tour narrow large type ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 });
      await page.goto(`/?scenario=desktop-environment&mode=${mode}&clarity=${clarity}&font=20`);
      await page.getByRole("button", { name: "Extreme window geometry" }).click();
      await page.getByRole("button", { name: "Open Inspector", exact: true }).click();
      const window = page.getByRole("dialog", { name: "Inspector", exact: true });
      await expect(window).toBeInViewport({ ratio: 0.99 });
      await window.getByRole("button", { name: "Close Inspector" }).click();
      await page.getByRole("button", { name: "Start workspace tour" }).click();
      await expect(page.getByRole("dialog")).toBeInViewport({ ratio: 0.99 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    });
