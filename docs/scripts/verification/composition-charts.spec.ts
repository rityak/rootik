import { expect, type Locator, type Page, test } from "@playwright/test";

const url = "/?scenario=composition-charts";
const contracts = "/?scenario=composition-contracts";
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const stacked = (page: Page) => page.getByTestId("composition-stacked");
const donut = (page: Page) => page.getByTestId("composition-donut");
const waffle = (page: Page) => page.getByTestId("composition-waffle");
const bullet = (page: Page) => page.getByTestId("composition-bullet");
const gauge = (page: Page) => page.getByTestId("composition-gauge");
const messages = new WeakMap<Page, string[]>();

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
                  ["viewBox", "d", "x", "y", "x1", "x2", "y1", "y2", "width", "height", "r"].includes(
                    attribute.name,
                  ) && /NaN|Infinity|undefined/.test(attribute.value),
              )
              .map((attribute) => attribute.value),
          ),
        ),
      ),
  ).toEqual([]);
}

async function categoryRects(root: Locator, id: string) {
  return root.locator(`rect.rk-bar[data-rk-category="${id}"]`).evaluateAll((nodes) =>
    nodes.map((node) => ({
      x: Number(node.getAttribute("x")),
      y: Number(node.getAttribute("y")),
      width: Number(node.getAttribute("width")),
      height: Number(node.getAttribute("height")),
    })),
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

test("composition components expose native refs, complete named tables and mounted ID references", async ({
  page,
}) => {
  await page.goto(url);
  await expect(page.getByLabel("Composition refs", { exact: true })).toHaveText("DIV,DIV,DIV,DIV,DIV");
  for (const root of [stacked(page), donut(page), waffle(page), bullet(page), gauge(page)]) {
    await expect(root.getByRole("table")).toHaveCount(1);
    await expect(root.getByRole("img")).toHaveCount(1);
    await finiteGeometry(root);
  }
  const links = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll("[id]")];
    return {
      unique: new Set(nodes.map((node) => node.id)).size === nodes.length,
      mounted: [...document.querySelectorAll("[aria-describedby],[aria-labelledby]")].every((node) =>
        ["aria-describedby", "aria-labelledby"].every((attribute) =>
          (node.getAttribute(attribute) ?? "")
            .split(/\s+/)
            .filter(Boolean)
            .every((id) => document.getElementById(id)),
        ),
      ),
    };
  });
  expect(links).toEqual({ unique: true, mounted: true });
  await donut(page).getByRole("button", { name: "Real zero", exact: true }).click();
  await expect(page.getByLabel("Composition submits", { exact: true })).toHaveText("0");
});

test("absolute stacks share category slots and accumulate signed segments contiguously from zero", async ({
  page,
}) => {
  await page.goto(url);
  const root = stacked(page);
  const positive = await categoryRects(root, "a");
  const mixed = await categoryRects(root, "b");
  expect(positive).toHaveLength(3);
  expect(mixed).toHaveLength(3);
  const zero = Number(await root.locator(".rk-bar-baseline").getAttribute("y1"));
  expect(positive[0]?.y ?? 0).toBeLessThan(zero);
  expect((positive[0]?.y ?? 0) + (positive[0]?.height ?? 0)).toBeCloseTo(zero);
  expect((positive[1]?.y ?? 0) + (positive[1]?.height ?? 0)).toBeCloseTo(positive[0]?.y ?? 0);
  expect((positive[2]?.y ?? 0) + (positive[2]?.height ?? 0)).toBeCloseTo(positive[1]?.y ?? 0);
  expect(new Set(positive.map((rect) => rect.x)).size).toBe(1);
  expect(mixed[0]?.y).toBeCloseTo(zero);
  expect((mixed[1]?.y ?? 0) + (mixed[1]?.height ?? 0)).toBeCloseTo(zero);
  expect(mixed[2]?.y).toBeCloseTo((mixed[0]?.y ?? 0) + (mixed[0]?.height ?? 0));
});

