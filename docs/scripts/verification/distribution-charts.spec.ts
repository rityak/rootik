import { expect, type Locator, type Page, test } from "@playwright/test";

const url = "/?scenario=distribution-charts",
  contracts = "/?scenario=distribution-contracts";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const histogram = (page: Page) => page.getByTestId("distribution-histogram");
const scatter = (page: Page) => page.getByTestId("distribution-scatter");
const matrix = (page: Page) => page.getByTestId("distribution-heatmap");
const tree = (page: Page) => page.getByTestId("distribution-treemap");
const messages = new WeakMap<Page, string[]>();
const cell = (root: Locator, id: string) => root.locator(`td[data-rk-cell="${id}"] button`);
const plot = (root: Locator) => root.getByRole("img");

async function finiteGeometry(root: Locator) {
  expect(
    await root
      .locator("svg")
      .evaluateAll((nodes) =>
        nodes.flatMap((svg) =>
          [svg, ...svg.querySelectorAll("*")].flatMap((node) =>
            [...node.attributes]
              .filter(
                (attribute) =>
                  [
                    "viewBox",
                    "d",
                    "x",
                    "y",
                    "cx",
                    "cy",
                    "x1",
                    "x2",
                    "y1",
                    "y2",
                    "width",
                    "height",
                    "r",
                    "transform",
                  ].includes(attribute.name) && /NaN|Infinity|undefined/.test(attribute.value),
              )
              .map((attribute) => attribute.value),
          ),
        ),
      ),
  ).toEqual([]);
}
async function binCounts(root: Locator) {
  return root
    .locator(".rk-histogram-bin")
    .evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute("data-rk-count"))));
}
async function area(root: Locator, id: string) {
  return root
    .locator(`.rk-treemap-leaf[data-rk-root="${id}"]`)
    .evaluateAll((nodes) =>
      nodes.reduce(
        (sum, node) => sum + Number(node.getAttribute("width")) * Number(node.getAttribute("height")),
        0,
      ),
    );
}

test.beforeEach(({ page }) => {
  const errors: string[] = [];
  messages.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
});
test.afterEach(({ page }) => expect(messages.get(page)).toEqual([]));

test("four distribution exports expose real refs, native tables and mounted ID references", async ({
  page,
}) => {
  await page.goto(url);
  await expect(page.getByLabel("Distribution refs", { exact: true })).toHaveText("DIV,DIV,DIV,DIV");
  await expect(histogram(page).getByRole("table")).toHaveCount(2);
  for (const root of [scatter(page), matrix(page), tree(page)])
    await expect(root.getByRole("table")).toHaveCount(1);
  for (const root of [histogram(page), scatter(page), tree(page)]) {
    await expect(plot(root)).toHaveCount(1);
    await finiteGeometry(root);
  }
  expect(
    await page.evaluate(() => {
      const nodes = [...document.querySelectorAll("[id]")];
      return (
        new Set(nodes.map((node) => node.id)).size === nodes.length &&
        [...document.querySelectorAll("[aria-labelledby],[aria-describedby]")].every((node) =>
          ["aria-labelledby", "aria-describedby"].every((attribute) =>
            (node.getAttribute(attribute) ?? "")
              .split(/\s+/)
              .filter(Boolean)
              .every((id) => document.getElementById(id)),
          ),
        )
      );
    }),
  ).toBe(true);
});

test("histogram numeric intervals conserve counts, close the final edge and retain missing/outside samples", async ({
  page,
}) => {
  await page.goto(url);
  const root = histogram(page);
  expect(await binCounts(root)).toEqual([2, 1, 4]);
  const widths = await root
    .locator("rect.rk-histogram-bin")
    .evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute("width"))));
  expect((widths[0] ?? 0) / (widths[1] ?? 1)).toBeCloseTo(2);
  expect((widths[2] ?? 0) / (widths[1] ?? 1)).toBeCloseTo(3);
  await expect(root.locator('[data-rk-bin="hist:1:4:closed"]')).toHaveAttribute("data-rk-count", "4");
  const samples = root.getByRole("table", { name: "Request latency distribution samples", exact: true });
  await expect(samples.getByRole("row")).toHaveCount(11);
  await expect(samples.getByRole("row").nth(7)).toContainText("[1 ms, 4 ms]");
  await expect(samples.getByRole("row").last()).toContainText("Outside domain");
  await expect(samples.getByRole("row").nth(8)).toContainText("—");
});

