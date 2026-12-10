import { expect, type Page, test } from "@playwright/test";

const url = "/?scenario=content-signals";
const reference = Date.UTC(2026, 11, 9);
const output = (page: Page, name: string) => page.getByLabel(name, { exact: true });
async function timed(page: Page) {
  await page.clock.install({ time: reference });
  await page.clock.pauseAt(reference + 1000);
  await page.goto(url);
  await expect(output(page, "Zero completions")).toHaveText("1");
}
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  page.on("console", (message) => {
    if (message.type() === "error") throw new Error(message.text());
  });
});
test("elapsed timer pauses and resumes accumulated time without announcing every tick", async ({ page }) => {
  await timed(page);
  const elapsed = output(page, "Elapsed session");
  await expect(elapsed).toHaveText("01:01");
  await expect(elapsed).toHaveAttribute("aria-live", "off");
  await page.clock.runFor(5000);
  await expect(elapsed).toHaveText("01:01");
  await page.getByRole("button", { name: "Start timers", exact: true }).click();
  await page.clock.runFor(3000);
  await expect(elapsed).toHaveText("01:04");
  await page.getByRole("button", { name: "Pause timers", exact: true }).click();
  await page.clock.runFor(20000);
  await expect(elapsed).toHaveText("01:04");
  await page.getByRole("button", { name: "Start timers", exact: true }).click();
  await page.clock.runFor(2000);
  await expect(elapsed).toHaveText("01:06");
});
test("countdown stops at zero, completes once in StrictMode and re-arms only on reset", async ({ page }) => {
  await timed(page);
  await page.getByRole("button", { name: "Start timers", exact: true }).click();
  await page.clock.runFor(5000);
  await expect(output(page, "Countdown session")).toHaveText("00:00");
  await expect(output(page, "Countdown completions")).toHaveText("1");
  await page.clock.runFor(20000);
  await page.getByRole("button", { name: "Pause timers", exact: true }).click();
  await page.getByRole("button", { name: "Start timers", exact: true }).click();
  await expect(output(page, "Countdown completions")).toHaveText("1");
  await page.getByRole("button", { name: "Reset timers", exact: true }).click();
  await expect(output(page, "Countdown session")).toHaveText("00:05");
  await page.clock.runFor(5000);
  await expect(output(page, "Countdown completions")).toHaveText("2");
  await expect(output(page, "Zero completions")).toHaveText("1");
});
test("changing countdown configuration invalidates the old run and unmount cancels work", async ({
  page,
}) => {
  await timed(page);
  await page.getByRole("button", { name: "Start timers", exact: true }).click();
  await page.clock.runFor(2000);
  await page.getByRole("button", { name: "Extend countdown", exact: true }).click();
  await expect(output(page, "Countdown session")).toHaveText("00:10");
  await page.clock.runFor(5000);
  await expect(output(page, "Countdown session")).toHaveText("00:05");
  await expect(output(page, "Countdown completions")).toHaveText("0");
  await page.getByRole("button", { name: "Remove timers", exact: true }).click();
  await page.clock.runFor(20000);
  await expect(output(page, "Countdown completions")).toHaveText("0");
});
test("timer rejects invalid time and preserves a supplied formatter", async ({ page }) => {
  await timed(page);
  await expect(output(page, "Custom time format")).toHaveText("elapsed: 3661500ms");
  await page.getByRole("button", { name: "Start timers", exact: true }).click();
  await page.getByRole("button", { name: "Invalid time", exact: true }).click();
  await expect(output(page, "Countdown session")).toHaveText("Invalid time");
  await expect(output(page, "Countdown session")).toHaveAttribute("aria-invalid", "true");
  await page.clock.runFor(10000);
  await expect(output(page, "Countdown completions")).toHaveText("0");
  await page.getByRole("button", { name: "Extend countdown", exact: true }).click();
  await expect(output(page, "Countdown session")).toHaveText("00:10");
});
test("multiple timers share one clock, suspend in a hidden document and clean up the last subscription", async ({
  page,
}) => {
  await timed(page);
  await page.evaluate(() => {
    const active = new Set<number>();
    const set = window.setInterval.bind(window),
      clear = window.clearInterval.bind(window);
    Object.defineProperty(window, "signalIntervals", { value: active });
    window.setInterval = ((handler: TimerHandler, delay?: number, ...args: unknown[]) => {
      const id = set(handler, delay, ...args);
      if (delay === 1000) active.add(id);
      return id;
    }) as typeof window.setInterval;
    window.clearInterval = ((id?: number) => {
      if (id !== undefined) active.delete(id);
      clear(id);
    }) as typeof window.clearInterval;
  });
  const intervals = () =>
    page.evaluate(() => (window as unknown as { signalIntervals: Set<number> }).signalIntervals.size);
  expect(await intervals()).toBe(0);
  await page.getByRole("button", { name: "Start timers", exact: true }).click();
  expect(await intervals()).toBe(1);
  await page.clock.runFor(1000);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(await intervals()).toBe(0);
  await page.clock.runFor(20000);
  await expect(output(page, "Countdown completions")).toHaveText("0");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(output(page, "Countdown session")).toHaveText("00:00");
  await expect(output(page, "Countdown completions")).toHaveText("1");
  await expect(output(page, "Elapsed session")).toHaveText("01:22");
  await page.getByRole("button", { name: "Remove timers", exact: true }).click();
  expect(await intervals()).toBe(0);
});
test("Spoiler measures actual overflow and connects its toggle to the mounted viewport", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByTestId("short-spoiler").getByRole("button")).toHaveCount(0);
  const root = page.getByTestId("main-spoiler"),
    trigger = root.getByRole("button", { name: "Show details", exact: true });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  const id = await trigger.getAttribute("aria-controls");
  expect(id).toBeTruthy();
  expect(await root.locator(".rk-spoiler-viewport").getAttribute("id")).toBe(id);
  const size = await root.locator(".rk-spoiler-viewport").evaluate((node) => ({
    height: node.getBoundingClientRect().height,
    font: Number.parseFloat(getComputedStyle(node).fontSize),
  }));
  expect(size.height).toBeLessThanOrEqual(size.font * 6 + 1);
  await expect(root.getByRole("textbox", { name: "Detail note", exact: true })).toHaveCount(1);
});
test("Spoiler keeps one mounted child and preserves editing across collapse and expansion", async ({
  page,
}) => {
  await page.goto(url);
  const root = page.getByTestId("main-spoiler"),
    note = root.getByRole("textbox", { name: "Detail note", exact: true });
  await root.getByRole("button", { name: "Show details", exact: true }).click();
  await note.fill("Keep my draft");
  await root.getByRole("button", { name: "Hide details", exact: true }).click();
  await expect(root.getByRole("button", { name: "Show details", exact: true })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await root.getByRole("button", { name: "Show details", exact: true }).click();
  await expect(note).toHaveValue("Keep my draft");
  await expect(note).toHaveCount(1);
});
test("focusing clipped content reveals it before keyboard editing", async ({ page }) => {
  await page.goto(url);
  const root = page.getByTestId("main-spoiler"),
    note = root.getByRole("textbox", { name: "Detail note", exact: true });
  await note.focus();
  await expect(root.getByRole("button", { name: "Hide details", exact: true })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(note).toBeFocused();
  const visible = await note.evaluate((node) => {
    const clip = node.closest(".rk-spoiler-viewport")?.getBoundingClientRect(),
      r = node.getBoundingClientRect();
    return !!clip && r.top >= clip.top && r.bottom <= clip.bottom;
  });
  expect(visible).toBe(true);
});
test("controlled rejection preserves preference while focused content temporarily stays revealed", async ({
  page,
}) => {
  await page.goto(url);
  const root = page.getByTestId("controlled-spoiler"),
    note = root.getByRole("textbox", { name: "Controlled detail note", exact: true });
  await page.getByRole("button", { name: "Reject disclosure changes: false", exact: true }).click();
  await root.getByRole("button", { name: "Show controlled details", exact: true }).click();
  await expect(root.getByRole("button", { name: "Show controlled details", exact: true })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(output(page, "Disclosure requests")).toHaveText("1");
  await note.focus();
  await expect(root.getByRole("button", { name: "Hide controlled details", exact: true })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(output(page, "Disclosure requests")).toHaveText("2");
  await note.press("Tab");
  await expect(root.getByRole("button", { name: "Show controlled details", exact: true })).toBeFocused();
});
test("external collapse cannot clip a focused controlled field", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Expand controlled disclosure", exact: true }).click();
  const root = page.getByTestId("controlled-spoiler"),
    note = root.getByRole("textbox", { name: "Controlled detail note", exact: true });
  await note.focus();
  await page
    .getByRole("button", { name: "Collapse controlled disclosure", exact: true })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(note).toBeFocused();
  await expect(root.getByRole("button", { name: "Hide controlled details", exact: true })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page.getByRole("textbox", { name: "After content signals", exact: true }).focus();
  await expect(root.getByRole("button", { name: "Show controlled details", exact: true })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});
test("Spoiler remeasures changing content, CSS limits and available width", async ({ page }) => {
  await page.goto(url);
  const root = page.getByTestId("main-spoiler");
  await page.getByRole("button", { name: "Raise content limit", exact: true }).click();
  await expect(root.getByRole("button", { name: "Show details", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Restore content limit", exact: true }).click();
  await expect(root.getByRole("button", { name: "Show details", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Shorten content", exact: true }).click();
  await expect(root.getByRole("button")).toHaveCount(0);
  await page.getByRole("button", { name: "Narrow content", exact: true }).click();
  await expect(root.getByRole("button", { name: "Show details", exact: true })).toBeVisible();
});
test("Spoiler local popup and native dialog preserve focus and portal ownership", async ({ page }) => {
  await page.goto(url);
  const root = page.getByTestId("main-spoiler");
  await root.getByRole("button", { name: "Show details", exact: true }).click();
  await root.getByRole("button", { name: "Detail actions", exact: true }).click();
  await expect(root.getByRole("menuitem", { name: "Copy detail", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await root.getByRole("button", { name: "Open detail dialog", exact: true }).click();
  const dialog = root.getByRole("dialog", { name: "Detail dialog", exact: true });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((node) => node.matches(":modal"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(root.getByRole("button", { name: "Open detail dialog", exact: true })).toBeFocused();
});
test("Indicator max display retains its full accessible label and leaves child actions native", async ({
  page,
}) => {
  await page.goto(url);
  const root = page.getByTestId("inbox-indicator");
  await expect(root.getByRole("img", { name: "137 unread messages", exact: true })).toHaveText("99+");
  await root.getByRole("button", { name: "Inbox", exact: true }).click();
  await expect(output(page, "Inbox clicks")).toHaveText("1");
  await root.getByRole("button", { name: "Inbox", exact: true }).focus();
  await expect(root.getByRole("button", { name: "Inbox", exact: true })).toBeFocused();
});
test("Indicator zero, invalid count, dot and visibility have distinct states", async ({ page }) => {
  await page.goto(url);
  const root = page.getByTestId("inbox-indicator");
  await page.getByRole("button", { name: "Reset notifications", exact: true }).click();
  await expect(root.getByRole("img")).toHaveCount(0);
  await page.getByRole("button", { name: "Show zero", exact: true }).click();
  await expect(root.getByRole("img", { name: "0 unread messages", exact: true })).toHaveText("0");
  await page.getByRole("button", { name: "Invalid count", exact: true }).click();
  await expect(root.getByRole("img")).toHaveCount(0);
  await page.getByRole("button", { name: "Dot mode", exact: true }).click();
  await expect(root.getByRole("img", { name: "New messages", exact: true })).toBeVisible();
  await expect(root.locator(".rk-badge")).toHaveCount(0);
  await page.getByRole("button", { name: "Toggle marker", exact: true }).click();
  await expect(root.getByRole("img")).toHaveCount(0);
  await expect(root.getByRole("button", { name: "Inbox", exact: true })).toBeVisible();
});
test("Indicator logical corners mirror horizontally in RTL and preserve circle overlap", async ({ page }) => {
  await page.goto(url);
  for (const rtl of [false, true]) {
    if (rtl) await page.getByRole("button", { name: "RTL notifications", exact: true }).click();
    for (const placement of ["top-start", "top-end", "bottom-start", "bottom-end"]) {
      const rect = await page.getByTestId(`placement-${placement}`).evaluate((node) => {
        const a = node.getBoundingClientRect(),
          b = node.querySelector(".rk-indicator-marker")?.getBoundingClientRect();
        return {
          centerX: a.x + a.width / 2,
          centerY: a.y + a.height / 2,
          x: b ? b.x + b.width / 2 : 0,
          y: b ? b.y + b.height / 2 : 0,
        };
      });
      expect(rect.x > rect.centerX).toBe(placement.endsWith("end") !== rtl);
      expect(rect.y > rect.centerY).toBe(placement.startsWith("bottom"));
    }
  }
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`signals narrow ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce", contrast: "more" });
      await page.goto(`${url}&mode=${mode}&clarity=${clarity}&font=20`);
      await expect(
        page.getByTestId("main-spoiler").getByRole("button", { name: "Show details", exact: true }),
      ).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      await page
        .getByTestId("main-spoiler")
        .getByRole("button", { name: "Show details", exact: true })
        .click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    });

test("native hidden applies to the indicator wrapper and its child", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Toggle whole indicator", exact: true }).click();
  await expect(page.getByTestId("inbox-indicator")).toBeHidden();
  await page.getByRole("button", { name: "Toggle whole indicator", exact: true }).click();
  await expect(
    page.getByTestId("inbox-indicator").getByRole("button", { name: "Inbox", exact: true }),
  ).toBeVisible();
});