test("percent stacks normalize positive and negative sides independently without replacing raw table values", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Percent stacks: false").click();
  const root = stacked(page),
    positive = await categoryRects(root, "a"),
    mixed = await categoryRects(root, "b");
  expect(positive[2]?.y).toBeCloseTo(mixed[1]?.y ?? 0);
  const zero = Number(await root.locator(".rk-bar-baseline").getAttribute("y1"));
  expect((mixed[0]?.height ?? 0) + (mixed[2]?.height ?? 0)).toBeCloseTo(zero - (mixed[1]?.y ?? 0));
  expect((positive[0]?.height ?? 0) / (positive[1]?.height ?? 1)).toBeCloseTo(2);
  await expect(root.locator(".rk-chart-axis").first()).toContainText("%");
  const row = root.getByRole("table").getByRole("row").nth(1);
  expect(await row.getByRole("cell").allTextContents()).toEqual(["6", "3", "1"]);
});

test("horizontal stacks preserve contiguity and use Up/Down category inspection", async ({ page }) => {
  await page.goto(url);
  await button(page, "Horizontal stacks: false").click();
  const root = stacked(page),
    rects = await categoryRects(root, "a"),
    plot = root.getByRole("img", { name: "Route stacks", exact: true });
  expect(rects[1]?.x).toBeCloseTo((rects[0]?.x ?? 0) + (rects[0]?.width ?? 0));
  expect(rects[2]?.x).toBeCloseTo((rects[1]?.x ?? 0) + (rects[1]?.width ?? 0));
  expect(new Set(rects.map((rect) => rect.y)).size).toBe(1);
  await plot.focus();
  await plot.press("Home");
  await expect(page.getByLabel("Composition active ID", { exact: true })).toHaveText("a");
  await plot.press("ArrowDown");
  await expect(page.getByLabel("Composition active ID", { exact: true })).toHaveText("b");
  await plot.press("Escape");
  await expect(page.getByLabel("Composition active ID", { exact: true })).toHaveText("none");
});

test("zero samples retain a distinct marker while missing stack values keep their slots", async ({
  page,
}) => {
  await page.goto(url);
  const root = stacked(page);
  await expect(root.locator('g[data-rk-series="one"] .rk-bar-zero[data-rk-category="c"]')).toHaveCount(1);
  await expect(root.locator('g[data-rk-series="two"] [data-rk-category="c"]')).toHaveCount(0);
  expect(await root.getByRole("table").getByRole("row").nth(3).getByRole("cell").allTextContents()).toEqual([
    "0",
    "—",
    "1",
  ]);
  await button(page, "Composition zero").click();
  await expect(root.locator(".rk-bar-zero")).toHaveCount(9);
  await expect(root.locator(".rk-chart-empty")).toHaveCount(0);
  await expect(donut(page).locator(".rk-donut-segment")).toHaveCount(0);
  await expect(waffle(page).locator(".rk-waffle-cell")).toHaveCount(0);
  await button(page, "Composition missing").click();
  await expect(root.getByRole("img")).not.toHaveAttribute("tabindex");
  await expect(root.locator(".rk-chart-empty")).toHaveText("No data");
});

test("stack pointer and keyboard inspection use accepted stable IDs and respect controlled rejection", async ({
  page,
}) => {
  await page.goto(url);
  const plot = stacked(page).getByRole("img", { name: "Route stacks", exact: true });
  await plot.scrollIntoViewIfNeeded();
  const box = await plot.boundingBox();
  expect(box).not.toBeNull();
  if (!box) return;
  await page.mouse.move(box.x + box.width * 0.94, box.y + box.height / 2);
  await expect(page.getByLabel("Composition active ID", { exact: true })).toHaveText("c");
  await plot.focus();
  await plot.press("Home");
  await expect(page.getByLabel("Composition active ID", { exact: true })).toHaveText("a");
  await plot.press("ArrowRight");
  await expect(stacked(page).locator('[aria-live="polite"]')).toContainText("Beta");
  await button(page, "Reject changes: false").click();
  await plot.focus();
  await plot.press("End");
  await expect(page.getByLabel("Composition active ID", { exact: true })).toHaveText("none");
});