test("histogram accepted keyboard and pointer inspection use stable boundary IDs", async ({ page }) => {
  await page.goto(url);
  const root = histogram(page),
    target = plot(root),
    active = page.getByLabel("Active histogram bin", { exact: true });
  await target.focus();
  await target.press("Home");
  await expect(active).toHaveText("hist:-2:0:open");
  await target.press("ArrowRight");
  await expect(active).toHaveText("hist:0:1:open");
  await target.press("End");
  await expect(active).toHaveText("hist:1:4:closed");
  await target.press("Escape");
  await expect(active).toHaveText("none");
  const rect = await root.locator('[data-rk-bin="hist:0:1:open"]').boundingBox();
  if (!rect) throw new Error("Histogram bin not measured");
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await expect(active).toHaveText("hist:0:1:open");
});

test("controlled inspection rejection leaves accepted histogram/scatter/matrix/treemap unchanged", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Reject changes").click();
  for (const root of [histogram(page), scatter(page), tree(page)]) {
    await plot(root).focus();
    await plot(root).press("Home");
  }
  await cell(matrix(page), "cpu-noon").press("Enter");
  for (const label of [
    "Active histogram bin",
    "Active scatter point",
    "Active matrix cell",
    "Active treemap leaf",
  ])
    await expect(page.getByLabel(label, { exact: true })).toHaveText("none");
  await expect(page.getByLabel("Distribution active requests", { exact: true })).toHaveText("4");
  await expect(cell(matrix(page), "cpu-noon")).toHaveAttribute("aria-pressed", "false");
});

for (const label of ["Invalid bin edges", "Reversed bin edges"])
  test(`histogram rejects malformed edges: ${label}`, async ({ page }) => {
    await page.goto(contracts);
    await button(page, label).click();
    const root = page.getByTestId("contract-histogram");
    await expect(root.getByRole("alert")).toContainText("strictly increasing");
    await button(page, "Restore bins").click();
    expect(await binCounts(root)).toEqual([2, 1, 4]);
  });

test("equal samples form one impulse and preserve their exact count instead of a broad fake bin", async ({
  page,
}) => {
  await page.goto(contracts);
  await button(page, "Constant bins").click();
  const root = page.getByTestId("contract-histogram");
  await expect(root.locator(".rk-histogram-impulse")).toHaveCount(1);
  await expect(root.locator("rect.rk-histogram-bin")).toHaveCount(0);
  expect(await binCounts(root)).toEqual([3]);
  await expect(root.getByRole("table", { name: "Contract histogram bins", exact: true })).toContainText(
    "[5]",
  );
  await finiteGeometry(root);
});
for (const label of ["Adjacent bins", "Subnormal bins"])
  test(`automatic boundaries remain finite and deduplicated: ${label}`, async ({ page }) => {
    await page.goto(contracts);
    await button(page, label).click();
    const root = page.getByTestId("contract-histogram");
    await finiteGeometry(root);
    const bins = await root.locator(".rk-histogram-bin").evaluateAll((nodes) =>
      nodes.map((node) => ({
        id: node.getAttribute("data-rk-bin"),
        from: Number(node.getAttribute("data-rk-from")),
        to: Number(node.getAttribute("data-rk-to")),
        count: Number(node.getAttribute("data-rk-count")),
      })),
    );
    expect(new Set(bins.map((bin) => bin.id)).size).toBe(bins.length);
    expect(
      bins.every((bin) => Number.isFinite(bin.from) && Number.isFinite(bin.to) && bin.to > bin.from),
    ).toBe(true);
    expect(bins.reduce((sum, bin) => sum + bin.count, 0)).toBe(label === "Adjacent bins" ? 2 : 4);
  });

