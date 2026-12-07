import { readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

const dirs = [
  "dist",
  "build",
  ".ladle/build",
  "test-results",
  "playwright-report",
  "build-design-lab",
] as const;

for (const dir of dirs) {
  rmSync(join(root, dir), { recursive: true, force: true });
}

for (const name of readdirSync(root)) {
  if (name.endsWith(".tgz")) {
    rmSync(join(root, name), { force: true });
  }
}
