import { existsSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const required = ["dist/index.js", "dist/index.d.ts", "dist/styles.css"] as const;

let failed = false;
for (const rel of required) {
  const file = resolve(root, rel);
  if (!existsSync(file)) {
    console.error(`missing ${rel}`);
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}
console.log("dist layout ok");
