import { expect, type Page, test } from "@playwright/test";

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
const contracts = "/?scenario=workbench-contracts";

test("native progress and meter normalize bounds without losing semantics", async ({ page }) => {
  await page.goto(contracts);
  const progress = page.getByRole("progressbar", { name: "Clamped", exact: true });
  await expect(progress).toHaveAttribute("value", "100");
  await expect(page.getByRole("progressbar", { name: "Indeterminate" })).not.toHaveAttribute("value");
  await expect(page.getByRole("progressbar", { name: "Indeterminate" })).toHaveAttribute("max", "100");
  await expect(page.getByRole("progressbar", { name: "Unknown" })).not.toHaveAttribute("aria-valuenow");
  expect(await page.getByRole("progressbar", { name: "Extreme" }).getAttribute("aria-valuenow")).toBe(
    String(Number.MAX_VALUE),
  );
  const meter = page.getByRole("meter", { name: "Reversed" });
  await expect(meter).toHaveAttribute("min", "-10");
  await expect(meter).toHaveAttribute("max", "10");
  await expect(meter).toHaveAttribute("value", "10");
  await expect(meter).toHaveAttribute("low", "-7");
  await expect(meter).toHaveAttribute("high", "7");
  expect(
    await page.getByRole("meter", { name: "Equal" }).evaluate((el) => {
      const m = el as HTMLMeterElement;
      return m.max > m.min;
    }),
  ).toBe(true);
  await expect(page.getByRole("status", { name: "Named spinner" })).toBeVisible();
  expect(await page.locator(".rk-skeleton").getAttribute("aria-hidden")).toBe("true");
  expect(
    await page
      .locator(".rk-feedback-fill")
      .first()
      .evaluate((el) => el.getAttribute("style")),
  ).toContain("100%");
});

test("DataState moves through loading, empty, error/retry and lazy ready", async ({ page }) => {
  await page.goto("/?scenario=workbench");
  await expect(page.getByRole("status").filter({ hasText: "Загрузка заданий" })).toHaveCount(1);
  await expect(page.getByRole("textbox", { name: "Поиск задания" })).toHaveCount(0);
  await page.getByRole("button", { name: "Пустой ответ" }).click();
  await expect(page.getByText("Заданий пока нет")).toBeVisible();
  await page.getByRole("button", { name: "Сбой запроса" }).click();
  await expect(page.getByRole("alert")).toContainText("Узел не ответил");
  await page.getByRole("button", { name: "Повторить запрос" }).click();
  await expect(page.getByRole("textbox", { name: "Поиск задания" })).toBeVisible();
  await page.getByRole("button", { name: "Запустить", exact: true }).click();
  await expect(page.getByLabel("Результат действия")).toHaveText("Задание запущено");
});

test("BusyOverlay preserves inputs and portals, ignores inert layers on Escape and hotkey", async ({
  page,
}) => {
  await page.goto(contracts);
  const input = page.getByRole("textbox", { name: "Preserved" });
  await input.fill("edited");
  await page.getByRole("button", { name: "Inner menu", exact: true }).click();
  await expect(page.getByRole("menuitem", { name: "Inner item" })).toBeVisible();
  // Model an async update without an outside pointer dismissal.
  await page.getByRole("button", { name: "Toggle busy" }).evaluate((el) => (el as HTMLButtonElement).click());
  const localMenu = page.locator(".rk-busy-content .rk-menu");
  expect(await localMenu.evaluate((el) => !!el.closest("[inert]"))).toBe(true);
  await page.getByRole("button", { name: "Outer menu", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Outer menu", exact: true })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(localMenu).toHaveCount(1);
  expect(
    await input.evaluate((el) => {
      (el as HTMLInputElement).focus();
      return el.ownerDocument.activeElement === el;
    }),
  ).toBe(false);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog", { name: "Outer commands" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Toggle busy" }).click();
  await expect(input).toHaveValue("edited");
  await input.focus();
  await expect(input).toBeFocused();
});

