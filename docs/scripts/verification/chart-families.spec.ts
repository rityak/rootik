import { expect, type Locator, type Page, test } from "@playwright/test";

const url = "/?scenario=chart-families";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const line = (page: Page) => page.getByTestId("family-line");
const bars = (page: Page) => page.getByTestId("family-bars");
async function finiteGeometry(root: Locator) {
  const invalid = await root
    .locator(
      "svg [d],svg [x],svg [y],svg [width],svg [height],svg [cx],svg [cy],svg [x1],svg [x2],svg [y1],svg [y2],svg [r]",
    )
    .evaluateAll((nodes) =>
      nodes.flatMap((node) =>
        [...node.attributes]
          .filter(
            (attr) =>
              ["d", "x", "y", "width", "height", "cx", "cy", "x1", "x2", "y1", "y2", "r"].includes(
                attr.name,
              ) && /NaN|Infinity|undefined/.test(attr.value),
          )
          .map((attr) => attr.value),
      ),
    );
  expect(invalid).toEqual([]);
}
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  page.on("console", (message) => {
    if (message.type() === "error") throw new Error(message.text());
  });
});
test("LineChart has linear unfilled geometry while AreaChart retains area paths", async ({ page }) => {
  await page.goto(url);
  const lines = line(page);
  await expect(lines.locator(".rk-area-chart-fill,linearGradient")).toHaveCount(0);
  const path = await lines.locator(".rk-area-chart-line").first().getAttribute("d");
  expect(path).toContain(" L ");
  expect(path).not.toContain(" C ");
  await expect(page.getByTestId("family-area").locator(".rk-area-chart-fill")).toHaveCount(2);
  await expect(
    lines.getByRole("table", { name: "Traffic lines data", exact: true }).getByRole("row"),
  ).toHaveCount(6);
});
test("shared renderer supports smooth and step curves without adding a LineChart fill", async ({ page }) => {
  await page.goto(url);
  await button(page, "Smooth curves").click();
  expect(await line(page).locator(".rk-area-chart-line").first().getAttribute("d")).toContain(" C ");
  await button(page, "Step curves").click();
  const path = await line(page).locator(".rk-area-chart-line").first().getAttribute("d");
  expect(path).toContain(" H ");
  expect(path).toContain(" V ");
  await expect(line(page).locator(".rk-area-chart-fill,linearGradient")).toHaveCount(0);
});
test("LineChart null samples split paths and short series retain their real endpoint", async ({ page }) => {
  await page.goto(url);
  await button(page, "Sparse chart samples").click();
  const root = line(page),
    outgoing = root.locator('g.rk-area-chart-series[data-rk-series-idx="1"]');
  expect((await outgoing.locator("path").getAttribute("d"))?.match(/M /g)?.length).toBe(2);
  await expect(outgoing.locator("circle")).toHaveCount(2);
  const plot = root.getByRole("img", { name: "Traffic lines", exact: true });
  await plot.focus();
  await plot.press("Home");
  await expect(root.getByRole("button", { name: "Outgoing", exact: true })).toHaveAttribute(
    "aria-describedby",
  );
  await plot.press("ArrowRight");
  await expect(root.locator(".rk-area-chart-legend-item").filter({ hasText: "Outgoing" })).toContainText("—");
  await plot.press("End");
  await expect(outgoing.locator(".rk-area-chart-dot")).toHaveCount(0);
  await expect(root.getByRole("table").getByRole("row").nth(2)).toContainText("—");
});
test("LineChart keyboard inspection, Escape and data shrink keep valid active state", async ({ page }) => {
  await page.goto(url);
  const root = line(page),
    plot = root.getByRole("img", { name: "Traffic lines", exact: true });
  await plot.focus();
  await plot.press("Home");
  await expect(root.locator(".rk-area-chart-crosshair")).toHaveCount(1);
  await expect(root.locator(".rk-area-chart-time")).toHaveText("00:00");
  await plot.press("End");
  await expect(root.locator(".rk-area-chart-time")).toHaveText("00:04");
  await plot.press("Escape");
  await expect(root.locator(".rk-area-chart-crosshair")).toHaveCount(0);
  await button(page, "Single chart sample").click();
  await expect(root.locator("circle")).toHaveCount(1);
  await finiteGeometry(root);
  await expect(root.getByRole("table").getByRole("row")).toHaveCount(2);
});
test("Legend visibility is shared, keeps series tones stable and can restore all-hidden charts", async ({
  page,
}) => {
  await page.goto(url);
  const root = line(page);
  const color = await root
    .locator('g.rk-area-chart-series[data-rk-series-idx="1"]')
    .evaluate((node) => getComputedStyle(node).color);
  await root.getByRole("button", { name: "Incoming", exact: true }).click();
  await expect(root.getByRole("button", { name: "Incoming", exact: true })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(root.locator("g.rk-area-chart-series")).toHaveCount(1);
  expect(await root.locator("g.rk-area-chart-series").evaluate((node) => getComputedStyle(node).color)).toBe(
    color,
  );
  await root.getByRole("button", { name: "Outgoing", exact: true }).click();
  await expect(root.getByText("No data", { exact: true })).toBeVisible();
  await expect(
    bars(page)
      .getByRole("img", { name: "Route comparison", exact: true })
      .getByText("No data", { exact: true }),
  ).toBeVisible();
  await root.getByRole("button", { name: "Incoming", exact: true }).click();
  await expect(root.locator("g.rk-area-chart-series")).toHaveCount(1);
});
test("controlled Legend rejection restores pressed state and emits one request", async ({ page }) => {
  await page.goto(url);
  await button(page, "Reject chart changes: false").click();
  const legend = page.getByRole("group", { name: "Standalone series legend", exact: true });
  await legend.getByRole("button", { name: "Incoming", exact: true }).click();
  await expect(legend.getByRole("button", { name: "Incoming", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByLabel("Visibility change calls", { exact: true })).toHaveText("1");
  await expect(line(page).locator("g.rk-area-chart-series")).toHaveCount(2);
});
test("native fieldset disables interactive legend without submitting extra values", async ({ page }) => {
  await page.goto(url);
  await button(page, "Disable standalone legend").click();
  const legend = page.getByRole("group", { name: "Standalone series legend", exact: true });
  await expect(legend.getByRole("button", { name: "Incoming", exact: true })).toBeDisabled();
  await expect(legend.getByRole("button", { name: "Locked series", exact: true })).toBeDisabled();
  await page.goto("/?scenario=chart-contracts");
  await expect(page.getByLabel("Contract refs", { exact: true })).toHaveText("FIELDSET,DIV,DIV,UL,DIV");
  const own = page.getByRole("group", { name: "Contract legend", exact: true });
  await expect(own.getByRole("button", { name: "One", exact: true })).toHaveAttribute("aria-pressed", "true");
  await own.getByRole("button", { name: "One", exact: true }).click();
  await expect(page.getByLabel("Contract hidden payload", { exact: true })).toHaveText('["future","a"]');
  await expect(page.getByLabel("Contract submit count", { exact: true })).toHaveText("0");
  await expect(own.getByRole("button", { name: "Two", exact: true })).toContainText("—");
});
for (const mode of ["Extreme chart values", "Adjacent extreme bounds"])
  test(`finite geometry and unique axis ticks: ${mode}`, async ({ page }) => {
    await page.goto(url);
    await button(page, mode).click();
    await finiteGeometry(line(page));
    await finiteGeometry(bars(page));
    await finiteGeometry(page.getByTestId("family-area"));
    await expect(line(page).locator("g.rk-area-chart-series")).toHaveCount(1);
  });
test("BarChart groups signed data around zero and keeps zeros separate from missing", async ({ page }) => {
  await page.goto(url);
  await button(page, "Sparse chart samples").click();
  const root = bars(page);
  await expect(root.locator('g[data-rk-series="in"] rect.rk-bar')).toHaveCount(2);
  await expect(root.locator('g[data-rk-series="in"] line.rk-bar-zero')).toHaveCount(1);
  await expect(root.locator('g[data-rk-series="in"] [data-rk-category="delta"]')).toHaveCount(0);
  const positions = await root.locator('g[data-rk-series="in"]').evaluate((node) => {
    const baseline = Number(node.closest("svg")?.querySelector(".rk-bar-baseline")?.getAttribute("y1"));
    const rects = [...node.querySelectorAll("rect")].map((rect) => ({
      y: Number(rect.getAttribute("y")),
      h: Number(rect.getAttribute("height")),
    }));
    return { baseline, rects };
  });
  expect(positions.rects[0]?.y).toBeLessThan(positions.baseline);
  expect(positions.rects[1]?.y).toBeCloseTo(positions.baseline);
  await expect(
    root.getByRole("table", { name: "Route comparison data", exact: true }).getByRole("row").last(),
  ).toContainText("—");
});
test("horizontal bars use the same zero baseline and Up/Down keyboard categories", async ({ page }) => {
  await page.goto(url);
  await button(page, "Horizontal bars").click();
  const root = bars(page),
    plot = root.getByRole("img", { name: "Route comparison", exact: true });
  await plot.focus();
  await plot.press("Home");
  await expect(page.getByLabel("Active bar category", { exact: true })).toHaveText("alpha");
  await plot.press("ArrowDown");
  await expect(page.getByLabel("Active bar category", { exact: true })).toHaveText("beta");
  const data = await root.locator('g[data-rk-series="in"]').evaluate((node) => {
    const zero = Number(node.closest("svg")?.querySelector(".rk-bar-baseline")?.getAttribute("x1"));
    return {
      zero,
      rects: [...node.querySelectorAll("rect")].map((rect) => ({
        x: Number(rect.getAttribute("x")),
        w: Number(rect.getAttribute("width")),
      })),
    };
  });
  expect(data.rects[0]?.x).toBeCloseTo(data.zero);
  expect(data.rects[1]?.x).toBeLessThan(data.zero);
  await plot.press("Escape");
  await expect(page.getByLabel("Active bar category", { exact: true })).toHaveText("none");
});
test("BarChart pointer position maps to stable category IDs and owner rejection is respected", async ({
  page,
}) => {
  await page.goto(url);
  const plot = bars(page).getByRole("img", { name: "Route comparison", exact: true });
  await plot.scrollIntoViewIfNeeded();
  const rect = await plot.boundingBox();
  expect(rect).not.toBeNull();
  if (!rect) return;
  await page.mouse.move(rect.x + rect.width * 0.94, rect.y + rect.height / 2);
  await expect(page.getByLabel("Active bar category", { exact: true })).toHaveText("delta");
  await button(page, "Reject chart changes: false").click();
  await plot.focus();
  await plot.press("Home");
  await expect(page.getByLabel("Active bar category", { exact: true })).toHaveText("none");
});
test("uncontrolled bar defaults and reversed bounds retain finite geometry", async ({ page }) => {
  await page.goto("/?scenario=chart-contracts");
  const root = page.getByRole("img", { name: "Uncontrolled bars", exact: true }).locator("..");
  await expect(root.locator(".rk-area-chart-time")).toHaveText("Second");
  await finiteGeometry(root);
  await button(page, "Reverse bar bounds").click();
  await finiteGeometry(root);
  const lines = page.getByRole("img", { name: "Uncontrolled line", exact: true }).locator("..");
  await expect(lines.locator("g.rk-area-chart-series")).toHaveCount(1);
  await lines.getByRole("button", { name: "Two", exact: true }).click();
  await expect(lines.locator("g.rk-area-chart-series")).toHaveCount(2);
});
test("BarsList sorts stably, retains signed ratios and never mutates frozen app input", async ({ page }) => {
  await page.goto(url);
  const list = page.getByRole("list", { name: "Route ranking", exact: true });
  await button(page, "Sort ranking descending").click();
  expect(
    await list
      .locator("li[data-rk-item]")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-rk-item"))),
  ).toEqual(["gain", "equal", "zero", "loss", "missing", "invalid"]);
  await button(page, "Sort ranking ascending").click();
  expect(
    await list
      .locator("li[data-rk-item]")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-rk-item"))),
  ).toEqual(["loss", "zero", "gain", "equal", "missing", "invalid"]);
  await expect(list.locator('li[data-rk-item="zero"] .rk-bars-fill')).toHaveAttribute("data-rk-zero", "true");
  await expect(list.locator('li[data-rk-item="missing"] .rk-bars-fill')).toHaveCount(0);
  await button(page, "Restore ranking order").click();
  await list.getByRole("button", { name: /Gain Added capacity/ }).click();
  await expect(page.getByLabel("Activated chart item", { exact: true })).toHaveText("gain");
  await page.goto("/?scenario=chart-contracts");
  await expect(
    page.getByRole("list", { name: "Frozen ranking", exact: true }).locator("li[data-rk-item]"),
  ).toHaveCount(3);
});
test("Tracker supports one Tab stop, skips disabled intervals and announces status as text", async ({
  page,
}) => {
  await page.goto(url);
  const root = page.getByRole("toolbar", { name: "Weekly availability", exact: true });
  await expect(root.locator('button[tabindex="0"]')).toHaveCount(1);
  const monday = root.getByRole("button", { name: "Monday: Healthy", exact: true });
  await monday.focus();
  await monday.press("ArrowRight");
  await expect(root.getByRole("button", { name: "Tuesday: Maintenance", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(root.getByRole("button", { name: "Thursday: Failure", exact: true })).toBeFocused();
  await expect(root.locator(".rk-tracker-hud")).toHaveText("ThursdayFailure");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Activated chart item", { exact: true })).toHaveText("day4");
});
test("Tracker RTL and data removal repair focus, keyboard inspection overrides hover", async ({ page }) => {
  await page.goto(url);
  await button(page, "RTL tracker").click();
  const root = page.getByRole("toolbar", { name: "Weekly availability", exact: true });
  const monday = root.getByRole("button", { name: "Monday: Healthy", exact: true });
  await monday.hover();
  await monday.focus();
  await monday.press("ArrowLeft");
  const tuesday = root.getByRole("button", { name: "Tuesday: Maintenance", exact: true });
  await expect(tuesday).toBeFocused();
  await expect(root.locator(".rk-tracker-hud")).toHaveText("TuesdayMaintenance");
  await button(page, "Remove inspected interval").evaluate((node) => (node as HTMLButtonElement).click());
  await expect(monday).toBeFocused();
  await page.goto("/?scenario=chart-contracts");
  await button(page, "Disable all intervals").click();
  await expect(
    page.getByRole("toolbar", { name: "Contract intervals", exact: true }).locator('button[tabindex="0"]'),
  ).toHaveCount(0);
});
test("duplicate IDs and empty collections are explicit across chart families", async ({ page }) => {
  await page.goto(url);
  await button(page, "Duplicate chart IDs").click();
  await expect(line(page).getByRole("alert")).toHaveText("Series IDs must be unique");
  await expect(bars(page).getByRole("alert")).toHaveText("Category and series IDs must be unique");
  await expect(
    page.getByRole("list", { name: "Route ranking", exact: true }).getByRole("alert"),
  ).toBeVisible();
  await expect(
    page.getByRole("toolbar", { name: "Weekly availability", exact: true }).getByRole("alert"),
  ).toBeVisible();
  await button(page, "Duplicate chart IDs").click();
  await button(page, "Empty charts").click();
  await expect(line(page).getByText("No data", { exact: true })).toBeVisible();
  await expect(
    bars(page)
      .getByRole("img", { name: "Route comparison", exact: true })
      .getByText("No data", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("toolbar", { name: "Weekly availability", exact: true })).toContainText(
    "No intervals",
  );
});
test("static charts retain data tables and remove plot Tab stops", async ({ page }) => {
  await page.goto(url);
  await button(page, "Static chart mode").click();
  await expect(line(page).getByRole("img", { name: "Traffic lines", exact: true })).not.toHaveAttribute(
    "tabindex",
  );
  await expect(bars(page).getByRole("img", { name: "Route comparison", exact: true })).not.toHaveAttribute(
    "tabindex",
  );
  await expect(line(page).getByRole("table")).toBeAttached();
});
test("plot ResizeObservers disconnect on unmount and bind once to remounted nodes", async ({ page }) => {
  await page.addInitScript(() => {
    const Original = window.ResizeObserver,
      plots = new Set<Element>();
    Object.defineProperty(window, "observedChartPlots", { value: plots });
    window.ResizeObserver = class extends Original {
      private own = new Set<Element>();
      observe(target: Element, options?: ResizeObserverOptions) {
        super.observe(target, options);
        if (target.matches(".rk-area-chart-plot")) {
          plots.add(target);
          this.own.add(target);
        }
      }
      unobserve(target: Element) {
        super.unobserve(target);
        plots.delete(target);
        this.own.delete(target);
      }
      disconnect() {
        super.disconnect();
        for (const target of this.own) plots.delete(target);
        this.own.clear();
      }
    };
  });
  await page.goto(url);
  const count = () =>
    page.evaluate(() => (window as unknown as { observedChartPlots: Set<Element> }).observedChartPlots.size);
  expect(await count()).toBe(3);
  await button(page, "Unmount plots").click();
  expect(await count()).toBe(0);
  await button(page, "Mount plots").click();
  expect(await count()).toBe(3);
  await finiteGeometry(line(page));
});
for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`charts narrow ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce", contrast: "more" });
      await page.goto(`${url}&mode=${mode}&clarity=${clarity}&font=20`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      await finiteGeometry(line(page));
      await finiteGeometry(bars(page));
      await button(page, "Horizontal bars").click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      await expect(line(page).locator("linearGradient")).toHaveCount(0);
      expect(
        await bars(page)
          .locator('.rk-chart-swatch[data-rk-marker="square"]')
          .evaluateAll((nodes) =>
            nodes.every((node) => Number.parseFloat(getComputedStyle(node).height) > 2),
          ),
      ).toBe(true);
    });

test("extreme formatted values and accessible data tables stay inside 360px at 20px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(`${url}&font=20`);
  await button(page, "Extreme chart values").click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await expect(line(page).getByRole("table")).toBeAttached();
  await finiteGeometry(line(page));
});

test("static BarChart keeps a default category and does not emit pointer or blur changes", async ({
  page,
}) => {
  await page.goto("/?scenario=chart-contracts");
  await button(page, "Static contract bars").click();
  const plot = page.getByRole("img", { name: "Uncontrolled bars", exact: true });
  await plot.hover();
  await button(page, "After chart contracts").hover();
  await expect(plot.locator("..").locator(".rk-area-chart-time")).toHaveText("Second");
  await expect(page.getByLabel("Contract bar calls", { exact: true })).toHaveText("0");
});

test("reduced transparency independently removes area/selection fills and leaves status backgrounds opaque", async ({
  page,
}) => {
  await page.goto(`${url}&clarity=rich`);
  const plot = bars(page).getByRole("img", { name: "Route comparison", exact: true });
  await plot.focus();
  await plot.press("Home");
  const session = await page.context().newCDPSession(page);
  try {
    await session.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    expect(await page.evaluate(() => matchMedia("(prefers-reduced-transparency: reduce)").matches)).toBe(
      true,
    );
    expect(
      await bars(page)
        .locator(".rk-bar-selection")
        .evaluate((node) => getComputedStyle(node).fill),
    ).toBe("none");
    expect(
      await page
        .getByTestId("family-area")
        .locator(".rk-area-chart-fill")
        .first()
        .evaluate((node) => getComputedStyle(node).display),
    ).toBe("none");
    const alpha = await page
      .getByTestId("family-tracker")
      .getByRole("button")
      .first()
      .evaluate((node) => {
        const canvas = node.ownerDocument.createElement("canvas");
        canvas.width = canvas.height = 1;
        const context = canvas.getContext("2d");
        if (!context) return -1;
        context.fillStyle = getComputedStyle(node).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        return context.getImageData(0, 0, 1, 1).data[3];
      });
    expect(alpha).toBe(255);
  } finally {
    await session.detach();
  }
});
