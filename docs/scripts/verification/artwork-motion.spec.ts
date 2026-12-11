import { expect, type Page, test } from "@playwright/test";

const messages = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  messages.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/?scenario=artwork-motion");
});
test.afterEach(({ page }) => expect(messages.get(page)).toEqual([]));
test("six native refs, decorative/named semantics and baked masks contain no live filters", async ({
  page,
}) => {
  await expect(page.getByLabel("Artwork native refs", { exact: true })).toHaveText(
    "svg,DIV,DIV,DIV,SPAN,SPAN",
  );
  await expect(page.getByRole("img", { name: "Network artwork", exact: true })).toBeVisible();
  await expect(page.getByTestId("decorative-artwork")).toHaveAttribute("aria-hidden", "true");
  expect(
    await page
      .getByTestId("standalone-artwork-backdrop")
      .evaluate((node) => getComputedStyle(node).maskImage),
  ).toContain("data:image/svg+xml");
  await expect(page.locator("filter,animate,canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Foreground action", exact: true }).click();
  await expect(page.getByLabel("Artwork foreground clicks", { exact: true })).toHaveText("1");
});
test("MotionLayer preserves native contents while hidden/inert removes focusability", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Preserved motion draft" });
  await input.fill("kept");
  await page.getByRole("button", { name: "Toggle motion content" }).click();
  await expect(page.getByTestId("main-motion")).toHaveAttribute("hidden");
  await expect(page.getByTestId("main-motion")).toHaveAttribute("inert");
  await expect(input).toHaveCount(0);
  await page.getByRole("button", { name: "Toggle motion content" }).click();
  await expect(input).toHaveValue("kept");
});
test("RollingNumber keeps exact accessible signed/zero/missing/extreme values", async ({ page }) => {
  const text = page.getByTestId("main-rolling-number").locator(".rk-sr-only");
  for (const [button, value] of [
    ["Signed number", "-1234.5"],
    ["Zero number", "0"],
    ["Missing number", "—"],
    ["Extreme number", String(Number.MAX_VALUE)],
  ]) {
    await page.getByRole("button", { name: button, exact: true }).click();
    await expect(text).toHaveText(value ?? "");
  }
});
test("rapid numeric updates and artwork changes never wait for an old timer", async ({ page }) => {
  await page.getByRole("button", { name: "Increment number" }).evaluate((node: HTMLButtonElement) => {
    node.click();
    node.click();
    node.click();
  });
  await expect(page.getByTestId("main-rolling-number").locator(".rk-sr-only")).toHaveText("123");
  const original = await page.getByTestId("named-artwork").locator("path").getAttribute("d");
  await page.getByRole("button", { name: "Cycle artwork" }).click();
  expect(await page.getByTestId("named-artwork").locator("path").getAttribute("d")).not.toBe(original);
  await expect(page.getByTestId("standalone-artwork-backdrop")).toHaveAttribute("data-rk-artwork", "grid");
});
test("nested rich Provider retains sheen inside minimal while outer backdrop is absent", async ({ page }) => {
  expect(
    await page.getByTestId("outer-shimmer").evaluate((node) => getComputedStyle(node).backgroundImage),
  ).toBe("none");
  expect(
    await page.getByTestId("inner-shimmer").evaluate((node) => getComputedStyle(node).backgroundImage),
  ).toContain("gradient");
  await expect(page.getByTestId("outer-artwork-backdrop")).toBeHidden();
  await page.getByRole("button", { name: "Toggle sheen" }).click();
  expect(
    await page.getByTestId("main-shimmer").evaluate((node) => getComputedStyle(node).backgroundImage),
  ).toBe("none");
});
for (const preference of ["prefers-reduced-motion", "prefers-reduced-transparency"])
  test(`independent ${preference} disables motion and sheen while preserving readable content`, async ({
    page,
  }) => {
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setEmulatedMedia", {
      features: [
        { name: preference, value: "reduce" },
        {
          name:
            preference === "prefers-reduced-motion"
              ? "prefers-reduced-transparency"
              : "prefers-reduced-motion",
          value: "no-preference",
        },
      ],
    });
    await page.reload();
    await page.getByRole("button", { name: "Increment number" }).click();
    for (const id of ["main-motion", "main-shimmer", "inner-motion", "inner-shimmer"])
      expect(await page.getByTestId(id).evaluate((node) => getComputedStyle(node).animationName)).toBe(
        "none",
      );
    expect(
      await page.getByTestId("main-shimmer").evaluate((node) => getComputedStyle(node).backgroundImage),
    ).toBe("none");
    expect(await page.getByTestId("main-shimmer").evaluate((node) => getComputedStyle(node).color)).not.toBe(
      "rgba(0, 0, 0, 0)",
    );
    for (const track of await page.getByTestId("main-rolling-number").locator(".rk-number-track").all())
      expect(await track.evaluate((node) => getComputedStyle(node).animationName)).toBe("none");
    if (preference === "prefers-reduced-transparency")
      await expect(page.getByTestId("standalone-artwork-backdrop")).toBeHidden();
    await session.detach();
  });
test("forced colors retain readable text and fixed QR scan contrast", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  expect(
    await page.getByTestId("main-shimmer").evaluate((node) => getComputedStyle(node).backgroundImage),
  ).toBe("none");
  await page.goto("/?scenario=media");
  expect(await page.locator(".rk-qr-paper").evaluate((node) => getComputedStyle(node).fill)).toBe(
    "rgb(255, 255, 255)",
  );
  expect(await page.locator(".rk-qr-ink").evaluate((node) => getComputedStyle(node).fill)).toBe(
    "rgb(0, 0, 0)",
  );
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`artwork/motion narrow large type ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 });
      await page.goto(`/?scenario=artwork-motion&mode=${mode}&clarity=${clarity}&font=20`);
      await page.getByRole("button", { name: "Extreme number" }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      if (clarity === "minimal") {
        expect(
          await page.getByTestId("main-shimmer").evaluate((node) => getComputedStyle(node).backgroundImage),
        ).toBe("none");
        await expect(page.getByTestId("standalone-artwork-backdrop")).toBeHidden();
      }
    });