test("shared proportion visibility keeps colors stable, excludes hidden rows and restores all-hidden charts", async ({
  page,
}) => {
  await page.goto(url);
  const root = donut(page);
  const color = await root
    .locator('.rk-donut-segment[data-rk-item="two"]')
    .evaluate((node) => getComputedStyle(node).color);
  for (const name of ["Primary route", "Secondary route", "Reserve route"]) {
    await root.getByRole("button", { name, exact: true }).click();
    if (name === "Primary route") {
      expect(
        await root
          .locator('.rk-donut-segment[data-rk-item="two"]')
          .evaluate((node) => getComputedStyle(node).color),
      ).toBe(color);
      await expect(root.getByRole("table").getByRole("row", { name: /Primary route/ })).toHaveCount(0);
    }
  }
  await expect(root.locator(".rk-composition-plot")).toHaveAttribute("data-rk-empty", "true");
  await expect(root.locator(".rk-donut-segment")).toHaveCount(0);
  await expect(waffle(page).locator(".rk-waffle-cell")).toHaveCount(0);
  await expect(stacked(page).locator(".rk-chart-empty")).toHaveText("No data");
  await root.getByRole("button", { name: "Primary route", exact: true }).click();
  await expect(root.locator(".rk-donut-segment")).toHaveCount(1);
  await expect(waffle(page).locator('.rk-waffle-cell[data-rk-item="one"]')).toHaveCount(100);
  await expect(page.getByLabel("Composition hidden IDs", { exact: true })).toContainText("future");
  await expect(page.getByLabel("Composition requests", { exact: true })).toHaveText("4");
  await expect(page.getByLabel("Composition submits", { exact: true })).toHaveText("0");
});

test("controlled rejection leaves composition geometry and legend pressed state unchanged", async ({
  page,
}) => {
  await page.goto(url);
  const root = donut(page),
    first = root.locator('.rk-donut-segment[data-rk-item="one"]'),
    path = await first.getAttribute("d");
  await button(page, "Reject changes: false").click();
  await root.getByRole("button", { name: "Primary route", exact: true }).click();
  await expect(root.getByRole("button", { name: "Primary route", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(first).toHaveAttribute("d", path ?? "");
  await expect(page.getByLabel("Composition requests", { exact: true })).toHaveText("1");
  await expect(page.getByLabel("Composition hidden IDs", { exact: true })).toHaveText('["future"]');
});

test("donut area reflects proportions; a single quantity produces a complete ring rather than a degenerate arc", async ({
  page,
}) => {
  await page.goto(url);
  const shares = await donut(page)
    .locator(".rk-donut-segment")
    .evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute("data-rk-share"))));
  expect(shares).toHaveLength(3);
  for (const [index, value] of [0.6, 0.3, 0.1].entries()) expect(shares[index]).toBeCloseTo(value);
  await button(page, "Composition single").click();
  const segments = donut(page).locator(".rk-donut-segment");
  await expect(segments).toHaveCount(1);
  expect((await segments.getAttribute("d"))?.match(/ A /g)).toHaveLength(4);
  await expect(segments).toHaveAttribute("data-rk-share", "1");
});

test("waffle largest-remainder allocation is exact and tie breaking preserves immutable input order", async ({
  page,
}) => {
  await page.goto(contracts);
  const root = page.getByTestId("contract-waffle");
  await expect(root.locator(".rk-waffle-cell")).toHaveCount(7);
  for (const [id, count] of [
    ["a", 3],
    ["b", 2],
    ["c", 2],
  ] as const)
    await expect(root.locator(`.rk-waffle-cell[data-rk-item="${id}"]`)).toHaveCount(count);
  expect(await root.getByRole("table").getByRole("row").nth(1).getByRole("cell").allTextContents()).toEqual([
    "1",
  ]);
});