test("native modal descendants escape ancestor inert and keep popup Escape local", async ({ page }) => {
  await page.goto(contracts);
  await page.getByRole("button", { name: "Toggle busy" }).click();
  await page.getByRole("button", { name: "Open busy drawer" }).click();
  const drawer = page.getByRole("dialog", { name: "Busy drawer" });
  await expect(drawer).toBeVisible();
  // Browser hit testing exercises the native modal exception to ancestor inert.
  const target = await page.getByRole("button", { name: "Drawer menu", exact: true }).boundingBox();
  if (!target) throw new Error("Missing drawer trigger");
  await page.mouse.click(target.x + target.width / 2, target.y + target.height / 2);
  await expect(page.getByRole("menuitem", { name: "Drawer item" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
});

test("Pagination is bounded, controlled and keeps real modified links", async ({ page, context }) => {
  await page.goto(contracts);
  const nav = page.getByRole("navigation", { name: "Fixture pages" });
  expect(await nav.locator("a,button").count()).toBeLessThanOrEqual(7);
  await expect(nav.getByRole("button", { name: "Previous page" })).toBeDisabled();
  const next = nav.getByRole("link", { name: "Next page" });
  await expect(next).toHaveAttribute("href", "?scenario=workbench-contracts&page=2");
  await next.click();
  await expect(page.getByLabel("Page", { exact: true })).toHaveText("2");
  expect(page.url()).not.toContain("page=2");
  await expect(nav.locator('[aria-current="page"]')).toHaveText("2");
  const opened = context.waitForEvent("page");
  await next.click({ modifiers: ["Control"] });
  const newPage = await opened;
  await newPage.waitForLoadState();
  expect(newPage.url()).toContain("page=3");
  await newPage.close();
  await expect(page.getByLabel("Page", { exact: true })).toHaveText("2");
  await nav.getByRole("link", { name: "Page 1000000", exact: true }).click();
  await expect(nav.getByRole("button", { name: "Next page" })).toBeDisabled();
  await expect(page.getByRole("navigation", { name: "Empty pages" })).toHaveCount(0);
  await expect(
    page.getByRole("navigation", { name: "Breadcrumbs" }).locator('[aria-current="page"]'),
  ).toHaveText("Current");
});

test("Stepper preserves ordered list semantics and normal keyboard buttons", async ({ page }) => {
  await page.goto(contracts);
  const steps = page.getByRole("list", { name: "Interactive steps" });
  await expect(steps.getByRole("button", { name: /Third/ })).toBeDisabled();
  await steps.getByRole("button", { name: /Second/ }).focus();
  await page.keyboard.press("Enter");
  await expect(steps.locator('[aria-current="step"]')).toContainText("Second");
  await expect(page.getByRole("list", { name: "Static steps" }).getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Static steps" })).toContainText("Completed");
});

test("Password reveal keeps selection, native FormData and default reset", async ({ page }) => {
  await page.goto(contracts);
  const secret = page.getByLabel("Secret", { exact: true });
  await secret.focus();
  await secret.evaluate((el) => (el as HTMLInputElement).setSelectionRange(1, 4, "backward"));
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(secret).toHaveAttribute("type", "text");
  await expect(secret).toBeFocused();
  expect(
    await secret.evaluate((el) => {
      const input = el as HTMLInputElement;
      return [input.selectionStart, input.selectionEnd, input.selectionDirection];
    }),
  ).toEqual([1, 4, "backward"]);
  await secret.fill("changed");
  await page.getByRole("button", { name: "Submit controls", exact: true }).click();
  await expect(page.getByLabel("Form result")).toHaveText(
    '[["host","localhost"],["secret","changed"],["controlled","owner"]]',
  );
  await page.getByRole("button", { name: "Reset controls" }).click();
  await expect(secret).toHaveAttribute("type", "password");
  await expect(secret).toHaveValue("abcdef");
  await expect(page.getByLabel("Controlled secret", { exact: true })).toHaveAttribute("type", "text");
});

test("disabled Fieldset blocks both split actions and password reveal; canceled reset keeps state", async ({
  page,
}) => {
  await page.goto(contracts);
  await page.getByRole("button", { name: "Extra action" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.getByRole("button", { name: "Toggle disabled" }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Extra action" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Show password" })).toBeDisabled();
  await page.getByRole("button", { name: "Toggle disabled" }).click();
  await page.getByRole("button", { name: "Show password" }).click();
  await page.getByRole("button", { name: "Cancel reset: false" }).click();
  await page.getByRole("button", { name: "Reset controls" }).click();
  await expect(page.getByLabel("Secret", { exact: true })).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Extra action" }).click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Events", { exact: true })).toHaveText("1");
});

async function mockCopy(page: Page, mode: "success" | "failure" | "pending") {
  await page.evaluate((mode) => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: (value: string) => {
          Object.assign(window, { copiedValue: value });
          if (mode === "failure") return Promise.reject(new Error("Denied"));
          if (mode === "pending")
            return new Promise<void>((resolve) => Object.assign(window, { finishCopy: resolve }));
          return Promise.resolve();
        },
      },
    });
  }, mode);
}
test("CopyButton reports actual success and failure and clears its timer", async ({ page }) => {
  await page.goto(contracts);
  await mockCopy(page, "success");
  await page.getByRole("button", { name: "Copy fixture" }).click();
  await expect(page.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
  await expect(page.getByLabel("Events", { exact: true })).toHaveText("1");
  expect(await page.evaluate(() => (window as Window & { copiedValue?: string }).copiedValue)).toBe("first");
  await expect(page.getByRole("button", { name: "Copy fixture" })).toBeVisible();
  await mockCopy(page, "failure");
  await page.getByRole("button", { name: "Copy fixture" }).click();
  await expect(page.getByLabel("Events", { exact: true })).toHaveText("11");
  await expect(page.getByRole("button", { name: "Copy failed" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy fixture" })).toBeVisible();
});
test("CopyButton ignores pending results after value changes or unmount", async ({ page }) => {
  await page.goto(contracts);
  await mockCopy(page, "pending");
  await page.getByRole("button", { name: "Copy fixture" }).click();
  await expect(page.getByRole("button", { name: "Copy fixture" })).toBeDisabled();
  await page.getByRole("button", { name: "Change copy" }).click();
  await page.evaluate(() => (window as Window & { finishCopy?: () => void }).finishCopy?.());
  await expect(page.getByLabel("Events", { exact: true })).toHaveText("0");
  await expect(page.getByRole("button", { name: "Copy fixture" })).toBeEnabled();
  await page.getByRole("button", { name: "Copy fixture" }).click();
  await page.getByRole("button", { name: "Mount copy" }).click();
  await page.evaluate(() => (window as Window & { finishCopy?: () => void }).finishCopy?.());
  await page.getByRole("button", { name: "Mount copy" }).click();
  await expect(page.getByLabel("Events", { exact: true })).toHaveText("0");
});

test("Highlight treats Unicode and regex metacharacters as literal safe text", async ({ page }) => {
  await page.goto(contracts);
  const highlight = page.getByTestId("highlight");
  await expect(highlight.locator("mark")).toHaveText(["<img", "Ёж", "[a+b]", "🙂"]);
  await expect(highlight.locator("img,script")).toHaveCount(0);
  await expect(highlight).toHaveText("<img src=x onerror=alert(1)> Ёж [a+b] İi 🙂");
  await expect(page.getByRole("list", { name: "Fixture events" }).getByRole("listitem")).toHaveCount(2);
  await expect(page.locator(".rk-timeline time")).toHaveAttribute("datetime", "2026-12-08");
});
test("Truncate enables a focus tooltip only after measured text overflow", async ({ page }) => {
  await page.goto(contracts);
  const text = page.getByTestId("truncate");
  await expect(text).not.toHaveAttribute("tabindex");
  await page.getByRole("button", { name: "Change text" }).click();
  await expect(text).toHaveAttribute("tabindex", "0");
  await text.focus();
  await expect(page.getByRole("tooltip")).toContainText("A very long text");
  await page.getByRole("button", { name: "Change text" }).click();
  await expect(text).not.toHaveAttribute("tabindex");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.getByRole("button", { name: "Change text" }).click();
  await page.setViewportSize({ width: 2200, height: 900 });
  await page.getByRole("button", { name: "Change width" }).click();
  await expect(text).not.toHaveAttribute("tabindex");
});

for (const mode of ["dark", "light"] as const)
  for (const clarity of ["rich", "minimal"] as const) {
    test(`Drawer workflow at 360px / 20px ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(`/?scenario=workbench&mode=${mode}&clarity=${clarity}&font=20`);
      await page.getByRole("button", { name: "Настроить задание" }).click();
      const drawer = page.getByRole("dialog", { name: "Настройки задания" });
      await expect(drawer).toBeVisible();
      expect(await drawer.locator(".rk-stepper").evaluate((el) => getComputedStyle(el).flexDirection)).toBe(
        "column",
      );
      expect(
        await drawer.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
        }),
      ).toBe(true);
      const picker = page.getByRole("combobox", { name: "Профиль узла" });
      await picker.fill("Запад");
      await page.keyboard.press("Enter");
      await picker.fill("");
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("listbox")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(drawer).toBeVisible();
      await expect(page.getByRole("listbox")).toHaveCount(0);
      await page.getByRole("button", { name: "Сохранить задание" }).click();
      await expect(drawer).toHaveCount(0);
      await expect(page.getByLabel("Результат действия")).toHaveText("Сохранено: east.rootik.local");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
test("initial-open Drawer restores focus and backdrop dismisses side geometry", async ({ page }) => {
  await page.goto("/?scenario=workbench&initial");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const trigger = page.getByRole("button", { name: "Настроить задание" });
  await trigger.click();
  await page.getByRole("button", { name: "Закрыть настройки" }).click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.mouse.click(10, 10);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("feedback animations respect provider clarity and each reduced preference", async ({ page }) => {
  await page.goto(contracts);
  const animation = () =>
    page
      .locator(".rk-spinner-mark")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
  expect(await animation()).toBe("rk-feedback-spin");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await animation()).toBe("none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => document.querySelector(".rk-root")?.setAttribute("data-rk-clarity", "minimal"));
  expect(await animation()).toBe("none");
  await page.evaluate(() => document.querySelector(".rk-root")?.setAttribute("data-rk-clarity", "rich"));
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
  });
  expect(await animation()).toBe("none");
});

for (const side of ["left", "right", "top", "bottom"] as const) {
  test(`Drawer ${side} anchors to its viewport edge`, async ({ page }) => {
    await page.goto(`${contracts}&side=${side}`);
    await page.getByRole("button", { name: "Open busy drawer" }).click();
    const drawer = page.getByRole("dialog", { name: "Busy drawer" });
    const box = await drawer.boundingBox();
    if (!box) throw new Error("Missing drawer");
    const viewport = page.viewportSize();
    if (!viewport) throw new Error("Missing viewport");
    if (side === "left" || side === "top") expect(box.x).toBe(0);
    if (side === "right") expect(box.x + box.width).toBe(viewport.width);
    if (side === "top") expect(box.y).toBe(0);
    if (side === "bottom") expect(box.y + box.height).toBe(viewport.height);
    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
  });
}

test("controlled reveal stays with the owner on native reset", async ({ page }) => {
  await page.goto(contracts);
  await page.getByRole("button", { name: "Hide password" }).click();
  const input = page.getByLabel("Controlled secret", { exact: true });
  await expect(input).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Reset controls" }).click();
  await expect(input).toHaveAttribute("type", "password");
  await expect(input).toHaveValue("owner");
});
