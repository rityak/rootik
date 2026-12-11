import { expect, type Page, test } from "@playwright/test";

async function open(page: Page, query = "") {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto(`/?scenario=compatibility${query}`);
  await expect(page.locator('[data-compat-case="C24"]')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return errors;
}
const sample = (page: Page, id: string) => page.locator(`[data-compat-case="${id}"]`);
async function chromeIssues(page: Page) {
  return page.locator(".rk-top-bar,.rk-section-header,.rk-status-bar").evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      const box = node.getBoundingClientRect();
      return [...node.querySelectorAll<HTMLElement>("button,input,select,h3,h4")].flatMap((control) => {
        const rect = control.getBoundingClientRect();
        if (!rect.width || !rect.height) return [];
        return rect.left < box.left - 1 ||
          rect.right > box.right + 1 ||
          rect.top < box.top - 1 ||
          rect.bottom > box.bottom + 1
          ? [
              {
                host: node.className,
                name: control.textContent || control.getAttribute("aria-label"),
                width: rect.width,
                height: rect.height,
              },
            ]
          : [];
      });
    }),
  );
}

test("24 compatibility compositions mount with valid interactive nesting and mounted IDREF", async ({
  page,
}) => {
  const errors = await open(page);
  await expect(page.locator("[data-compat-case]")).toHaveCount(24);
  await expect(page.getByRole("main")).toHaveCount(1);
  expect(
    await sample(page, "C10")
      .locator(".rk-list-row-leading")
      .first()
      .evaluate((node) => node.tagName),
  ).toBe("DIV");
  await expect(page.locator("button button,button a[href],a a[href],form form")).toHaveCount(0);
  const broken = await page
    .locator("[aria-controls],[aria-describedby],[aria-labelledby],[aria-activedescendant]")
    .evaluateAll((nodes) =>
      nodes.flatMap((node) =>
        ["aria-controls", "aria-describedby", "aria-labelledby", "aria-activedescendant"].flatMap((attr) =>
          (node.getAttribute(attr) ?? "")
            .split(/\s+/)
            .filter((id) => id && !node.ownerDocument.getElementById(id))
            .map((id) => `${attr}=${id}`),
        ),
      ),
    );
  expect(broken).toEqual([]);
  expect(errors).toEqual([]);
});
for (const setup of [
  { width: 1280, font: 13, mode: "dark", clarity: "rich", density: "default", rtl: false },
  { width: 360, font: 13, mode: "dark", clarity: "rich", density: "default", rtl: false },
  { width: 360, font: 20, mode: "light", clarity: "minimal", density: "compact", rtl: false },
  { width: 360, font: 20, mode: "dark", clarity: "minimal", density: "comfortable", rtl: true },
  { width: 360, font: 26, mode: "light", clarity: "rich", density: "default", rtl: false },
]) {
  test(`composition chrome fits ${setup.width}/${setup.font}/${setup.mode}/${setup.clarity}/${setup.density}/${setup.rtl ? "rtl" : "ltr"}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: setup.width, height: 900 });
    const errors = await open(
      page,
      `&font=${setup.font}&mode=${setup.mode}&clarity=${setup.clarity}&density=${setup.density}&direction=${setup.rtl ? "rtl" : "ltr"}`,
    );
    await expect.poll(() => chromeIssues(page)).toEqual([]);
    await expect
      .poll(() =>
        page
          .locator('[data-testid="composition-lab"]')
          .evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
      )
      .toBe(true);
    expect(errors).toEqual([]);
  });
}
for (const width of [280, 360]) {
  test(`fresh composition container ${width}px inside wide viewport`, async ({ page }) => {
    const errors = await open(page, `&container=${width}px`);
    await expect.poll(() => chromeIssues(page)).toEqual([]);
    expect(await sample(page, "C03").evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test("header actions, fields and no-drag retain native behavior", async ({ page }) => {
  const errors = await open(page);
  const header = sample(page, "C01");
  await header.getByRole("textbox").fill("Иркутск ЙЁ");
  await header.getByRole("button", { name: "Применить", exact: true }).click();
  await expect(page.getByLabel("Применения")).toHaveText("1");
  expect(
    await header
      .getByRole("button", { name: "Применить", exact: true })
      .evaluate((node) => getComputedStyle(node).getPropertyValue("-webkit-app-region")),
  ).toBe("no-drag");
  await header.getByRole("button", { name: "Меню хедера" }).click();
  await expect(page.getByRole("menuitem", { name: /Проверить/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(header.getByRole("button", { name: "Меню хедера" })).toBeFocused();
  expect(errors).toEqual([]);
});

test("Toolbar keeps roving and native text keys with grouped controls", async ({ page }) => {
  const errors = await open(page);
  const bar = sample(page, "C06").getByRole("toolbar", {
    name: "Композиционная панель инструментов",
    exact: true,
  });
  await expect
    .poll(() =>
      bar.evaluate(
        (root) =>
          [...root.querySelectorAll('[tabindex="0"]')].filter(
            (item) => item.closest('[role="toolbar"]') === root,
          ).length,
      ),
    )
    .toBe(1);
  const input = bar.getByRole("textbox");
  await input.focus();
  await input.press("End");
  await input.press("ArrowLeft");
  await expect(input).toBeFocused();
  expect(
    await input.evaluate((node) => (node instanceof HTMLInputElement ? node.selectionStart : null)),
  ).toBe(1);
  await bar.getByRole("button", { name: "Назад", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(bar.getByRole("button", { name: "Вперёд", exact: true })).toBeFocused();
  expect(errors).toEqual([]);
});

test("Dock retains tooltip/indicator ownership and enabled roving", async ({ page }) => {
  const errors = await open(page);
  const dock = sample(page, "C07").getByRole("toolbar");
  await dock.getByRole("button", { name: "Обзор приложения" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(dock.getByRole("button", { name: "Сообщения", exact: true })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(dock.getByRole("button", { name: "Обзор приложения" })).toBeFocused();
  expect(errors).toEqual([]);
});

test("static list rows and native table cells contain independent controls", async ({ page }) => {
  const errors = await open(page);
  const row = sample(page, "C10");
  await row.getByRole("switch").click();
  await expect(row.getByRole("switch")).toBeChecked();
  const table = sample(page, "C11");
  await table.getByRole("checkbox").focus();
  await page.keyboard.press("Space");
  await expect(table.getByRole("checkbox")).toBeChecked();
  await table.getByRole("combobox").selectOption("Direct");
  await expect(table.getByRole("combobox")).toHaveValue("Direct");
  await table.getByRole("button", { name: "Меню ячейки" }).click();
  await expect(page.getByRole("menuitem", { name: /Проверить/ })).toBeVisible();
  await page.keyboard.press("Escape");
  expect(errors).toEqual([]);
});

test("retained tab popup is hidden with its panel and draft survives", async ({ page }) => {
  const errors = await open(page);
  const tabs = sample(page, "C12");
  await tabs.getByRole("textbox", { name: "Черновик вкладки" }).fill("Новый черновик");
  await tabs.getByRole("button", { name: "Фильтр вкладки" }).click();
  await page.getByRole("button", { name: "Переключить из popup" }).click();
  await expect(page.getByRole("dialog", { name: "Панель вкладки", exact: true })).not.toBeVisible();
  await expect(tabs.getByRole("tab", { name: "График", exact: true })).toBeFocused();
  await tabs.getByRole("tab", { name: /Настройки/ }).click();
  await expect(tabs.getByRole("textbox", { name: "Черновик вкладки" })).toHaveValue("Новый черновик");
  expect(errors).toEqual([]);
});

for (const kind of ["Modal", "Drawer", "Popover", "Window"]) {
  test(`nested popup in composition ${kind} keeps owner and dismisses one layer`, async ({ page }) => {
    const errors = await open(page);
    await page
      .getByRole("button", {
        name: kind === "Popover" ? "Открыть форму Popover" : `Открыть композицию ${kind}`,
        exact: true,
      })
      .click();
    const label = kind === "Modal" ? "Меню модалки" : kind === "Window" ? "Меню инспектора" : "";
    if (label) {
      await page.getByRole("button", { name: label }).click();
      const menu = page.getByRole("menu");
      await expect(menu).toBeVisible();
      if (kind === "Modal") expect(await menu.evaluate((node) => !!node.closest("dialog:modal"))).toBe(true);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("button", { name: label })).toBeFocused();
    } else await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    expect(errors).toEqual([]);
  });
}

test("retained content and scoped service/media compositions remain interactive", async ({ page }) => {
  const errors = await open(page);
  const retained = sample(page, "C21");
  await retained.getByLabel("Черновик MotionLayer").fill("Сохранено ЙЁ");
  await retained.getByRole("button", { name: "Переключить видимость" }).click();
  await expect(retained.getByLabel("Черновик MotionLayer")).not.toBeVisible();
  await retained.getByRole("button", { name: "Переключить видимость" }).click();
  await expect(retained.getByLabel("Черновик MotionLayer")).toHaveValue("Сохранено ЙЁ");
  await retained.getByRole("button", { name: "Переключить busy" }).click();
  expect(await retained.getByLabel("Черновик под busy").evaluate((node) => !!node.closest("[inert]"))).toBe(
    true,
  );
  await sample(page, "C24").getByRole("button", { name: "Локальное меню" }).click();
  expect(
    await page.getByRole("menu").evaluate((node) => node.closest(".rk-root")?.getAttribute("data-rk-mode")),
  ).toBe("light");
  await page.keyboard.press("Escape");
  await sample(page, "C23").getByRole("button", { name: "Озеро Байкал", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Image viewer" })).toBeVisible();
  await page.keyboard.press("Escape");
  expect(errors).toEqual([]);
});

test("retained tab owns a live native Modal through external selection", async ({ page }) => {
  const errors = await open(page);
  const tabs = sample(page, "C12");
  await tabs.getByRole("button", { name: "Диалог вкладки", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Диалог retained вкладки", exact: true });
  await dialog.getByRole("button", { name: "Переключить вкладку за диалогом" }).click();
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((node) => node.matches(":modal"))).toBe(true);
  await expect(dialog.getByRole("button", { name: "Переключить вкладку за диалогом" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(tabs.getByRole("tab", { name: "График", exact: true })).toBeFocused();
  expect(errors).toEqual([]);
});

test("InputGroup and external Modal footer preserve native form validity and ownership", async ({ page }) => {
  const errors = await open(page);
  const form = sample(page, "C19");
  await form.getByLabel("URL", { exact: true }).fill("baikal.example");
  await form.getByRole("button", { name: "Сохранить сетевые параметры" }).click();
  await expect(form.getByLabel("Результат сетевой формы")).toHaveText(
    '[["url","baikal.example"],["token","ЙЁ-token"]]',
  );
  await sample(page, "C14").getByRole("button", { name: "Открыть композицию Modal" }).click();
  const input = page.getByLabel("Имя в модалке");
  await input.clear();
  await page.getByRole("button", { name: "Сохранить профиль", exact: true }).click();
  await expect(input).toBeFocused();
  await input.fill("Байкал");
  await page.getByRole("button", { name: "Сохранить профиль", exact: true }).click();
  await expect(input).not.toBeVisible();
  expect(errors).toEqual([]);
});

test("NavRail collapse, Accordion and Spoiler preserve usable controls", async ({ page }) => {
  const errors = await open(page);
  const navigation = sample(page, "C08");
  await navigation.getByRole("button", { name: "Свернуть навигацию" }).click();
  await expect(navigation.getByRole("button", { name: "Поиск навигации" })).toBeVisible();
  await navigation.getByRole("button", { name: "Свернуть навигацию" }).click();
  await expect(navigation.getByRole("textbox")).toBeVisible();
  const accordion = sample(page, "C13");
  await accordion.getByRole("textbox").fill("ЙЁ профиль");
  await accordion.getByRole("button", { name: /Параметры профиля/ }).click();
  await expect(accordion.getByRole("textbox")).not.toBeVisible();
  await accordion.getByRole("button", { name: /Параметры профиля/ }).click();
  const spoiler = sample(page, "C21");
  await spoiler.getByRole("button", { name: "Show more", exact: true }).click();
  await spoiler.getByRole("button", { name: "Меню Spoiler" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  expect(errors).toEqual([]);
});

for (const preference of ["reduced-motion", "reduced-transparency", "forced-colors"] as const) {
  test(`independent composition preference ${preference}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 900 });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [
        {
          name: preference === "forced-colors" ? "forced-colors" : `prefers-${preference}`,
          value: preference === "forced-colors" ? "active" : "reduce",
        },
      ],
    });
    const errors = await open(page, "&chrome=flush&font=20");
    await expect.poll(() => chromeIssues(page)).toEqual([]);
    await sample(page, "C01").getByRole("button", { name: "Меню хедера" }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press("Escape");
    if (preference === "reduced-transparency")
      expect(
        await page
          .locator(".rk-shell-chrome")
          .first()
          .evaluate((node) => getComputedStyle(node).backdropFilter),
      ).toBe("none");
    if (preference === "reduced-motion")
      expect(
        await sample(page, "C01")
          .getByRole("button", { name: "Применить", exact: true })
          .evaluate((node) =>
            getComputedStyle(node)
              .transitionDuration.split(",")
              .every((value) => Number.parseFloat(value) === 0),
          ),
      ).toBe(true);
    if (preference === "forced-colors")
      expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
    expect(errors).toEqual([]);
  });
}