test("waffle cells and columns clamp invalid configuration to deterministic bounded geometry", async ({
  page,
}) => {
  await page.goto(contracts);
  const root = page.getByTestId("contract-waffle");
  await button(page, "Maximum waffle config").click();
  await expect(root.locator(".rk-waffle-cell")).toHaveCount(1000);
  await expect(root.locator("svg")).toHaveAttribute("viewBox", "0 0 598 238");
  await button(page, "Minimum waffle config").click();
  await expect(root.locator(".rk-waffle-cell")).toHaveCount(1);
  await expect(root.locator("svg")).toHaveAttribute("viewBox", "0 0 10 10");
  await button(page, "Nonfinite waffle config").click();
  await expect(root.locator(".rk-waffle-cell")).toHaveCount(100);
  await expect(root.locator("svg")).toHaveAttribute("viewBox", "0 0 118 118");
  await finiteGeometry(root);
});

test("waffle rounding never replaces exact fractional quantities in its native table", async ({ page }) => {
  await page.goto(contracts);
  await button(page, "Exact fractional quantities").click();
  const root = page.getByTestId("contract-waffle");
  for (const [index, value] of ["0.125", "0.375", "0.5"].entries())
    await expect(
      root
        .getByRole("table")
        .getByRole("row")
        .nth(index + 1)
        .getByRole("cell"),
    ).toHaveText(value);
  for (const [id, count] of [
    ["a", 1],
    ["b", 3],
    ["c", 3],
  ] as const)
    await expect(root.locator(`.rk-waffle-cell[data-rk-item="${id}"]`)).toHaveCount(count);
});

test("subnormal proportions remain finite and uncontrolled hidden preferences retain unknown IDs", async ({
  page,
}) => {
  await page.goto(contracts);
  const root = page.getByTestId("contract-donut");
  await expect(root.getByRole("button", { name: "Two", exact: true })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await root.getByRole("button", { name: "Two", exact: true }).click();
  await expect(page.getByLabel("Composition default payload", { exact: true })).toHaveText('["future"]');
  await button(page, "Subnormal composition quantities").click();
  await expect(root.locator(".rk-donut-segment")).toHaveCount(2);
  for (const id of ["a", "b"])
    await expect(root.locator(`.rk-donut-segment[data-rk-item="${id}"]`)).toHaveAttribute(
      "data-rk-share",
      "0.5",
    );
  await expect(root.getByRole("table").getByRole("cell")).toHaveText(["5e-324", "5e-324"]);
  await expect(page.getByTestId("contract-waffle").locator(".rk-waffle-cell")).toHaveCount(7);
  await finiteGeometry(root);
});

test("finite extreme quantities cannot overflow stacked totals, donut shares or waffle allocation", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Composition extreme").click();
  for (const root of [stacked(page), donut(page), waffle(page), bullet(page), gauge(page)])
    await finiteGeometry(root);
  expect(await stacked(page).locator(".rk-chart-axis").allTextContents()).not.toContain("Infinity");
  await expect(waffle(page).locator(".rk-waffle-cell")).toHaveCount(100);
  await expect(waffle(page).locator('.rk-waffle-cell[data-rk-item="one"]')).toHaveCount(34);
  for (const share of await donut(page)
    .locator(".rk-donut-segment")
    .evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute("data-rk-share")))))
    expect(share).toBeCloseTo(1 / 3);
  await button(page, "Percent stacks: false").click();
  await finiteGeometry(stacked(page));
  await button(page, "Target bounds extreme").click();
  await finiteGeometry(bullet(page));
  await finiteGeometry(gauge(page));
});

test("target charts expose measurements through native meters and retain named intervals and goals", async ({
  page,
}) => {
  await page.goto(url);
  for (const root of [bullet(page), gauge(page)]) {
    const meter = root.locator("meter");
    await expect(meter).toHaveAttribute("min", "0");
    await expect(meter).toHaveAttribute("max", "100");
    await expect(meter).toHaveAttribute("value", "65");
    await expect(meter).toHaveAttribute("aria-valuetext", "65 GB");
    await expect(root.locator(".rk-target-marker")).toHaveCount(1);
    await expect(root.getByRole("table").getByRole("row", { name: "Target 80 GB", exact: true })).toHaveCount(
      1,
    );
  }
  await expect(bullet(page).locator(".rk-target-range")).toHaveCount(2);
  await expect(
    bullet(page)
      .getByRole("table")
      .getByRole("row", { name: /Reserved/ }),
  ).toContainText("50 GB");
});

