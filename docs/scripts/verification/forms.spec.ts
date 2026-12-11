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
async function submit(page: Page) {
  await page.getByRole("button", { name: "Сохранить форму" }).click();
  const output = page.getByRole("region", { name: "Данные формы" });
  await expect(output).not.toHaveText("[]");
  return JSON.parse(await output.innerText()) as [string, string][];
}

test("Field binds the label and current message while preserving extra descriptions", async ({ page }) => {
  await page.goto("/?scenario=forms");
  const input = page.getByRole("textbox", { name: "Адрес сервера", exact: true });
  await page.locator("label").filter({ hasText: "Адрес сервера" }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveAccessibleDescription("Настройка локального соединения Имя хоста без протокола");
  await page.getByRole("button", { name: "Показать ошибку" }).click();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription("Настройка локального соединения Проверьте адрес");
  await page.getByRole("button", { name: "Показать ошибку" }).click();
  await expect(input).not.toHaveAttribute("aria-invalid");
});

test("native groups, number and pickers serialize selected values rather than queries", async ({ page }) => {
  await page.goto("/?scenario=forms");
  const profile = page.getByRole("combobox", { name: "Профиль", exact: true });
  await profile.fill("Запад");
  await page.keyboard.press("ArrowDown");
  await expect(profile).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(profile).toHaveValue("Западный сервер");
  const data = await submit(page);
  expect(data).toEqual([
    ["server", "localhost"],
    ["route", "auto"],
    ["protocol", "tcp"],
    ["timeout", "1.5"],
    ["profile", "west"],
    ["groups", "core"],
  ]);
});

test("radio arrows skip disabled choices and checkbox required means at least one", async ({ page }) => {
  await page.goto("/?scenario=forms");
  await page.getByRole("radio", { name: "Автоматический", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Прямой", exact: true })).toBeChecked();
  await page.getByRole("checkbox", { name: "TCP", exact: true }).focus();
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Сохранить форму" }).click();
  await expect(page.getByRole("checkbox", { name: "TCP", exact: true })).toBeFocused();
  await page.getByRole("checkbox", { name: "UDP", exact: true }).focus();
  await page.keyboard.press("Space");
  expect((await submit(page)).filter(([name]) => name === "protocol")).toEqual([["protocol", "udp"]]);
});

test("uncontrolled reset restores defaults including checkbox visuals and picker labels", async ({
  page,
}) => {
  await page.goto("/?scenario=forms");
  await page.getByRole("radio", { name: "Прямой", exact: true }).check();
  await page.getByRole("checkbox", { name: "TCP", exact: true }).focus();
  await page.keyboard.press("Space");
  await page.getByRole("checkbox", { name: "UDP", exact: true }).focus();
  await page.keyboard.press("Space");
  await page.getByRole("spinbutton", { name: "Таймаут" }).fill("4");
  const profile = page.getByRole("combobox", { name: "Профиль", exact: true });
  await profile.fill("Запад");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Убрать Основные" }).click();
  await page.getByRole("button", { name: "Сбросить форму" }).click();
  await expect(page.getByRole("radio", { name: "Автоматический", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "TCP", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "UDP", exact: true })).not.toBeChecked();
  await expect(page.getByRole("spinbutton", { name: "Таймаут" })).toHaveValue("1.5");
  await expect(profile).toHaveValue("Восточный сервер");
  await expect(page.getByRole("button", { name: "Убрать Основные" })).toBeVisible();
  await expect(page.getByRole("listbox")).toHaveCount(0);
});

test("controlled values follow the owner and survive a native form reset", async ({ page }) => {
  await page.goto("/?scenario=forms&controlled=1");
  await page.getByRole("button", { name: "Обновить значения" }).click();
  await page.getByRole("button", { name: "Сбросить форму" }).click();
  await expect(page.getByRole("radio", { name: "Прямой", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "UDP", exact: true })).toBeChecked();
  await expect(page.getByRole("spinbutton", { name: "Таймаут" })).toHaveValue("6");
  await expect(page.getByRole("combobox", { name: "Профиль", exact: true })).toHaveValue("Западный сервер");
  await expect(page.getByRole("button", { name: "Убрать Пограничные" })).toBeVisible();
  await page.getByRole("checkbox", { name: "Выбрать все протоколы" }).focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("checkbox", { name: "Системный протокол" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Системный протокол" })).toBeDisabled();
});

test("NumberInput steps, clears and preserves native invalid editing without NaN", async ({ page }) => {
  await page.goto("/?scenario=forms");
  const number = page.getByRole("spinbutton", { name: "Таймаут" });
  await page.getByRole("button", { name: "Увеличить таймаут" }).click();
  await expect(number).toHaveValue("2");
  await expect(page.getByLabel("Числовое значение")).toHaveText("2");
  await page.getByRole("button", { name: "Очистить таймаут" }).click();
  await expect(page.getByLabel("Числовое значение")).toHaveText("null");
  await number.pressSequentially("-");
  expect(await number.evaluate((node) => (node as HTMLInputElement).validity.badInput)).toBe(true);
  await number.press("Tab");
  expect(await number.evaluate((node) => (node as HTMLInputElement).validity.badInput)).toBe(true);
  await expect(page.getByLabel("Числовое значение")).toHaveText("null");
  await number.fill("11");
  expect(await number.evaluate((node) => (node as HTMLInputElement).validity.rangeOverflow)).toBe(true);
});

test("picker required focuses the real input, with no dangling ARIA in empty results", async ({ page }) => {
  await page.goto("/?scenario=forms&empty=1");
  const profile = page.getByRole("combobox", { name: "Профиль", exact: true });
  await page.getByRole("button", { name: "Сохранить форму" }).click();
  await expect(profile).toBeFocused();
  expect(await profile.evaluate((node) => (node as HTMLInputElement).validationMessage)).toBe(
    "Выберите профиль",
  );
  await profile.fill("ничего");
  await expect(page.getByRole("status").filter({ hasText: "Профилей не найдено" })).toBeVisible();
  await expect(profile).not.toHaveAttribute("aria-controls");
  await expect(profile).not.toHaveAttribute("aria-activedescendant");
  await profile.fill("Восточ");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Сохранить форму" }).click();
  await expect(page.getByRole("combobox", { name: "Группы", exact: true })).toBeFocused();
});

test("MultiSelect toggles values, preserves locked items and supports keyboard deletion", async ({
  page,
}) => {
  await page.goto("/?scenario=forms");
  const input = page.getByRole("combobox", { name: "Группы", exact: true });
  await input.fill("Погранич");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Убрать Пограничные" })).toBeVisible();
  await expect(input).toBeFocused();
  await expect(page.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
  await page.keyboard.press("Backspace");
  await expect(page.getByRole("button", { name: "Убрать Пограничные" })).toBeFocused();
  await page.keyboard.press("Delete");
  await expect(page.getByRole("button", { name: "Убрать Пограничные" })).toHaveCount(0);
  await expect(input).toBeFocused();
  await expect(page.getByRole("button", { name: "Убрать Защищённые" })).toBeDisabled();
  await input.press("Backspace");
  await expect(page.getByRole("button", { name: "Убрать Основные" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(input).toBeFocused();
});

test("updating app-owned options preserves selected IDs and loading/error states", async ({ page }) => {
  await page.goto("/?scenario=forms");
  await page.getByRole("button", { name: "Обновить варианты" }).click();
  const input = page.getByRole("combobox", { name: "Профиль", exact: true });
  await expect(input).toHaveValue("Восточный сервер");
  await page.getByRole("button", { name: "Сменить состояние списка" }).click();
  await input.focus();
  await expect(page.getByRole("status").filter({ hasText: "Загрузка профилей" })).toHaveText(
    "Загрузка профилей",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Сменить состояние списка" }).click();
  await input.focus();
  await expect(page.getByRole("status").filter({ hasText: "Не удалось получить варианты" })).toHaveText(
    "Не удалось получить варианты",
  );
  await page.keyboard.press("Escape");
  expect((await submit(page)).find(([name]) => name === "profile")).toEqual(["profile", "east"]);
});

test("disabled Fieldset closes the popup and preserves the native first-legend exception", async ({
  page,
}) => {
  await page.goto("/?scenario=forms");
  const input = page.getByRole("combobox", { name: "Профиль", exact: true });
  await input.focus();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page
    .getByRole("button", { name: "Отключить группу" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(input).toBeDisabled();
  expect(await submit(page)).toEqual([["server", "localhost"]]);
  await page.getByRole("button", { name: "Включить группу" }).click();
  await input.focus();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Действие легенды" }).click();
  await expect(page.getByLabel("Действия легенды")).toHaveText("1");
  await expect(page.getByLabel("Заблокированное поле")).toBeDisabled();
  await page.getByRole("combobox", { name: "Выбор в легенде" }).focus();
  await expect(page.getByRole("listbox")).toBeVisible();
});

test("picker inside a native dialog consumes one Escape and outside pointer per layer", async ({ page }) => {
  await page.goto("/?scenario=forms");
  await page.getByRole("button", { name: "Открыть форму в модалке" }).click();
  const input = page.getByRole("combobox", { name: "Профиль модалки" });
  await input.focus();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("Восточный сервер");
  await input.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Настройки профиля" })).toBeVisible();
  await input.press("ArrowDown");
  await page.mouse.click(1, 1);
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Настройки профиля" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("IME Enter does not select or submit, and initially open picker resolves ARIA", async ({ page }) => {
  await page.goto("/?scenario=forms&initial=1");
  const input = page.getByRole("combobox", { name: "Профиль", exact: true });
  await expect(page.getByRole("listbox")).toBeVisible();
  await input.fill("Восточ");
  await input.dispatchEvent("compositionstart");
  await input.dispatchEvent("keydown", { key: "Enter", isComposing: true });
  await expect(page.getByRole("listbox")).toBeVisible();
  await expect(page.getByRole("region", { name: "Данные формы" })).toHaveText("[]");
  await input.dispatchEvent("compositionend");
  await input.press("ArrowDown");
  const active = await input.getAttribute("aria-activedescendant");
  expect(active).toBeTruthy();
  await expect(page.locator(`[id="${active}"]`)).toHaveAttribute("role", "option");
});

for (const mode of ["dark", "light"])
  for (const clarity of ["rich", "minimal"]) {
    test(`form selection narrow 20px ${mode}/${clarity}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 900 });
      await page.goto(`/?scenario=forms&font=20&density=compact&mode=${mode}&clarity=${clarity}`);
      const input = page.getByRole("combobox", { name: "Группы", exact: true });
      await input.fill("ОченьДлинная");
      await input.press("Enter");
      await expect(
        page.getByRole("button", { name: "Убрать ОченьДлиннаяГруппаМаршрутизацииБезПробелов" }),
      ).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      const popup = page.locator(".rk-selection-popover");
      const box = await popup.boundingBox();
      if (!box) throw new Error("Missing picker");
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(360);
      expect(await popup.evaluate((node) => getComputedStyle(node).backdropFilter)).toBe("none");
      await page.screenshot({ path: `test-results/forms-${mode}-${clarity}.png`, fullPage: true });
    });
  }

test("controlled picker open/query/value respect ownership and scroll active options", async ({ page }) => {
  await page.goto("/?scenario=picker-contracts");
  const input = page.getByRole("combobox", { name: "Контролируемый picker" });
  await input.focus();
  await input.press("ArrowUp");
  await expect(page.getByRole("option", { name: "Вариант 59", exact: true })).toBeInViewport();
  await input.press("Enter");
  await expect(page.getByLabel("Запрошенный вариант")).toHaveText("59");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.getByRole("button", { name: "Разрешить закрытие picker" }).click();
  await input.focus();
  await input.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(input).toHaveValue("Вариант 0");
});

test("external form ownership, cancelled reset and unmount clean up control bindings", async ({ page }) => {
  await page.goto("/?scenario=form-ownership");
  const number = page.getByRole("spinbutton", { name: "Внешнее число" });
  await number.fill("4");
  await page.getByRole("button", { name: "Сменить владельца" }).click();
  await page.getByRole("radio", { name: "Отдельный radio" }).focus();
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Сброс A" }).click();
  await expect(number).toHaveValue("4");
  await page.getByRole("button", { name: "Сброс B" }).click();
  await expect(number).toHaveValue("2");
  await expect(page.getByRole("radio", { name: "Отдельный radio" })).toBeChecked();
  await number.fill("7");
  await page.getByRole("button", { name: "Отменять reset" }).click();
  await page.getByRole("button", { name: "Сброс B" }).click();
  await expect(number).toHaveValue("7");
  const picker = page.getByRole("combobox", { name: "Внешний picker" });
  await picker.focus();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page
    .getByRole("button", { name: "Монтирование полей" })
    .evaluate((node) => (node as HTMLButtonElement).click());
  await expect(page.getByRole("listbox")).toHaveCount(0);
  expect(
    await page.evaluate(() => {
      const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
      document.dispatchEvent(event);
      return event.defaultPrevented;
    }),
  ).toBe(false);
  await page.getByRole("button", { name: "Монтирование полей" }).click();
  await expect(number).toHaveValue("2");
});

for (const preference of ["motion", "transparency"] as const) {
  test(`form selection respects reduced ${preference} at desktop 16px`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [
        { name: "prefers-reduced-motion", value: preference === "motion" ? "reduce" : "no-preference" },
        {
          name: "prefers-reduced-transparency",
          value: preference === "transparency" ? "reduce" : "no-preference",
        },
      ],
    });
    await page.goto("/?scenario=forms&font=16&clarity=rich");
    const input = page.getByRole("combobox", { name: "Профиль", exact: true });
    await input.fill("Запад");
    await input.press("Enter");
    await expect(input).toHaveValue("Западный сервер");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
  });
}
