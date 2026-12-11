import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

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

// Rollup can move shared code into chunks. Check every reachable module instead of
// assuming optional imports remain in the public entry file.
function inspectGraph(entry: string, optionalPeerAllowed: boolean): Set<string> {
  const visited = new Set<string>();
  const pending = [entry];
  while (pending.length > 0) {
    const file = pending.pop();
    if (!file || visited.has(file) || !existsSync(file)) continue;
    visited.add(file);
    const code = readFileSync(file, "utf8");
    const rel = relative(root, file);
    if (!optionalPeerAllowed && /@tabler\/icons-react|\.woff2|@font-face/.test(code)) {
      console.error(`${rel} leaks optional icons or fonts into the core module graph`);
      failed = true;
    }
    // These are literal ESM imports/re-exports produced by the library build,
    // including lazy imports. Arbitrary source parsing is intentionally unnecessary.
    const imports = code.matchAll(
      /\b(?:import|export)\s*(?:[^;"']*?\bfrom\s*)?["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
    );
    for (const match of imports) {
      const specifier = match[1] ?? match[2];
      if (!specifier) continue;
      if (specifier.startsWith(".")) {
        const target = resolve(dirname(file), specifier);
        if (!target.startsWith(`${distDir}${sep}`) || !existsSync(target)) {
          console.error(`${rel} imports missing or out-of-dist module ${specifier}`);
          failed = true;
        } else if (target.endsWith(".js")) {
          pending.push(target);
        }
      } else if (
        !/^react(?:-dom)?(?:\/|$)/.test(specifier) &&
        !(optionalPeerAllowed && /^@tabler\/icons-react(?:\/|$)/.test(specifier))
      ) {
        console.error(`${rel} imports unexpected runtime dependency ${specifier}`);
        failed = true;
      }
    }
  }
  return visited;
}

const coreModules = inspectGraph(resolve(distDir, "index.js"), false);
const iconsModules = inspectGraph(resolve(distDir, "icons/index.js"), true);

const iconsJsPath = resolve(root, "dist/icons/index.js");
if (existsSync(iconsJsPath)) {
  if (![...iconsModules].some((file) => readFileSync(file, "utf8").includes("@tabler/icons-react"))) {
    console.error("dist/icons module graph must keep @tabler/icons-react external");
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
console.log(`dist layout ok (${coreModules.size} reachable core JS modules)`);