test("target zero is a measurement while missing values remove needles, measure bars and meters", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Composition zero").click();
  for (const root of [bullet(page), gauge(page)])
    await expect(root.locator("meter")).toHaveAttribute("value", "0");
  await expect(bullet(page).locator(".rk-target-measure")).toHaveAttribute("data-rk-zero", "true");
  await expect(gauge(page).locator(".rk-gauge-needle")).toHaveCount(1);
  await button(page, "Composition missing").click();
  for (const root of [bullet(page), gauge(page)]) {
    await expect(root.locator("meter")).toHaveCount(0);
    await expect(root.locator(".rk-target-plot")).toHaveAttribute("data-rk-missing", "true");
    await expect(root.getByRole("table").getByRole("row", { name: "Value —", exact: true })).toHaveCount(1);
  }
  await expect(bullet(page).locator(".rk-target-measure")).toHaveCount(0);
  await expect(gauge(page).locator(".rk-gauge-needle")).toHaveCount(0);
  await expect(gauge(page).locator(".rk-target-marker")).toHaveCount(1);
});

test("reversed and equal target bounds normalize native ranges with finite clamped geometry", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Target bounds reverse").click();
  for (const root of [bullet(page), gauge(page)]) {
    await expect(root.locator("meter")).toHaveAttribute("min", "0");
    await expect(root.locator("meter")).toHaveAttribute("max", "100");
    await expect(root.locator("meter")).toHaveAttribute("value", "65");
  }
  await button(page, "Target bounds equal").click();
  for (const root of [bullet(page), gauge(page)]) {
    const range = await root.locator("meter").evaluate((node) => {
      const meter = node as HTMLMeterElement;
      return { min: meter.min, max: meter.max, value: meter.value };
    });
    expect(range.max).toBeGreaterThan(range.min);
    expect(range.value).toBe(range.max);
    await expect(root.locator("meter")).toHaveAttribute("aria-valuetext", "65 GB");
    await finiteGeometry(root);
  }
});

test("out-of-range goals and measurements clamp only geometry and native numeric values", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Target bounds outside").click();
  for (const root of [bullet(page), gauge(page)]) {
    await expect(root.locator(".rk-target-plot")).toHaveAttribute("data-rk-clamped", "true");
    await expect(root.locator(".rk-target-marker")).toHaveAttribute("data-rk-clamped", "true");
    await expect(root.locator("meter")).toHaveAttribute("value", "100");
    await expect(root.locator("meter")).toHaveAttribute("aria-valuetext", "150 GB");
    await expect(root.getByRole("table").getByRole("row", { name: "Value 150 GB", exact: true })).toHaveCount(
      1,
    );
    await expect(
      root.getByRole("table").getByRole("row", { name: "Target -20 GB", exact: true }),
    ).toHaveCount(1);
  }
});

test("invalid goals and interval endpoints remain missing while reversed interval geometry preserves raw order", async ({
  page,
}) => {
  await page.goto(contracts);
  const root = page.getByTestId("invalid-target-bullet");
  await expect(root.locator(".rk-target-marker")).toHaveCount(0);
  await expect(root.locator('.rk-target-range[data-rk-range="missing"]')).toHaveCount(0);
  await expect(root.locator('.rk-target-range[data-rk-range="reversed"]')).toHaveCount(1);
  const row = root.getByRole("table").getByRole("row", { name: /Reversed interval/ });
  expect(await row.getByRole("cell").allTextContents()).toEqual(["8", "-8"]);
  await expect(root.getByRole("table").getByRole("row", { name: /Missing interval endpoint/ })).toContainText(
    "—",
  );
  await expect(root.getByRole("table").getByRole("row", { name: "Target —", exact: true })).toHaveCount(1);
  await finiteGeometry(root);
});

test("subnormal meter ranges and gauge ratios remain finite without replacing null targets with zero", async ({
  page,
}) => {
  await page.goto(contracts);
  const root = page.getByTestId("tiny-target-gauge");
  await expect(root.locator("meter")).toHaveAttribute("max", "5e-324");
  await expect(root.locator("meter")).toHaveAttribute("value", "5e-324");
  await expect(root.locator("meter")).toHaveAttribute("aria-valuetext", "5e-324");
  await expect(root.locator(".rk-gauge-needle")).toHaveAttribute("x2", "205");
  await expect(root.locator(".rk-target-marker")).toHaveCount(0);
  await finiteGeometry(root);
});