for (const flow of ["simultaneous", "removed-trigger"] as const) {
  test(`retained tab restores native Modal focus for ${flow}`, async ({ page }) => {
    const errors = await open(page);
    const tabs = sample(page, "C12");
    const dialog = page.getByRole("dialog", { name: "Диалог retained вкладки", exact: true });
    if (flow === "simultaneous") {
      await tabs.getByRole("button", { name: "Открыть диалог и переключить вкладку", exact: true }).click();
    } else {
      await tabs.getByRole("button", { name: "Диалог вкладки", exact: true }).click();
      await dialog
        .getByRole("button", { name: "Удалить триггер и переключить вкладку", exact: true })
        .click();
    }
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(tabs.getByRole("tab", { name: "График", exact: true })).toBeFocused();
    expect(errors).toEqual([]);
  });
}

test("narrow navigation/segments retain whole labels, table fields retain editing width and window is opaque", async ({
  page,
}) => {
  const errors = await open(page, "&container=280px&font=20");
  const labels = page.locator(
    '[data-compat-case="C05"] .rk-nav-item-label,[data-compat-case="C06"] .rk-segment-label',
  );
  expect(
    await labels.evaluateAll((nodes) =>
      nodes
        .map((node) => ({
          text: node.textContent,
          height: node.getBoundingClientRect().height,
          line: Number.parseFloat(getComputedStyle(node).lineHeight),
        }))
        .filter((item) => item.height > item.line * 1.1),
    ),
  ).toEqual([]);
  expect(
    await sample(page, "C11")
      .locator(".rk-select-shell")
      .evaluate((node) => node.getBoundingClientRect().width),
  ).toBeGreaterThanOrEqual(156);
  await sample(page, "C17").getByRole("button", { name: "Открыть композицию Window", exact: true }).click();
  expect(
    await page.locator(".rk-floating-window").evaluate((node) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d");
      if (!context) return false;
      context.fillStyle = getComputedStyle(node).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      return context.getImageData(0, 0, 1, 1).data[3] === 255;
    }),
  ).toBe(true);
  expect(errors).toEqual([]);
});
