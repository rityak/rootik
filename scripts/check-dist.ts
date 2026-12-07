import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const distDir = resolve(root, "dist");
const required = [
  "dist/index.js",
  "dist/index.d.ts",
  "dist/icons/index.js",
  "dist/icons/index.d.ts",
  "dist/styles.css",
  "dist/fonts.css",
  "dist/fonts/OFL-GolosText.txt",
  "dist/fonts/OFL-IBMPlexMono.txt",
] as const;

let failed = false;
for (const rel of required) {
  const file = resolve(root, rel);
  if (!existsSync(file)) {
    console.error(`missing ${rel}`);
    failed = true;
  }
}

function collectFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) {
    return out;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

for (const file of collectFiles(distDir)) {
  const rel = relative(root, file);
  if (file.endsWith(".d.ts")) {
    const dts = readFileSync(file, "utf8");
    if (/\.css["']/.test(dts)) {
      console.error(`${rel} must not contain CSS imports`);
      failed = true;
    }
    if (/@ladle\/react|vite\/client/.test(dts)) {
      console.error(`${rel} leaked dev-only ambient types`);
      failed = true;
    }
  }
}

const coreJsPath = resolve(root, "dist/index.js");
if (existsSync(coreJsPath)) {
  const coreJs = readFileSync(coreJsPath, "utf8");
  if (coreJs.includes("@tabler/icons-react")) {
    console.error("dist/index.js must not reference optional peer @tabler/icons-react");
    failed = true;
  }
}

const iconsJsPath = resolve(root, "dist/icons/index.js");
if (existsSync(iconsJsPath)) {
  const iconsJs = readFileSync(iconsJsPath, "utf8");
  if (!iconsJs.includes("@tabler/icons-react")) {
    console.error("dist/icons/index.js must keep @tabler/icons-react external");
    failed = true;
  }
}

const stylesCssPath = resolve(root, "dist/styles.css");
if (existsSync(stylesCssPath)) {
  const stylesCss = readFileSync(stylesCssPath, "utf8");
  if (/@font-face|\.woff2/.test(stylesCss)) {
    console.error("dist/styles.css must stay font-free (fonts belong strictly in dist/fonts.css)");
    failed = true;
  }
}

const fontsCssPath = resolve(root, "dist/fonts.css");
if (existsSync(fontsCssPath)) {
  const fontsCss = readFileSync(fontsCssPath, "utf8");
  const urls = Array.from(fontsCss.matchAll(/url\(["']?(\.\/fonts\/[^"')]+)["']?\)/g), (m) => m[1]);
  if (urls.length < 10) {
    console.error(`expected at least 10 woff2 references in dist/fonts.css, found ${urls.length}`);
    failed = true;
  }
  for (const relUrl of urls) {
    if (!relUrl) continue;
    const target = resolve(distDir, relUrl);
    if (!existsSync(target)) {
      console.error(`missing font binary referenced by dist/fonts.css: ${relUrl}`);
      failed = true;
    }
  }
}

if (failed) {
  process.exit(1);
}
console.log("dist layout ok");