test("duplicate identities and empty collections are explicit and recover after data replacement", async ({
  page,
}) => {
  await page.goto(url);
  await button(page, "Composition duplicate").click();
  await expect(stacked(page).getByRole("alert")).toHaveText("Category and series IDs must be unique");
  for (const root of [donut(page), waffle(page)]) {
    await expect(root.getByRole("alert")).toHaveText("Item IDs must be unique");
    await expect(root.getByRole("img")).toHaveCount(0);
  }
  await expect(bullet(page).getByRole("alert")).toHaveText("Range IDs must be unique");
  await button(page, "Composition empty").click();
  for (const root of [stacked(page), donut(page), waffle(page)]) {
    await expect(root.getByRole("alert")).toHaveCount(0);
    await expect(root.getByRole("img").getByText("No data", { exact: true })).toBeVisible();
  }
  await button(page, "Composition normal").click();
  await expect(donut(page).locator(".rk-donut-segment")).toHaveCount(3);
});

test("static default inspection remains stable and uncontrolled changes begin only when enabled", async ({
  page,
}) => {
  await page.goto(contracts);
  const root = page.getByTestId("contract-stacked"),
    plot = root.getByRole("img", { name: "Default stack inspection", exact: true });
  await expect(plot).not.toHaveAttribute("tabindex");
  await expect(root.locator(".rk-area-chart-time")).toHaveText("Second");
  await plot.hover();
  await button(page, "After composition contracts").hover();
  await expect(root.locator(".rk-area-chart-time")).toHaveText("Second");
  await expect(page.getByLabel("Composition default inspection calls", { exact: true })).toHaveText("0");
  await button(page, "Toggle contract inspection").click();
  await plot.focus();
  await plot.press("Home");
  await expect(root.locator(".rk-area-chart-time")).toHaveText("First");
  await expect(page.getByLabel("Composition default inspection calls", { exact: true })).toHaveText("1");
  await finiteGeometry(root);
});