test("scatter full-pair domains, input-order keyboard and raw coordinate table remain independent", async ({
  page,
}) => {
  await page.goto(url);
  const root = scatter(page);
  await expect(root.locator(".rk-scatter-point")).toHaveCount(7);
  await expect(root.getByRole("table").getByRole("row")).toHaveCount(10);
  await expect(root.getByRole("table")).toContainText("100");
  const yValues = await root.locator('[data-rk-axis="y"] title').allTextContents();
  expect(yValues).not.toContain("100 MB/s");
  await plot(root).focus();
  await plot(root).press("Home");
  await expect(page.getByLabel("Active scatter point", { exact: true })).toHaveText("n1");
  await plot(root).press("ArrowRight");
  await expect(page.getByLabel("Active scatter point", { exact: true })).toHaveText("n2");
  await plot(root).press("End");
  await expect(page.getByLabel("Active scatter point", { exact: true })).toHaveText("s3");
  await plot(root).press("Escape");
  await expect(page.getByLabel("Active scatter point", { exact: true })).toHaveText("none");
});

test("scatter clips original out-of-domain coordinates without inventing edge points", async ({ page }) => {
  await page.goto(url);
  await button(page, "Clip XY").click();
  const root = scatter(page);
  await expect(root.locator(".rk-scatter-point")).toHaveCount(5);
  await expect(root.locator('[data-rk-point="n3"],[data-rk-point="n-out"]')).toHaveCount(0);
  await expect(root.getByRole("table").getByRole("row")).toHaveCount(10);
  await expect(root.getByRole("table")).toContainText("North outside");
  await finiteGeometry(root);
});

test("scatter nearest-point threshold and coincident ties inspect the first input point", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Clip XY").click();
  const root = scatter(page);
  const point = await root.locator('[data-rk-point="n2"]').boundingBox();
  if (!point) throw new Error("Scatter point not measured");
  await page.mouse.move(point.x + point.width / 2, point.y + point.height / 2);
  await expect(page.getByLabel("Active scatter point", { exact: true })).toHaveText("n2");
  const box = await plot(root).boundingBox();
  if (!box) throw new Error("Scatter plot not measured");
  await page.mouse.move(box.x + 1, box.y + 1);
  await expect(page.getByLabel("Active scatter point", { exact: true })).toHaveText("none");
});

test("scatter visibility retains tones and all raw rows, restores empty charts and shares branch preferences", async ({
  page,
}) => {
  await page.goto(url);
  const root = scatter(page);
  const color = await root.locator('[data-rk-point="s1"]').evaluate((node) => getComputedStyle(node).color);
  await root.getByRole("button", { name: "North", exact: true }).click();
  await expect(root.locator('.rk-scatter-point[data-rk-series="north"]')).toHaveCount(0);
  expect(await root.locator('[data-rk-point="s1"]').evaluate((node) => getComputedStyle(node).color)).toBe(
    color,
  );
  await expect(root.getByRole("table").getByRole("row")).toHaveCount(10);
  await expect(tree(page).locator('[data-rk-root="north"]')).toHaveCount(0);
  await root.getByRole("button", { name: "South", exact: true }).click();
  await expect(plot(root).getByText("No data", { exact: true })).toBeVisible();
  await root.getByRole("button", { name: "North", exact: true }).click();
  await expect(root.locator(".rk-scatter-point")).toHaveCount(4);
});

test("controlled visibility rejection emits one request without changing native pressed states", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Reject changes").click();
  const root = scatter(page);
  await root.getByRole("button", { name: "North", exact: true }).click();
  await expect(root.getByRole("button", { name: "North", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByLabel("Distribution visibility requests", { exact: true })).toHaveText("1");
  await expect(root.locator(".rk-scatter-point")).toHaveCount(7);
});

test("removed scatter identities do not inspect a different point at their former index", async ({
  page,
}) => {
  await page.goto(url);
  const root = scatter(page);
  await plot(root).focus();
  await plot(root).press("Home");
  await plot(root).press("ArrowRight");
  await button(page, "Remove data").evaluate((node) => (node as HTMLButtonElement).click());
  await expect(root.locator('.rk-scatter-point[data-rk-active="true"]')).toHaveCount(0);
  await expect(root.locator(".rk-numeric-hud")).not.toContainText("North peak");
  await plot(root).press("ArrowRight");
  await expect(page.getByLabel("Active scatter point", { exact: true })).toHaveText("n1");
});

test("heatmap native headers, real zero and missing cells retain readable values and discrete intensity", async ({
  page,
}) => {
  await page.goto(url);
  const root = matrix(page),
    table = root.getByRole("table", { name: "Resource use matrix", exact: true });
  await expect(table.getByRole("columnheader")).toHaveCount(4);
  await expect(table.getByRole("rowheader")).toHaveCount(3);
  await expect(table.getByRole("cell")).toHaveCount(9);
  await expect(root.locator('[data-rk-cell="cpu-am"]')).toHaveAttribute("data-rk-zero");
  await expect(root.locator('[data-rk-cell="cpu-am"]')).toContainText("0");
  await expect(root.locator('[data-rk-cell="cpu-pm"]')).toContainText("—");
  await expect(root.locator('td[data-rk-row="disk"][data-rk-column="evening"]')).toContainText("—");
  const levels = await root
    .locator("td[data-rk-intensity]")
    .evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute("data-rk-intensity"))));
  expect(levels.every((value) => Number.isInteger(value) && value >= 0 && value <= 4)).toBe(true);
});

