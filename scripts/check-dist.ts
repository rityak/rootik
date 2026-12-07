import { existsSync, readFileSync } from "node:fs";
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

const dtsPath = resolve(root, "dist/index.d.ts");
if (existsSync(dtsPath)) {
  const dts = readFileSync(dtsPath, "utf8");
  if (/\.css["']/.test(dts)) {
    console.error("dist/index.d.ts must not contain CSS imports");
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}
console.log("dist layout ok");
