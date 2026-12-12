import { expect, type Page, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Tab, TabList, TabPanel, Tabs } from "../../../src";

const runtimeErrors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  runtimeErrors.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  test
    .info()
    .annotations.push({ type: "runtime-errors", description: "React/runtime errors fail each scenario" });
});

test.afterEach(async ({ page }) => {
  if (runtimeErrors.has(page)) expect(runtimeErrors.get(page)).toEqual([]);
});

test("initially open dialogs enter the native top layer in StrictMode", async ({ page }) => {
  await page.goto("/?initial=1");
  await expect(page.getByRole("dialog", { name: "Настройки" })).toBeVisible();
  await expect(page.locator("dialog:modal")).toHaveCount(1);
  // Keep open=true while removing and restoring the actual portal-mounted dialog.
  await page
    .getByRole("button", { name: "Перемонтировать" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Перемонтировать" }).click();
  await expect(page.locator("dialog:modal")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Перемонтировать" }).click();
  await page.getByRole("button", { name: "Перемонтировать" }).click();
  await page.getByRole("button", { name: "Открыть модалку" }).click();
  await expect(page.locator("dialog:modal")).toHaveCount(1);
});

test("outside pointer dismisses a popup before its modal backdrop", async ({ page }) => {
  await page.goto("/?initial=1");
  await page.getByRole("button", { name: "Поповер модалки" }).click();
  await expect(page.getByRole("dialog", { name: "Детали", exact: true })).toBeVisible();
  await page.mouse.click(1, 1);
  await expect(page.getByRole("dialog", { name: "Детали", exact: true })).toHaveCount(0);
  await expect(page.locator("dialog:modal")).toHaveCount(1);
  await page.mouse.click(1, 1);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("nested native dialogs restore focus and dismiss in top-layer order", async ({ page }) => {
  await page.goto("/");
  const launcher = page.getByRole("button", { name: "Открыть модалку" });
  await launcher.click();
  const nested = page.getByRole("button", { name: "Вложенная модалка", exact: true });
  await nested.click();
  await expect(page.locator("dialog:modal")).toHaveCount(2);
  await expect(
    page.getByRole("dialog", { name: "Подтверждение", exact: true }).getByRole("button", { name: "Close" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Поле подтверждения")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog:modal")).toHaveCount(1);
  await expect(nested).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(launcher).toBeFocused();
});

test("controlled popup requests changes without overriding the owner's state", async ({ page }) => {
  await page.goto("/?scenario=contracts");
  const trigger = page.getByRole("button", { name: "Управляемый trigger", exact: true });
  const popup = page.getByRole("dialog", { name: "Управляемый popup", exact: true });
  await trigger.click();
  await expect(popup).toBeVisible();
  await expect(page.getByLabel("Запрошено", { exact: true })).toHaveText("true");
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("Запрошено", { exact: true })).toHaveText("false");
  await expect(popup).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Разрешить закрытие" }).click();
  await page.keyboard.press("Escape");
  await expect(popup).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("uncontrolled popup honors defaultOpen and its close helper", async ({ page }) => {
  await page.goto("/?scenario=contracts&defaultOpen=1");
  const popup = page.getByRole("dialog", { name: "Неуправляемый popup" });
  await expect(popup).toBeVisible();
  await page.getByRole("button", { name: "Закрыть из содержимого" }).click();
  await expect(popup).toHaveCount(0);
  await expect(page.getByLabel("Неуправляемое изменение")).toHaveText("false");
  await page.getByRole("button", { name: "Неуправляемый trigger" }).click();
  await expect(popup).toBeVisible();
  await expect(page.getByLabel("Неуправляемое изменение")).toHaveText("true");
});

test("nested menu is interactive and Escape dismisses one layer at a time", async ({ page }) => {
  await page.goto("/");
  const launcher = page.getByRole("button", { name: "Открыть модалку" });
  await launcher.click();
  const trigger = page.getByRole("button", { name: "Меню модалки" });
  await trigger.click();
  await expect(page.getByRole("menuitem", { name: "Выбрать маршрут" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.getByRole("menuitem", { name: "Последний пункт" })).toBeFocused();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Выбрано", { exact: true })).toHaveText("1");
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Настройки" })).toBeVisible();
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(launcher).toBeFocused();
});

test("nested popover accepts clicks and Tooltip describes the actual trigger", async ({ page }) => {
  await page.goto("/?initial=1");
  await page.getByRole("button", { name: "Поповер модалки" }).click();
  await page.getByRole("button", { name: "Применить детали" }).click();
  await expect(page.getByLabel("Выбрано", { exact: true })).toHaveText("1");
  await page.keyboard.press("Escape");
  const hint = page.getByRole("button", { name: "Подсказка модалки" });
  await hint.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect(hint).toHaveAccessibleDescription("Исходное описание Полезное описание");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await expect(hint).toHaveAttribute("aria-describedby", "existing-hint");
  await expect(page.getByRole("dialog", { name: "Настройки" })).toBeVisible();
});

test("portals retain each provider's theme and minimal mode", async ({ page }) => {
  await page.goto("/?scenario=providers");
  for (const mode of ["dark", "light"]) {
    await page.getByRole("button", { name: `Открыть ${mode}` }).click();
    const panel = page.getByRole("dialog", { name: `Панель ${mode}` });
    await expect(panel).toBeVisible();
    expect(await panel.evaluate((node) => node.closest("[data-rk-mode]")?.getAttribute("data-rk-mode"))).toBe(
      mode,
    );
    const panelFont = await panel.evaluate((node) => getComputedStyle(node).fontFamily);
    expect(panelFont).toContain("Golos");
    await page.keyboard.press("Escape");
  }
});

test("CommandPalette initial open, keyboard selection and opt-in hotkey cleanup", async ({ page }) => {
  await page.goto("/?palette=1&hotkey=1");
  await expect(page.locator("dialog:modal")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Выбрано", { exact: true })).toHaveText("1");
  await page.keyboard.press("Control+k");
  await expect(page.locator("dialog:modal")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Перемонтировать" }).click();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("CommandPalette keeps ARIA relationships valid through navigation, filtering and empty results", async ({
  page,
}) => {
  await page.goto("/?palette=1");
  const input = page.getByRole("combobox");
  const listbox = page.getByRole("listbox");
  await expect(input).toHaveAttribute("aria-controls", (await listbox.getAttribute("id")) ?? "");
  const selected = page.getByRole("option", { selected: true });
  await expect(selected).toHaveText("Применить");
  await page.keyboard.press("ArrowDown");
  await expect(selected).toHaveText("Другая команда");
  await expect(input).toHaveAttribute("aria-activedescendant", (await selected.getAttribute("id")) ?? "");
  await input.fill("нет совпадений");
  await expect(page.getByRole("status").filter({ hasText: "No matching commands" })).toBeVisible();
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await expect(input).not.toHaveAttribute("aria-controls");
  await expect(input).not.toHaveAttribute("aria-activedescendant");
  await input.fill("Применить");
  await expect(input).toHaveAttribute("aria-expanded", "true");
  await expect(input).toHaveAttribute("aria-controls", (await listbox.getAttribute("id")) ?? "");
  await expect(selected).toHaveText("Применить");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Выбрано", { exact: true })).toHaveText("1");
});

test("opt-in command hotkeys follow the focused provider", async ({ page }) => {
  await page.goto("/?scenario=providers&hotkey=1");
  for (const mode of ["light", "dark"]) {
    const input = page.getByLabel(`Фокус ${mode}`);
    await input.focus();
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog", { name: `Команды ${mode}` })).toBeVisible();
    await expect(page.locator("dialog:modal")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(input).toBeFocused();
  }
});

test("Tabs support Unicode, explicit ids, automatic first selection and roving focus", async ({ page }) => {
  await page.goto("/?scenario=data");
  const first = page.getByRole("tab", { name: "Первый", exact: true });
  await expect(first).toHaveAttribute("aria-selected", "true");
  await expect(first).toHaveAttribute("aria-controls", "custom-panel");
  await expect(page.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", "custom-tab");
  await expect(page.locator('[role="tab"][tabindex="0"]')).toHaveCount(1);
  const ids = await page.getByRole("tab").evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Второй", exact: true })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toHaveText("Вторая панель");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Последний", exact: true })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(first).toBeFocused();
});

for (const defaultValue of [undefined, "one"]) {
  test(`server-rendered Tabs link custom ids with default=${defaultValue ?? "automatic"}`, async ({
    page,
  }) => {
    const markup = renderToStaticMarkup(
      createElement(
        Tabs,
        { defaultValue },
        createElement(TabList, null, createElement(Tab, { value: "one", id: "custom-tab" }, "Первая")),
        createElement(TabPanel, { value: "one", id: "custom-panel" }, "Панель с сервера"),
      ),
    );
    await page.setContent(markup);
    await expect(page.getByRole("tab")).toHaveAttribute("aria-controls", "custom-panel");
    await expect(page.getByRole("tab")).toHaveAttribute("tabindex", "0");
    await expect(page.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", "custom-tab");
  });
}

test("Accordion single mode exposes the correct expanded panel", async ({ page }) => {
  await page.goto("/?scenario=data");
  await page.getByRole("button", { name: "Первый раздел" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Первое содержимое")).toBeVisible();
  await page.getByRole("button", { name: "Второй раздел" }).click();
  await expect(page.getByRole("button", { name: "Первый раздел" })).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText("Второе содержимое")).toBeVisible();
});

test("sticky table header stays in its own scrolling viewport", async ({ page }) => {
  await page.goto("/?scenario=data");
  const table = page.getByRole("table", { name: "Соединения" });
  const wrapper = table.locator("..");
  await wrapper.evaluate((node) => {
    node.scrollTop = 300;
  });
  await expect.poll(() => wrapper.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  const top = await wrapper.evaluate((node) => node.getBoundingClientRect().top);
  const headerTop = await table
    .getByRole("columnheader")
    .first()
    .evaluate((node) => node.getBoundingClientRect().top);
  expect(Math.abs(top - headerTop)).toBeLessThan(3);
});

test("unequal telemetry series share indices and missing HUD values stay missing", async ({ page }) => {
  await page.goto("/?scenario=data");
  const chart = page.getByRole("img", { name: "Разные длины" });
  await chart.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  const container = chart.locator("..");
  const circles = await container
    .locator(".rk-area-chart-dot")
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("cx")));
  expect(circles).toHaveLength(2);
  expect(circles[0]).toBe(circles[1]);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(container.locator(".rk-area-chart-dot")).toHaveCount(1);
  await expect(container.locator(".rk-area-chart-series-val").nth(1)).toHaveText("—");
  expect(
    await page
      .locator("svg")
      .evaluateAll((nodes) => nodes.some((node) => /NaN|Infinity/.test(node.innerHTML))),
  ).toBe(false);
});

test("telemetry handles empty, single, constant, missing and shrinking live samples", async ({ page }) => {
  await page.goto("/?scenario=telemetry");
  const chart = page.getByRole("img", { name: "Меняющиеся данные" });
  const container = chart.locator("..");
  const value = container.locator(".rk-area-chart-series-val");
  await expect(value).toHaveText("—");
  await expect(chart.locator(".rk-area-chart-line")).toHaveCount(0);
  await expect(chart).not.toHaveAttribute("tabindex");
  await page.getByRole("button", { name: "Одна точка", exact: true }).click();
  await expect(value).toHaveText("5");
  await expect(chart.locator("circle")).not.toHaveCount(0);
  await page.getByRole("button", { name: "Константа", exact: true }).click();
  await expect(value).toHaveText("5");
  await expect(chart.locator(".rk-area-chart-line")).toHaveAttribute("d", / C /);
  await page.getByRole("button", { name: "Пропуски", exact: true }).click();
  await expect(value).toHaveText("8");
  const path = await chart.locator(".rk-area-chart-line").getAttribute("d");
  expect(path?.match(/M /g)).toHaveLength(2);
  await chart.focus();
  await page.keyboard.press("Home");
  await expect(value).toHaveText("—");
  await expect(chart.locator(".rk-area-chart-dot")).toHaveCount(0);
  await page.keyboard.press("End");
  // A data refresh arrives without moving keyboard focus out of the plot.
  await page
    .getByRole("button", { name: "Короткий ряд" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(chart).toBeFocused();
  await expect(value).toHaveText("7");
  await expect(container.locator('[aria-live="polite"]')).toContainText("Поток: 7");
  const dot = await chart.locator(".rk-area-chart-dot").getAttribute("cx");
  await expect(chart.locator(".rk-area-chart-crosshair")).toHaveAttribute("x1", dot ?? "");
  await page
    .getByRole("button", { name: "Пусто", exact: true })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(value).toHaveText("—");
  await expect(chart.locator(".rk-area-chart-crosshair")).toHaveCount(0);
  expect(
    await page
      .locator("svg")
      .evaluateAll((nodes) => nodes.some((node) => /NaN|Infinity/.test(node.innerHTML))),
  ).toBe(false);
});

test("nested rich provider preserves its modes inside minimal light", async ({ page }) => {
  await page.goto("/?scenario=nested");
  await expect(page.getByTestId("outer-chart").locator(".rk-area-chart-fill")).toBeHidden();
  await expect(page.getByTestId("inner-chart").locator(".rk-area-chart-fill")).toBeVisible();
  const dialog = page.getByRole("dialog", { name: "Внутренняя модалка" });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((node) => getComputedStyle(node, "::backdrop").backdropFilter)).toBe("none");
  expect(
    await dialog.locator(".rk-modal-panel").evaluate((node) => getComputedStyle(node).boxShadow),
  ).not.toBe("none");
  const slider = page.getByRole("slider", { name: "Внешний слайдер" });
  expect(
    await slider.evaluate(
      (node) => getComputedStyle(node, "::-webkit-slider-runnable-track").backgroundImage,
    ),
  ).toBe("none");
});

test("toast stays available while its action has keyboard focus", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByRole("button", { name: "Уведомить" }).click();
  await page.getByRole("button", { name: "Отменить" }).focus();
  await page.clock.fastForward(2500);
  await expect(page.getByRole("status").filter({ hasText: "Сохранено" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Действия уведомления")).toHaveText("1");
  await expect(page.getByRole("button", { name: "Отменить" })).toHaveCount(0);
});

for (const mode of ["dark", "light"]) {
  for (const clarity of ["rich", "minimal"]) {
    test(`narrow large type ${mode}/${clarity} remains readable and actions fit`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 });
      await page.goto(
        `/?scenario=matrix&font=20&density=compact&chrome=flush&mode=${mode}&clarity=${clarity}`,
      );
      await expect(page.getByRole("button", { name: "Сохранить", exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Длинная подпись маршрутизации" }).click();
      const popup = page.getByRole("dialog", { name: "Длинный поповер" });
      await expect(popup).toBeVisible();
      await expect(popup).toHaveCSS("opacity", "1");
      const bounds = await popup.boundingBox();
      if (!bounds) throw new Error("Popup has no visible bounds");
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(360);
      if (clarity === "minimal") {
        await expect(page.locator(".rk-area-chart-fill").first()).toBeHidden();
        expect(await popup.evaluate((node) => getComputedStyle(node).backdropFilter)).toBe("none");
      }
      const axisBounds = await page
        .getByRole("img", { name: "Масштабирование" })
        .locator("svg text")
        .evaluateAll((nodes) =>
          nodes
            .filter(
              (node) =>
                Number(node.getAttribute("y")) > Number(node.closest("svg")?.getAttribute("height")) - 10,
            )
            .map((node) => {
              const bounds = node.getBoundingClientRect();
              return { left: bounds.left, right: bounds.right };
            }),
        );
      expect(axisBounds.length).toBeGreaterThan(1);
      for (let index = 1; index < axisBounds.length; index += 1) {
        expect(axisBounds[index - 1]?.right).toBeLessThanOrEqual((axisBounds[index]?.left ?? 0) + 1);
      }
      await page.screenshot({ path: `test-results/matrix-${mode}-${clarity}.png`, fullPage: true });
    });
  }
}

test("reduced transparency removes atmosphere, blur and chart gradients in explicit rich mode", async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: "no-preference" },
      { name: "prefers-reduced-transparency", value: "reduce" },
    ],
  });
  await page.goto("/?scenario=matrix&clarity=rich");
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-transparency: reduce)").matches)).toBe(true);
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(false);
  await expect(page.locator(".rk-area-chart-fill").first()).toBeHidden();
  await expect(page.locator(".rk-backdrop-static")).toHaveCount(0);
  const filters = await page
    .locator(".rk-shell-chrome")
    .evaluate((node) => getComputedStyle(node).backdropFilter);
  expect(filters).toBe("none");
});

test("reduced motion independently freezes the animated backdrop in explicit rich mode", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?scenario=matrix&clarity=rich&animated=1");
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-transparency: reduce)").matches)).toBe(false);
  const canvas = page.locator("canvas");
  await expect(canvas).toBeVisible();
  const frame = await canvas.evaluate((node) => (node as HTMLCanvasElement).toDataURL());
  await page.waitForTimeout(150);
  expect(await canvas.evaluate((node) => (node as HTMLCanvasElement).toDataURL())).toBe(frame);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => canvas.evaluate((node) => (node as HTMLCanvasElement).toDataURL())).not.toBe(frame);
});

test("narrow large type keeps modal actions reachable through body scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/?scenario=matrix&font=20&mode=light&clarity=minimal");
  await page.getByRole("button", { name: "Длинная модалка" }).click();
  const dialog = page.getByRole("dialog", { name: "Прокрутка настроек" });
  const body = dialog.locator(".rk-modal-body");
  const footer = dialog.getByRole("button", { name: "Готово" });
  await expect(footer).toBeInViewport();
  expect(await body.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
  await dialog.getByRole("button", { name: "Последнее действие" }).focus();
  await expect(dialog.getByRole("button", { name: "Последнее действие" })).toBeInViewport();
  await expect.poll(() => body.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Tab");
  await expect(footer).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
});

for (const overflowing of [false, true]) {
  test(`${overflowing ? "oversized" : "short"} menu stays reachable at the viewport edge`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`/?initial=1&font=20${overflowing ? "&longMenu=1" : ""}`);
    const trigger = page.getByRole("button", { name: "Меню модалки" });
    await trigger.evaluate((node) => {
      node.style.position = "fixed";
      node.style.bottom = "8px";
      node.style.right = "8px";
    });
    await trigger.click();
    const popup = page.locator(".rk-menu-popover");
    await expect(popup).toHaveAttribute("data-rk-ready", "true");
    if (!overflowing) await expect(popup).toHaveAttribute("data-rk-side", "top");
    const bounds = await popup.boundingBox();
    if (!bounds) throw new Error("Menu has no visible bounds");
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.y).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(360);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(640);
    await page.keyboard.press("End");
    await expect(page.getByRole("menuitem", { name: "Последний пункт" })).toBeFocused();
    await expect(page.getByRole("menuitem", { name: "Последний пункт" })).toBeInViewport();
    if (overflowing) expect(await popup.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  });
}

test("pending tooltip is cancelled on unmount and a fresh mount still opens", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Подсказка с задержкой" });
  await trigger.hover();
  await page.clock.fastForward(250);
  await page
    .getByRole("button", { name: "Перемонтировать" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await page.clock.fastForward(1000);
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.getByRole("button", { name: "Перемонтировать" }).click();
  await trigger.hover();
  await page.clock.fastForward(600);
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect(trigger).toHaveAccessibleDescription("Отложенное описание");
});

test("desktop framed shell supports the intermediate 16px font scale", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/?scenario=matrix&font=16&chrome=framed");
  await expect(page.getByRole("button", { name: "Сохранить", exact: true })).toBeInViewport();
  expect(await page.locator(".rk-root").evaluate((node) => getComputedStyle(node).fontSize)).toBe("16px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
  await page.getByRole("button", { name: "Длинная подпись маршрутизации" }).click();
  await expect(page.getByRole("dialog", { name: "Длинный поповер" })).toBeInViewport();
});