test("heatmap roving focus is separate from activation and skips disabled coordinates", async ({ page }) => {
  await page.goto(url);
  const root = matrix(page);
  await expect(root.locator('button[tabindex="0"]')).toHaveCount(1);
  await cell(root, "cpu-am").focus();
  await cell(root, "cpu-am").press("ArrowRight");
  await expect(cell(root, "cpu-noon")).toBeFocused();
  await expect(page.getByLabel("Active matrix cell", { exact: true })).toHaveText("none");
  await cell(root, "cpu-noon").press("Enter");
  await expect(page.getByLabel("Active matrix cell", { exact: true })).toHaveText("cpu-noon");
  await cell(root, "cpu-noon").press("ArrowDown");
  await expect(cell(root, "disk-noon")).toBeFocused();
  await cell(root, "disk-noon").press("Control+Home");
  await expect(cell(root, "cpu-am")).toBeFocused();
  await expect(page.getByLabel("Distribution submits", { exact: true })).toHaveText("0");
});

test("heatmap arrows follow RTL and repair external focused-cell removal", async ({ page }) => {
  await page.goto(url);
  await button(page, "RTL matrix").click();
  const root = matrix(page);
  await cell(root, "cpu-am").focus();
  await cell(root, "cpu-am").press("ArrowLeft");
  await expect(cell(root, "cpu-noon")).toBeFocused();
  await button(page, "Remove data").evaluate((node) => (node as HTMLButtonElement).click());
  await expect(cell(root, "cpu-noon")).toHaveCount(0);
  expect(await root.evaluate((node) => node.contains(node.ownerDocument.activeElement))).toBe(true);
});

test("native fieldset disables matrix buttons while defaults and legend actions never submit forms", async ({
  page,
}) => {
  await page.goto(contracts);
  const root = page.getByTestId("contract-heatmap");
  await expect(cell(root, "r1c1")).toHaveAttribute("aria-pressed", "true");
  await cell(root, "r1c3").press("Enter");
  await expect(page.getByLabel("Distribution contract active payload", { exact: true })).toHaveText("r1c3");
  await button(page, "Disable matrix").click();
  for (const item of await root.getByRole("button").all()) await expect(item).toBeDisabled();
  await page
    .getByTestId("contract-scatter")
    .getByRole("button", { name: "Second series", exact: true })
    .click();
  await expect(page.getByLabel("Distribution contract hidden payload", { exact: true })).toHaveText(
    '["future"]',
  );
  await expect(page.getByLabel("Distribution contract submits", { exact: true })).toHaveText("0");
});
for (const label of ["Duplicate matrix cell", "Orphan matrix cell", "Bound matrix cells"])
  test(`matrix validates coordinates and bounds: ${label}`, async ({ page }) => {
    await page.goto(contracts);
    await button(page, label).click();
    await expect(page.getByTestId("contract-heatmap").getByRole("alert")).toBeVisible();
    await button(page, "Restore matrix").click();
    await expect(page.getByTestId("contract-heatmap").getByRole("table")).toHaveCount(1);
  });