test("stack observers detach on unmount and remount on the current plot without observing static radial charts", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const Original = window.ResizeObserver,
      plots = new Set<Element>();
    Object.defineProperty(window, "observedCompositionPlots", { value: plots });
    window.ResizeObserver = class extends Original {
      private own = new Set<Element>();
      observe(target: Element, options?: ResizeObserverOptions) {
        super.observe(target, options);
        if (target.matches(".rk-area-chart-plot,.rk-composition-plot,.rk-target-plot")) {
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
    page.evaluate(
      () => (window as unknown as { observedCompositionPlots: Set<Element> }).observedCompositionPlots.size,
    );
  expect(await count()).toBe(1);
  await button(page, "Unmount composition charts").click();
  expect(await count()).toBe(0);
  await button(page, "Mount composition charts").click();
  expect(await count()).toBe(1);
  await finiteGeometry(stacked(page));
  await expect(page.locator("meter")).toHaveCount(2);
});

test("percent normalization preserves both signs even when their magnitudes differ by four hundred orders", async ({
  page,
}) => {
  await page.goto(contracts);
  const root = page.getByTestId("sign-stacked"),
    rects = await categoryRects(root, "a");
  expect(rects).toHaveLength(2);
  expect(rects[0]?.height ?? 0).toBeGreaterThan(20);
  expect(rects[0]?.height).toBeCloseTo(rects[1]?.height ?? 0);
  expect((rects[0]?.y ?? 0) + (rects[0]?.height ?? 0)).toBeCloseTo(rects[1]?.y ?? 0);
  await finiteGeometry(root);
});

test("same-sign subnormal samples stack as two equal positive quantities", async ({ page }) => {
  await page.goto(contracts);
  const root = page.getByTestId("tiny-stacked"),
    rects = await categoryRects(root, "a");
  expect(rects).toHaveLength(2);
  expect(rects[0]?.height ?? 0).toBeGreaterThan(20);
  expect(rects[0]?.height).toBeCloseTo(rects[1]?.height ?? 0);
  expect((rects[1]?.y ?? 0) + (rects[1]?.height ?? 0)).toBeCloseTo(rects[0]?.y ?? 0);
  expect(await root.getByRole("table").getByRole("row").nth(1).getByRole("cell").allTextContents()).toEqual([
    "5e-324",
    "5e-324",
  ]);
});

test("composition plots inherit independent nested Provider palettes without introducing filters or motion", async ({
  page,
}) => {
  await page.goto(contracts);
  const outer = page.getByRole("img", { name: "Outer proportions", exact: true }),
    inner = page.getByRole("img", { name: "Inner proportions", exact: true });
  expect(
    await outer
      .locator(".rk-donut-segment")
      .first()
      .evaluate((node) => getComputedStyle(node).color),
  ).not.toBe(
    await inner
      .locator(".rk-donut-segment")
      .first()
      .evaluate((node) => getComputedStyle(node).color),
  );
  await expect(page.getByTestId("outer-composition-provider")).toHaveAttribute("data-rk-clarity", "minimal");
  await expect(page.getByTestId("inner-composition-provider")).toHaveAttribute("data-rk-clarity", "rich");
  for (const plot of [outer, inner]) {
    await expect(plot.locator("linearGradient,filter,animate")).toHaveCount(0);
    expect(await plot.evaluate((node) => getComputedStyle(node).backdropFilter)).toBe("none");
  }
});

for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"])
    test(`composition charts fit 360px at 20px in ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce", contrast: "more" });
      await page.goto(`${url}&mode=${mode}&clarity=${clarity}&font=20`);
      for (const root of [stacked(page), donut(page), waffle(page), bullet(page), gauge(page)])
        await finiteGeometry(root);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      await button(page, "Composition extreme").click();
      await button(page, "Horizontal stacks: false").click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      await finiteGeometry(stacked(page));
      for (const percent of [false, true]) {
        if (percent) await button(page, "Percent stacks: false").click();
        const tickBounds = await stacked(page)
          .locator("text[data-rk-value-tick]")
          .evaluateAll((nodes) =>
            nodes
              .map((node) => {
                const bounds = node.getBoundingClientRect();
                return { left: bounds.left, right: bounds.right, width: bounds.width };
              })
              .sort((a, b) => a.left - b.left),
          );
        expect(tickBounds.length).toBeGreaterThanOrEqual(2);
        for (let index = 0; index < tickBounds.length; index += 1) {
          const current = tickBounds[index];
          expect(current?.width ?? 0).toBeGreaterThan(0);
          expect(current?.left ?? 0).toBeGreaterThanOrEqual(0);
          expect(current?.right ?? 0).toBeLessThanOrEqual(360);
          if (index > 0) expect(current?.left ?? 0).toBeGreaterThan((tickBounds[index - 1]?.right ?? 0) + 1);
        }
      }
      await expect(page.locator("linearGradient,filter,animate")).toHaveCount(0);
      expect(
        await donut(page)
          .locator('.rk-chart-swatch[data-rk-marker="square"]')
          .evaluateAll((nodes) =>
            nodes.every((node) => Number.parseFloat(getComputedStyle(node).height) > 2),
          ),
      ).toBe(true);
    });

test("reduced transparency independently removes stack selection fill and retains static proportion and target geometry", async ({
  page,
}) => {
  await page.goto(`${url}&clarity=rich`);
  const plot = stacked(page).getByRole("img", { name: "Route stacks", exact: true });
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
    expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(false);
    expect(
      await stacked(page)
        .locator(".rk-bar-selection")
        .evaluate((node) => getComputedStyle(node).fill),
    ).toBe("none");
    for (const root of [donut(page), waffle(page), bullet(page), gauge(page)]) {
      await finiteGeometry(root);
      await expect(root.locator("linearGradient,filter,animate")).toHaveCount(0);
      expect(await root.getByRole("img").evaluate((node) => getComputedStyle(node).backdropFilter)).toBe(
        "none",
      );
    }
  } finally {
    await session.detach();
  }
});
