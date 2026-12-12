import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

const root = new URL("../../../", import.meta.url);
const read = (file: string) => readFileSync(fileURLToPath(new URL(file, root)), "utf8");
function components(file: string) {
  // Public barrels use explicit named exports; snake-case constants and type-only names are excluded.
  return [...read(file).matchAll(/export\s*\{([^}]+)\}\s*from/g)].flatMap((match) =>
    (match[1] ?? "")
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part && !part.startsWith("type "))
      .map((part) => part.split(/\s+as\s+/).at(-1) ?? "")
      .filter((name) => /^[A-Z][A-Za-z0-9]*$/.test(name)),
  );
}
test("all public components and all historical scenarios have one accepted catalogue entry", () => {
  const core = components("src/index.ts");
  const icons = components("src/icons/index.ts").filter((name) => !core.includes(name));
  const audit = read("docs/component-audit.md");
  const current = [...audit.matchAll(/^\| \[([A-Z]\w+)\]\(\.\.\/src\/[^)]+\) \|.*$/gm)].map(
    (match) => match[1] ?? "",
  );
  expect(core.length).toBe(180);
  expect(icons.length).toBe(29);
  expect(new Set(current).size).toBe(current.length);
  expect([...current].sort()).toEqual([...core, ...icons].sort());
  const exact = audit
    .split("\n")
    .filter((line) => line.startsWith("| [") && line.endsWith("| То же имя |")).length;
  const recipes = [
    ...audit.matchAll(/\[Проверяемый рецепт\]\(guides\/composition-recipes\.md#([^)]+)\)/g),
  ].map((match) => match[1] ?? "");
  expect(exact).toBe(130);
  expect(recipes.length).toBe(33);
  expect(new Set(recipes).size).toBe(33);
  expect(exact + recipes.length).toBe(163);
  for (const anchor of recipes)
    expect(read("docs/guides/composition-recipes.md")).toContain(`id="${anchor}"`);
  expect(audit).not.toMatch(/^\| \[[^\n]+\| (Нужно|Частично|Кандидат|Декор) \|/m);
});