test("treemap derives branch weights from leaves and preserves full paths, zero and missing quantities", async ({
  page,
}) => {
  await page.goto(url);
  const root = tree(page);
  await expect(root.locator(".rk-treemap-leaf")).toHaveCount(4);
  await expect(
    root.locator(
      'rect[data-rk-node="north-zero"],rect[data-rk-node="north-missing"],rect[data-rk-node="south-negative"]',
    ),
  ).toHaveCount(0);
  expect((await area(root, "north")) / (await area(root, "south"))).toBeCloseTo(10 / 3, 1);
  const table = root.getByRole("table");
  await expect(table).toContainText("Pool");
  await expect(table).toContainText("Late");
  await expect(table.getByRole("row").filter({ hasText: "Zero" })).toContainText("0");
  await expect(table.getByRole("row").filter({ hasText: "Negative" })).toContainText("—");
  await finiteGeometry(root);
});

test("treemap leaf keyboard and pointer inspection retain accepted stable identities", async ({ page }) => {
  await page.goto(url);
  const root = tree(page),
    target = plot(root),
    active = page.getByLabel("Active treemap leaf", { exact: true });
  await target.focus();
  await target.press("Home");
  await expect(active).toHaveText("north-main");
  await target.press("End");
  await expect(active).toHaveText("south-direct");
  await target.press("ArrowLeft");
  await expect(active).toHaveText("north-late");
  await target.press("Escape");
  await expect(active).toHaveText("none");
  const leaf = await root.locator('rect[data-rk-node="north-backup"]').boundingBox();
  if (!leaf) throw new Error("Treemap leaf not measured");
  await page.mouse.move(leaf.x + leaf.width / 2, leaf.y + leaf.height / 2);
  await expect(active).toHaveText("north-backup");
});

test("uncontrolled hierarchy visibility preserves unknown IDs and immutable source branch weights", async ({
  page,
}) => {
  await page.goto(contracts);
  const root = page.getByTestId("contract-treemap");
  await expect(root.locator(".rk-treemap-leaf")).toHaveCount(2);
  await root.getByRole("button", { name: "Root B", exact: true }).click();
  await expect(page.getByLabel("Distribution contract hidden payload", { exact: true })).toHaveText(
    '["future"]',
  );
  expect((await area(root, "a")) / (await area(root, "b"))).toBeCloseTo(1, 1);
  await root.getByRole("button", { name: "Root A", exact: true }).click();
  await expect(page.getByLabel("Distribution contract hidden payload", { exact: true })).toHaveText(
    '["future","a"]',
  );
});
for (const label of ["Cyclic hierarchy", "Deep hierarchy", "Duplicate tree node", "Bound tree nodes"])
  test(`bounded treemap validation: ${label}`, async ({ page }) => {
    await page.goto(contracts);
    await button(page, label).click();
    await expect(page.getByTestId("contract-treemap").getByRole("alert")).toBeVisible();
    await button(page, "Restore hierarchy").click();
    await expect(page.getByTestId("contract-treemap").locator(".rk-treemap-leaf")).toHaveCount(2);
  });

test("empty branches carry no invented value or area", async ({ page }) => {
  await page.goto(contracts);
  await button(page, "Empty branch").click();
  const root = page.getByTestId("contract-treemap");
  await expect(root.locator(".rk-treemap-leaf")).toHaveCount(0);
  await expect(root.getByRole("alert")).toHaveCount(0);
  await expect(plot(root).getByText("No data", { exact: true })).toBeVisible();
  await expect(root.getByRole("button", { name: "Empty branch", exact: true })).toContainText("—");
});
for (const label of ["Extreme data", "Tiny data"])
  test(`finite scaled distribution geometry and readable tables: ${label}`, async ({ page }) => {
    await page.goto(url);
    await button(page, label).click();
    for (const root of [histogram(page), scatter(page), tree(page)]) {
      await finiteGeometry(root);
      await expect(root.getByRole("table").first()).toHaveCount(1);
    }
    await expect(matrix(page).getByRole("table")).toHaveCount(1);
    const counts = await binCounts(histogram(page));
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(4);
    expect(await area(tree(page), "north")).toBeGreaterThan(0);
    expect(await area(tree(page), "south")).toBeGreaterThan(0);
  });

