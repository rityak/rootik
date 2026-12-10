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

for (const mode of ["dark", "light"] as const) {
  test(`default series colors distinguish multiple streams in ${mode}`, async ({ page }) => {
    await page.goto(`/?scenario=data&mode=${mode}`);
    const chart = page.getByRole("img", { name: "Разные длины" }).locator("..");
    const colors = await chart
      .locator("g.rk-area-chart-series")
      .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).color));
    expect(new Set(colors).size).toBe(2);
    expect(
      await chart
        .locator(".rk-area-chart-legend-item")
        .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).color)),
    ).toEqual(colors);
    expect(
      await chart
        .locator("linearGradient")
        .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).color)),
    ).toEqual(colors);
  });
}

test("sparse samples show where a short series ends and where NaN breaks a stream", async ({ page }) => {
  await page.goto("/?scenario=chart-regression");
  const chart = page.getByTestId("unequal-chart");
  const plot = chart.getByRole("img");
  await plot.focus();
  await page.keyboard.press("End");
  const sampleXs = () =>
    chart
      .locator("g.rk-area-chart-series")
      .evaluateAll((nodes) =>
        nodes.map((node) =>
          [...node.querySelectorAll("circle")]
            .map((point) => Number(point.getAttribute("cx")))
            .sort((a, b) => a - b),
        ),
      );
  const [initialFull, , initialControl] = await sampleXs();
  expect(initialControl).toEqual(initialFull);
  await page.getByRole("button", { name: "Имитировать пропуск", exact: true }).click();
  await expect(page.getByText("Пропуск в 00:01:", { exact: false })).toBeVisible();
  const [full = [], short = [], gap = []] = await sampleXs();
  expect(full).toHaveLength(5);
  expect(short).toEqual(full.slice(0, 3));
  expect(gap).toEqual([full[0], full[2], full[3], full[4]]);
  await expect(chart.locator(".rk-area-chart-series-val").nth(1)).toHaveText("—");
  const shortLine = chart.locator("g.rk-area-chart-series").nth(1).locator(".rk-area-chart-line");
  await expect(shortLine).toHaveAttribute("stroke-dasharray", "4 3");
  expect(
    await chart
      .locator(".rk-area-chart-legend-item")
      .nth(1)
      .locator(".rk-area-chart-swatch")
      .evaluate((node) => getComputedStyle(node).borderTopStyle),
  ).toBe("dashed");
  await page.getByRole("button", { name: "Добавить измерения", exact: true }).click();
  const [extendedFull, extendedShort] = await sampleXs();
  expect(extendedShort).toEqual(extendedFull);
  await expect(chart.locator(".rk-area-chart-series-val").nth(1)).toHaveText("2");
  await page.getByRole("button", { name: "Восстановить измерение", exact: true }).click();
  const [restoredFull, , restoredControl] = await sampleXs();
  expect(restoredControl).toEqual(restoredFull);
});

test("long legend names, values and units stay inside a narrow 20px chart", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto("/?scenario=chart-regression");
  await page.getByRole("button", { name: "Шрифт 20px", exact: true }).click();
  const chart = page.getByRole("img", { name: "Длинные значения и подписи" }).locator("..");
  await expect(chart.locator(".rk-area-chart-series-name")).toHaveText(
    "ОченьДлинныйИдентификаторНаблюдаемогоПодключенияБезПробелов",
  );
  const layout = await chart.evaluate((node) => {
    const bounds = node.getBoundingClientRect();
    const legend = [
      ...node.querySelectorAll(".rk-area-chart-series-name,.rk-area-chart-series-val,.rk-area-chart-time"),
    ];
    return {
      within: legend.every((element) => {
        const r = element.getBoundingClientRect();
        return r.left >= bounds.left - 1 && r.right <= bounds.right + 1;
      }),
      overflow: document.documentElement.scrollWidth > innerWidth,
    };
  });
  expect(layout).toEqual({ within: true, overflow: false });
});