test("missing and empty data retain distinct sample evidence and restore valid identities", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Missing data").click();
  await expect(
    histogram(page)
      .getByRole("table", { name: "Request latency distribution samples", exact: true })
      .getByRole("row"),
  ).toHaveCount(4);
  await expect(scatter(page).locator(".rk-scatter-point")).toHaveCount(0);
  await expect(matrix(page).locator('td[data-rk-cell="cpu-am"]')).toContainText("—");
  await button(page, "Empty data").click();
  await expect(
    histogram(page)
      .getByRole("table", { name: "Request latency distribution samples", exact: true })
      .getByRole("row"),
  ).toHaveCount(1);
  await button(page, "Normal data").click();
  expect(await binCounts(histogram(page))).toEqual([2, 1, 4]);
});

test("invalid data IDs are explicit errors in each renderer rather than React key failures", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Invalid IDs").click();
  for (const root of [histogram(page), scatter(page), matrix(page), tree(page)])
    await expect(root.getByRole("alert")).toHaveCount(1);
});

test("static mode removes plot and matrix inspection without disabling visibility controls", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Static plots").click();
  for (const root of [histogram(page), scatter(page), tree(page)]) {
    await expect(plot(root)).not.toHaveAttribute("tabindex");
    await plot(root).dispatchEvent("keydown", { key: "Home" });
  }
  await expect(matrix(page).getByRole("button")).toHaveCount(0);
  await expect(page.getByLabel("Distribution active requests", { exact: true })).toHaveText("0");
  await scatter(page).getByRole("button", { name: "North", exact: true }).click();
  await expect(page.getByLabel("Distribution visibility requests", { exact: true })).toHaveText("1");
});

test("numeric ResizeObservers are disconnected on unmount and rebound to remounted plots", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const Original = window.ResizeObserver;
    let live = 0;
    Object.defineProperty(window, "distributionLiveObservers", { get: () => live });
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
  await page.goto(url);
  const live = () =>
    page.evaluate(
      () => (window as Window & { distributionLiveObservers?: number }).distributionLiveObservers ?? 0,
    );
  await expect.poll(live).toBeGreaterThanOrEqual(2);
  const initial = await live();
  await button(page, "Unmount plots").click();
  await expect.poll(live).toBe(0);
  await button(page, "Mount plots").click();
  await expect.poll(live).toBe(initial);
  await page.setViewportSize({ width: 720, height: 900 });
  await finiteGeometry(histogram(page));
  await finiteGeometry(scatter(page));
});

for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`360px/20px distribution surfaces: ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${url}&mode=${mode}&clarity=${clarity}&font=20`);
      for (const root of [histogram(page), scatter(page), tree(page)]) await finiteGeometry(root);
      for (const root of [histogram(page), scatter(page)]) {
        expect(
          await root.locator('[data-rk-axis="x"]').evaluateAll((nodes) => {
            const boxes = nodes.map((node) => node.getBoundingClientRect());
            return boxes.every((box, index) => !index || box.left >= (boxes[index - 1]?.right ?? 0) - 1);
          }),
        ).toBe(true);
      }
      const overflow = () =>
        page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
      await expect.poll(overflow).toBe(true);
      const viewport = matrix(page).locator(".rk-heatmap-viewport");
      expect(await viewport.evaluate((node) => node.scrollWidth >= node.clientWidth)).toBe(true);
      await button(page, "Extreme data").click();
      await expect.poll(overflow).toBe(true);
      for (const root of [histogram(page), scatter(page), tree(page)]) await finiteGeometry(root);
    });

test("nested Provider and independent reduced-transparency preserve opaque readable matrix values", async ({
  page,
}) => {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-transparency", value: "reduce" },
      { name: "prefers-reduced-motion", value: "no-preference" },
    ],
  });
  await page.goto(contracts);
  const outer = page.getByTestId("outer-distribution-provider"),
    inner = page.getByTestId("inner-distribution-provider");
  await expect(outer).toHaveAttribute("data-rk-clarity", "minimal");
  await expect(inner).toHaveAttribute("data-rk-clarity", "rich");
  const styles = await inner.locator('td[data-rk-cell="r1c2"]').evaluate((node) => ({
    background: getComputedStyle(node).backgroundColor,
    opacity: getComputedStyle(node).opacity,
    animation: getComputedStyle(node).animationName,
  }));
  expect(styles.background).not.toBe("rgba(0, 0, 0, 0)");
  expect(styles.opacity).toBe("1");
  expect(styles.animation).toBe("none");
  await expect(inner.getByRole("table")).toContainText("3");
  await session.detach();
});
