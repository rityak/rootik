import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium } from "@playwright/test";
import { build, type PreviewServer, preview } from "vite";

const root = resolve(import.meta.dirname, "..");
const template = join(root, "docs/scripts/consumer-smoke");
const workspaceModules = join(root, "node_modules");
const temporary = mkdtempSync(join(tmpdir(), "rootik-consumer-"));
const fixture = join(temporary, "app");
const fixtureModules = join(fixture, "node_modules");
const packedPackage = join(fixtureModules, "rootik");
const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  version: string;
};

function filesIn(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(file) : [file];
  });
}

function sizes(files: readonly string[]): { raw: number; gzip: number } {
  return files.reduce(
    (total, file) => {
      const contents = readFileSync(file);
      return { raw: total.raw + contents.length, gzip: total.gzip + gzipSync(contents).length };
    },
    { raw: 0, gzip: 0 },
  );
}

function linkDependency(name: string) {
  const target = join(fixtureModules, name);
  mkdirSync(dirname(target), { recursive: true });
  assert.ok(existsSync(join(workspaceModules, name)), `Install locked dependency ${name} first`);
  symlinkSync(join(workspaceModules, name), target, "junction");
}

function typecheck() {
  execFileSync("node", [join(workspaceModules, "typescript/bin/tsc"), "-p", fixture], {
    cwd: fixture,
    stdio: "inherit",
  });
}

function extractDocumentationExamples(): number {
  const guides = join(root, "docs/guides");
  const sources = [
    join(root, "README.md"),
    ...readdirSync(guides)
      .filter((name) => name.endsWith(".md"))
      .sort()
      .map((name) => join(guides, name)),
  ];
  const output = join(fixture, "documentation");
  mkdirSync(output);
  let count = 0;
  for (const source of sources) {
    const markdown = readFileSync(source, "utf8");
    let snippet = 0;
    for (const match of markdown.matchAll(/^```tsx[^\S\r\n]*\r?\n([\s\S]*?)^```[^\S\r\n]*$/gm)) {
      snippet += 1;
      const sourceName = relative(root, source);
      const line = markdown.slice(0, match.index).split("\n").length + 1;
      const filename = `${sourceName.replace(/[^\w-]/g, "-")}-${snippet}.tsx`;
      writeFileSync(join(output, filename), `// ${sourceName}:${line}\n${match[1]}\nexport {};\n`);
      count += 1;
    }
  }
  assert.ok(count > 0, "README and guides must contain typechecked TSX examples");
  return count;
}

async function buildClient(output: string) {
  await build({
    configFile: false,
    root: fixture,
    logLevel: "warn",
    resolve: { preserveSymlinks: true },
    esbuild: { jsx: "automatic" },
    build: { outDir: output, assetsInlineLimit: 0, emptyOutDir: true },
  });
}

async function buildMeasurement(entry: string, output: string) {
  await build({
    configFile: false,
    root: fixture,
    logLevel: "warn",
    resolve: { preserveSymlinks: true },
    build: {
      outDir: output,
      emptyOutDir: true,
      minify: "esbuild",
      lib: { entry: join(fixture, entry), formats: ["es"], fileName: "index" },
      rollupOptions: { external: [/^react(?:-dom)?(?:\/|$)/] },
    },
  });
  const js = filesIn(output).filter((file) => file.endsWith(".js"));
  return { ...sizes(js), code: js.map((file) => readFileSync(file, "utf8")).join("\n") };
}

function addressOf(server: PreviewServer): string {
  const address = server.httpServer.address();
  assert.ok(address && typeof address !== "string");
  return `http://127.0.0.1:${address.port}`;
}

async function stopServer(server: PreviewServer) {
  await new Promise<void>((complete, reject) => {
    server.httpServer.close((error) => (error ? reject(error) : complete()));
    if ("closeAllConnections" in server.httpServer) server.httpServer.closeAllConnections();
  });
}

try {
  for (const required of ["index.js", "index.d.ts", "styles.css", "icons/index.js", "icons/index.d.ts"]) {
    assert.ok(existsSync(join(root, "dist", required)), `Missing dist/${required}; run bun run build first`);
  }
  cpSync(template, fixture, { recursive: true });
  // npm pack does not run lifecycle scripts here: the ordinary check command
  // already builds dist, and recursively invoking prepublish would be incorrect.
  // npm 11 returns an array; npm 12 keys the same pack records by package name.
  const packed = JSON.parse(
    execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", temporary], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, npm_config_cache: join(temporary, "npm-cache") },
    }),
  ) as
    | { filename: string; files: { path: string }[] }[]
    | Record<string, { filename: string; files: { path: string }[] }>;
  const [archive] = Object.values(packed);
  assert.ok(archive, "npm pack returned no archive");
  assert.ok(archive.files.every((file) => !/^(?:src|docs|scripts|node_modules)\//.test(file.path)));
  mkdirSync(packedPackage, { recursive: true });
  execFileSync("tar", [
    "-xzf",
    join(temporary, archive.filename),
    "-C",
    packedPackage,
    "--strip-components=1",
  ]);
  const packedMetadata = JSON.parse(readFileSync(join(packedPackage, "package.json"), "utf8")) as {
    version: string;
    dependencies?: Record<string, string>;
  };
  assert.equal(packedMetadata.version, packageJson.version);
  assert.equal(Object.keys(packedMetadata.dependencies ?? {}).length, 0);
  writeFileSync(join(fixture, "package.json"), JSON.stringify({ private: true, type: "module" }));
  // Keep the fixture outside the repository so npm resolution cannot silently
  // pick up the optional Tabler peer from the workspace's parent node_modules.
  for (const name of [
    "react",
    "react-dom",
    "scheduler",
    "@types/node",
    "@types/react",
    "@types/react-dom",
    "csstype",
    "undici-types",
  ]) {
    linkDependency(name);
  }
  const requireFromFixture = createRequire(join(fixture, "package.json"));
  assert.equal(requireFromFixture.resolve("rootik"), join(packedPackage, "dist/index.js"));
  assert.throws(() => requireFromFixture.resolve("@tabler/icons-react"), { code: "MODULE_NOT_FOUND" });
  // Optional entrypoint is introduced only after the core phase has passed.
  rmSync(join(fixture, "optional.tsx"));
  typecheck();

  const ssrOutput = join(temporary, "ssr");
  await build({
    configFile: false,
    root: fixture,
    logLevel: "warn",
    resolve: { preserveSymlinks: true },
    esbuild: { jsx: "automatic" },
    ssr: { external: ["rootik", "react", "react-dom/server"] },
    build: {
      ssr: join(fixture, "server.tsx"),
      outDir: ssrOutput,
      emptyOutDir: true,
      rollupOptions: { output: { entryFileNames: "server.mjs" } },
    },
  });
  // The SSR entry must resolve peers and rootik relative to the installed fixture.
  const serverEntry = join(fixture, "server.mjs");
  cpSync(join(ssrOutput, "server.mjs"), serverEntry);
  const html = execFileSync("node", ["--preserve-symlinks", serverEntry], {
    cwd: fixture,
    encoding: "utf8",
  });
  const indexTemplate = readFileSync(join(template, "index.html"), "utf8");
  writeFileSync(join(fixture, "index.html"), indexTemplate.replace("<!--ssr-->", html));
  const coreOutput = join(temporary, "core");
  await buildClient(coreOutput);
  const coreFiles = filesIn(coreOutput);
  assert.ok(
    coreFiles.every((file) => !file.endsWith(".woff2")),
    "Core client must not load optional fonts",
  );
  assert.ok(
    coreFiles
      .filter((file) => file.endsWith(".css"))
      .every((file) => !/@font-face/.test(readFileSync(file, "utf8"))),
    "Core CSS must remain font-free",
  );

  writeFileSync(join(fixture, "tiny.ts"), 'export { Text } from "rootik";\n');
  writeFileSync(join(fixture, "whole.ts"), 'export * from "rootik";\n');
  const tiny = await buildMeasurement("tiny.ts", join(temporary, "tiny"));
  const whole = await buildMeasurement("whole.ts", join(temporary, "whole"));
  assert.ok(tiny.raw < whole.raw, "Text-only consumer must tree-shake the rest of the kit");
  for (const marker of [
    "rk-area-chart",
    "rk-command-dialog",
    "rk-backdrop",
    "rk-progress-ring",
    "rk-timeline",
    "rk-composition-chart",
    "rk-stacked-bar-chart",
    "rk-gauge",
    "rk-histogram",
    "rk-scatter-chart",
    "rk-heatmap",
    "rk-treemap",
    "rk-image-grid",
    "rk-qr-code",
    "rk-pin-input",
    "rk-code-editor",
    "rk-schema-form",
    "rk-floating-window",
    "rk-tour-title",
    "rk-power-button",
    "rk-svg-artwork",
    "rk-number-digit",
    "rk-text-shimmer",
  ]) {
    assert.ok(whole.code.includes(marker), `Whole-core measurement must retain ${marker}`);
    assert.ok(!tiny.code.includes(marker), `Text-only consumer retained unused ${marker}`);
  }

  linkDependency("@tabler/icons-react");
  cpSync(join(template, "optional.tsx"), join(fixture, "optional.tsx"));
  // Use a fresh process after adding the peer: resolvers can cache the core
  // phase's intentional MODULE_NOT_FOUND result.
  execFileSync(
    "node",
    [
      "--preserve-symlinks",
      "--input-type=module",
      "--eval",
      'import assert from "node:assert/strict"; import { createElement } from "react"; ' +
        'import { renderToStaticMarkup } from "react-dom/server"; import { CheckIcon } from "rootik/icons"; ' +
        'assert.match(renderToStaticMarkup(createElement(CheckIcon, { label: "Connected" })), /<svg/);',
    ],
    { cwd: fixture, stdio: "inherit" },
  );
  const documentationExamples = extractDocumentationExamples();
  typecheck();
  writeFileSync(
    join(fixture, "index.html"),
    indexTemplate.replace("/entry-client.tsx", "/optional.tsx").replace("<!--ssr-->", ""),
  );
  const optionalOutput = join(temporary, "optional");
  await buildClient(optionalOutput);
  const optionalFiles = filesIn(optionalOutput);
  const fonts = optionalFiles.filter((file) => file.endsWith(".woff2"));
  assert.equal(fonts.length, 10, "Optional font pack must emit all Cyrillic and Latin font files");
  for (const file of fonts) assert.ok(readFileSync(file).length > 0);
  const optionalCss = optionalFiles.filter((file) => file.endsWith(".css"));
  assert.ok(optionalCss.some((file) => /@font-face/.test(readFileSync(file, "utf8"))));
  for (const file of optionalCss) {
    for (const match of readFileSync(file, "utf8").matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)) {
      const url = match[1];
      assert.ok(url);
      const target = url.startsWith("/") ? resolve(optionalOutput, `.${url}`) : resolve(dirname(file), url);
      assert.ok(existsSync(target), `Unresolvable emitted font ${url}`);
    }
  }
  for (const license of ["OFL-GolosText.txt", "OFL-IBMPlexMono.txt"]) {
    assert.ok(existsSync(join(packedPackage, "dist/fonts", license)), `Missing font license ${license}`);
  }

  const browser = await chromium.launch({ headless: true });
  const browserErrors: string[] = [];
  try {
    for (const [outDir, optional] of [
      [coreOutput, false],
      [optionalOutput, true],
    ] as const) {
      const server = await preview({
        configFile: false,
        root: fixture,
        logLevel: "error",
        preview: { host: "127.0.0.1", port: 0, strictPort: true },
        build: { outDir },
      });
      const page = await browser.newPage();
      page.on("pageerror", (error) => browserErrors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") browserErrors.push(message.text());
      });
      try {
        await page.goto(addressOf(server), { waitUntil: "networkidle" });
        if (optional) {
          await page.getByText("Шрифты и иконки подключаются отдельно").waitFor();
          assert.ok(await page.locator(".rk-icon svg").count(), "Optional icon must render its SVG");
          await page.evaluate(() => document.fonts.ready);
          assert.ok(await page.evaluate(() => document.fonts.check('13px "Golos Text"')));
        } else {
          const dialog = page.getByRole("dialog", { name: "Начальная модалка", exact: true });
          await dialog.waitFor();
          assert.ok(
            await dialog.evaluate((node) => node.matches(":modal")),
            "Initial dialog must enter top-layer",
          );
          await page.keyboard.press("Escape");
          await dialog.waitFor({ state: "hidden" });
          await page.getByRole("button", { name: "Count: 0", exact: true }).click();
          await page.getByRole("button", { name: "Count: 1", exact: true }).waitFor();
          await page.getByLabel("Адрес сервера").fill("example.local");
          await page.getByRole("tab", { name: "Настройки", exact: true }).click();
          const settingsPanel = page.getByRole("tabpanel").filter({ hasText: "Настройки клиента" });
          await settingsPanel.waitFor({ state: "attached" });
          assert.ok(
            await settingsPanel.isVisible(),
            JSON.stringify(
              await settingsPanel.evaluate((node) => ({
                box: node.getBoundingClientRect().toJSON(),
                display: getComputedStyle(node).display,
                font: getComputedStyle(node).font,
                lineHeight: getComputedStyle(node).lineHeight,
              })),
            ),
          );
          const profile = page.getByRole("combobox", { name: "Профиль пакета", exact: true });
          await profile.fill("West");
          await profile.press("Enter");
          assert.equal(await profile.inputValue(), "West");
          const groups = page.getByRole("combobox", { name: "Группы пакета", exact: true });
          await groups.fill("Two");
          await groups.press("Enter");
          const list = page.getByRole("listbox");
          assert.equal(
            await list.evaluate((node) => node.closest(".rk-root")?.getAttribute("data-rk-mode")),
            "dark",
          );
          await page.keyboard.press("Escape");
          await page.getByRole("button", { name: "Next page" }).click();
          assert.equal(await page.locator('.rk-pagination [aria-current="page"]').innerText(), "2");
          await page.getByRole("button", { name: "Installed split menu" }).click();
          await page.getByRole("menuitem", { name: "Installed secondary action" }).waitFor();
          await page.keyboard.press("Escape");
          await page.getByRole("button", { name: "Open installed drawer" }).click();
          await page.getByRole("dialog", { name: "Installed drawer" }).waitFor();
          await page.getByRole("button", { name: "Show password" }).click();
          assert.equal(await page.getByLabel("Installed password").getAttribute("type"), "text");
          await page.keyboard.press("Escape");
          const collections = page.getByRole("region", { name: "Installed collections" });
          const installedTree = collections.getByRole("combobox", { name: /Installed tree choice/i });
          await installedTree.fill("second");
          await page.getByRole("treeitem", { name: "Installed second", exact: true }).click();
          await collections.getByRole("button", { name: "Submit installed collections" }).click();
          assert.deepEqual(
            JSON.parse(await collections.getByLabel("Installed collection form result").innerText()),
            [["tree", "second"]],
          );
          await collections.getByRole("button", { name: "Reset installed collections" }).click();
          await page.waitForFunction(
            () =>
              document.querySelector<HTMLInputElement>('.rk-tree-select input[role="combobox"]')?.value ===
              "Installed child",
          );
          const handle = collections.getByRole("button", { name: "Move installed First" });
          await handle.focus();
          await handle.press("Space");
          await handle.press("End");
          await handle.press("Enter");
          assert.deepEqual(
            await collections
              .locator("[data-rk-sort-id]")
              .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-rk-sort-id"))),
            ["second", "third", "first"],
          );
          await collections.getByRole("button", { name: "Installed more 3" }).click();
          await page.getByRole("menuitem", { name: "Installed hidden First" }).waitFor();
          await page.keyboard.press("Escape");
          const colors = page.getByRole("region", { name: "Installed color controls" });
          const installedAccent = colors.getByRole("textbox", { name: /Installed accent/i });
          await installedAccent.fill("oklch(0.5 0.1 80 / 0.25)");
          await installedAccent.press("Enter");
          await colors.getByRole("radio", { name: "Clear", exact: true }).check();
          await colors.getByRole("button", { name: "Submit installed colors" }).click();
          assert.deepEqual(JSON.parse(await colors.getByLabel("Installed color result").innerText()), [
            ["accent", "oklch(0.5 0.1 80 / 0.25)"],
            ["theme", "clear"],
          ]);
          await colors.getByRole("button", { name: "Reset installed colors" }).click();
          await page.waitForFunction(
            () =>
              document.querySelector<HTMLInputElement>(".rk-color-picker input.rk-input")?.value ===
              "oklch(0.7 0.1 240 / 0.4)",
          );
          assert.equal(await colors.getByRole("radio", { name: "Sky", exact: true }).isChecked(), true);
          const signals = page.getByRole("region", { name: "Installed content signals" });
          assert.equal(await signals.getByLabel("Installed elapsed timer").innerText(), "1:01:01");
          assert.equal(await signals.getByLabel("Installed countdown timer").innerText(), "01:01");
          await signals.getByRole("button", { name: "Show installed details", exact: true }).click();
          const installedDetail = signals.getByRole("textbox", {
            name: "Installed detail draft",
            exact: true,
          });
          await installedDetail.fill("Retained installed draft");
          await signals.getByRole("button", { name: "Hide installed details", exact: true }).click();
          await signals.getByRole("button", { name: "Show installed details", exact: true }).click();
          assert.equal(await installedDetail.inputValue(), "Retained installed draft");
          await signals.getByRole("button", { name: "Installed inbox", exact: true }).click();
          assert.equal(await signals.getByLabel("Installed inbox clicks").innerText(), "1");
          assert.equal(
            await signals.getByRole("img", { name: "120 installed notifications", exact: true }).innerText(),
            "99+",
          );
          const services = page.getByRole("region", { name: "Installed application services" });
          await services.getByRole("button", { name: "Open installed detail", exact: true }).click();
          const installedDraft = services.getByRole("textbox", {
            name: "Installed resource draft",
            exact: true,
          });
          await installedDraft.fill("Installed saved draft");
          await services.getByRole("button", { name: "Back to list", exact: true }).click();
          await services.getByRole("button", { name: "Open installed detail", exact: true }).click();
          assert.equal(await installedDraft.inputValue(), "Installed saved draft");
          await services.getByRole("button", { name: "Ask installed confirmation", exact: true }).click();
          await page
            .getByRole("alertdialog", { name: "Installed confirmation", exact: true })
            .getByRole("button", { name: "Confirm", exact: true })
            .click();
          assert.equal(await services.getByLabel("Installed confirmation result").innerText(), "true");
          await services.getByRole("button", { name: "Installed shortcuts", exact: true }).click();
          await page
            .getByRole("dialog", { name: "Installed shortcut help", exact: true })
            .getByText("Installed save", { exact: true })
            .waitFor();
          await page.keyboard.press("Escape");
          await services
            .getByRole("navigation", { name: "Installed contents", exact: true })
            .getByRole("link", { name: "Installed routing", exact: true })
            .click();
          assert.equal(
            await page
              .getByRole("heading", { name: "Installed routing", exact: true })
              .evaluate((node) => node === node.ownerDocument.activeElement),
            true,
          );
          const charts = page.getByRole("region", { name: "Installed chart families" });
          const installedLine = charts.getByRole("img", { name: "Installed traffic lines", exact: true });
          await installedLine.focus();
          await installedLine.press("Home");
          const installedLineRoot = installedLine.locator("..");
          assert.equal(await installedLineRoot.locator(".rk-area-chart-time").innerText(), "Start");
          await installedLineRoot.getByRole("button", { name: "Installed one", exact: true }).click();
          assert.equal(await installedLineRoot.locator("g.rk-area-chart-series").count(), 1);
          assert.equal(await installedLineRoot.locator("linearGradient,.rk-area-chart-fill").count(), 0);
          const installedBars = charts.getByRole("img", {
            name: "Installed category comparison",
            exact: true,
          });
          await installedBars.focus();
          await installedBars.press("Home");
          assert.equal(await installedBars.locator("..").locator(".rk-area-chart-time").innerText(), "Local");
          await charts
            .getByRole("list", { name: "Installed ranking", exact: true })
            .getByRole("button", { name: /Installed positive/ })
            .click();
          assert.equal(await charts.getByLabel("Installed chart activation").innerText(), "plus");
          const installedTracker = charts.getByRole("toolbar", { name: "Installed intervals", exact: true });
          await installedTracker.getByRole("button", { name: "First interval: Ready", exact: true }).focus();
          await page.keyboard.press("ArrowRight");
          await page.keyboard.press("Enter");
          assert.equal(await charts.getByLabel("Installed chart activation").innerText(), "bad");
          const composition = page.getByRole("region", { name: "Installed composition charts" });
          const installedStack = composition.getByRole("img", {
            name: "Installed stacked routes",
            exact: true,
          });
          await installedStack.focus();
          await installedStack.press("End");
          assert.equal(
            await installedStack.locator("..").locator(".rk-area-chart-time").innerText(),
            "Installed second category",
          );
          const installedDonut = composition.locator(".rk-donut-chart");
          assert.equal(await installedDonut.locator(".rk-donut-segment").count(), 2);
          assert.equal(await composition.locator('.rk-waffle-cell[data-rk-item="local"]').count(), 6);
          await installedDonut.getByRole("button", { name: "Installed local share", exact: true }).click();
          assert.equal(await installedDonut.locator(".rk-donut-segment").count(), 1);
          assert.equal(await composition.locator('.rk-waffle-cell[data-rk-item="remote"]').count(), 8);
          assert.equal(
            await composition
              .getByLabel("Installed bullet measurement", { exact: true })
              .getAttribute("aria-valuetext"),
            "150 GB",
          );
          assert.equal(await composition.locator(".rk-gauge meter").count(), 0);
          assert.equal(await composition.locator(".rk-gauge-needle").count(), 0);
          const artwork = page.getByRole("region", { name: "Installed artwork and motion" });
          const motionDraft = artwork.getByRole("textbox", { name: "Installed motion draft", exact: true });
          await motionDraft.fill("preserved");
          await artwork.getByRole("button", { name: "Installed toggle motion" }).click();
          assert.equal(await artwork.locator(".rk-motion-layer").getAttribute("hidden"), "");
          await artwork.getByRole("button", { name: "Installed toggle motion" }).click();
          assert.equal(await motionDraft.inputValue(), "preserved");
          await artwork.getByRole("button", { name: "Installed increment number" }).click();
          assert.equal(
            await artwork.getByTestId("installed-rolling-number").locator(".rk-sr-only").innerText(),
            "121",
          );
          assert.equal(
            await artwork
              .getByRole("img", { name: "Installed network artwork", exact: true })
              .locator("path")
              .count(),
            1,
          );
          const environment = page.getByRole("region", { name: "Installed desktop environment" });
          const installedWindowTrigger = environment.getByRole("button", {
            name: "Installed window",
            exact: true,
          });
          await installedWindowTrigger.click();
          const installedWindow = page.getByRole("dialog", {
            name: "Installed floating inspector",
            exact: true,
          });
          await installedWindow.getByRole("button", { name: /Move window/ }).press("ArrowRight");
          assert.equal(await installedWindow.getByRole("textbox").inputValue(), "retained");
          await installedWindow.getByRole("button", { name: "Close window", exact: true }).click();
          await environment.getByRole("button", { name: "Installed connect", exact: true }).click();
          assert.equal(
            await environment
              .getByRole("button", { name: "Installed connected", exact: true })
              .getAttribute("aria-pressed"),
            "true",
          );
          await environment.getByRole("button", { name: "Installed preview", exact: true }).click();
          const installedPreview = page.getByRole("dialog", { name: "Installed hover details", exact: true });
          await installedPreview.getByRole("textbox").fill("reachable");
          await page.keyboard.press("Escape");
          await page.waitForFunction(() => !document.querySelector('[aria-label="Installed hover details"]'));
          await environment.getByRole("button", { name: "Installed start tour" }).click();
          const installedTour = page.getByRole("dialog", { name: "Installed dock tour", exact: true });
          await installedTour.getByRole("button", { name: "Finish", exact: true }).click();
          const editors = page.getByRole("region", { name: "Installed editors" });
          const installedEditor = editors.getByRole("textbox", {
            name: "Installed code editor",
            exact: true,
          });
          await installedEditor.focus();
          await installedEditor.evaluate((node: HTMLTextAreaElement) => node.setSelectionRange(0, 0));
          await installedEditor.press("Tab");
          assert.equal(await installedEditor.inputValue(), "  line one\nline two");
          await editors.getByRole("button", { name: "Installed editor reset" }).click();
          await page.waitForFunction(
            () =>
              document.querySelector<HTMLTextAreaElement>('[name="config"]')?.value === "line one\nline two",
          );
          await editors.getByRole("textbox", { name: "Installed schema host" }).fill("north");
          await editors.getByRole("button", { name: "Installed schema save" }).click();
          assert.equal(
            await editors.getByLabel("Installed schema payload").innerText(),
            '{"host":"north","port":8080,"enabled":true}',
          );
          const media = page.getByRole("region", { name: "Installed media" });
          const installedImageTrigger = media.getByRole("button", {
            name: "Installed second photograph",
            exact: true,
          });
          await installedImageTrigger.click();
          const installedViewer = page.getByRole("dialog", { name: "Installed photographs", exact: true });
          assert.equal(await installedViewer.getByRole("status").innerText(), "2 / 2");
          await page.keyboard.press("ArrowLeft");
          assert.equal(await installedViewer.getByRole("status").innerText(), "1 / 2");
          await page.keyboard.press("Escape");
          assert.equal(
            await installedImageTrigger.evaluate((node) => node === node.ownerDocument.activeElement),
            true,
          );
          const installedOTP = media.getByRole("textbox", { name: "Installed OTP", exact: true });
          await installedOTP.fill("98-76");
          await media.getByRole("button", { name: "Installed code submit", exact: true }).click();
          assert.equal(await media.getByLabel("Installed media payload").innerText(), '[["otp","9876"]]');
          await media.getByRole("button", { name: "Installed code reset", exact: true }).click();
          await page.waitForFunction(
            () => document.querySelector<HTMLInputElement>('[name="otp"]')?.value === "12",
          );
          assert.equal(await installedOTP.inputValue(), "12");
          assert.equal(
            await media.getByRole("img", { name: "Installed QR", exact: true }).locator(".rk-qr-ink").count(),
            1,
          );
          const distributions = page.getByRole("region", { name: "Installed distribution charts" });
          const installedHistogram = distributions.getByRole("img", {
            name: "Installed histogram",
            exact: true,
          });
          await installedHistogram.focus();
          await installedHistogram.press("Home");
          assert.match(await installedHistogram.locator("..").locator(".rk-numeric-hud").innerText(), /: 2$/);
          const installedScatter = distributions.locator(".rk-scatter-chart");
          await installedScatter.getByRole("button", { name: "Installed first series", exact: true }).click();
          assert.equal(await installedScatter.locator(".rk-scatter-point").count(), 1);
          const installedMatrix = distributions.locator(".rk-heatmap");
          const installedCell = installedMatrix.getByRole("button", {
            name: "Installed CPU, Morning: 0",
            exact: true,
          });
          await installedCell.focus();
          await installedCell.press("ArrowRight");
          await page.keyboard.press("Enter");
          assert.equal(await distributions.getByLabel("Installed active matrix cell").innerText(), "cpu-pm");
          const installedTreemap = distributions.locator(".rk-treemap");
          await installedTreemap.getByRole("img").focus();
          await page.keyboard.press("End");
          assert.match(
            await installedTreemap.locator(".rk-treemap-hud").innerText(),
            /Installed South \/ Installed Backup: 2/,
          );
          await installedTreemap.getByRole("button", { name: "Installed North", exact: true }).click();
          assert.equal(await installedTreemap.locator(".rk-treemap-leaf").count(), 1);
          const recipes = page.getByRole("region", { name: "Installed composition recipes" });
          await recipes
            .getByRole("textbox", { name: "Recipe profile name", exact: true })
            .fill("Edited recipe");
          await recipes.getByRole("combobox", { name: "Recipe route", exact: true }).selectOption("backup");
          await recipes.getByRole("radio", { name: "Manual recipe mode", exact: true }).check();
          const recipeUDP = recipes.getByRole("checkbox", { name: "Recipe UDP", exact: true });
          await recipeUDP.focus();
          await recipeUDP.press("Space");
          assert.equal(await recipeUDP.isChecked(), true);
          assert.equal(
            await recipes.getByRole("checkbox", { name: "Recipe managed policy", exact: true }).isDisabled(),
            true,
          );
          await recipes.getByRole("button", { name: "Submit recipe settings", exact: true }).click();
          const recipeData = await recipes.getByLabel("Installed recipe form data").innerText();
          assert.match(recipeData, /Edited recipe/);
          assert.match(recipeData, /backup/);
          assert.match(recipeData, /manual/);
          assert.match(recipeData, /udp/);
          assert.doesNotMatch(recipeData, /"locked"|"policy"/);
          await recipes.getByRole("button", { name: "Reset recipe settings", exact: true }).click();
          assert.equal(
            await recipes.getByRole("textbox", { name: "Recipe profile name", exact: true }).inputValue(),
            "Main",
          );
          assert.equal(
            await recipes.getByRole("radio", { name: "Automatic recipe mode", exact: true }).isChecked(),
            true,
          );
          await recipes.getByRole("button", { name: "Delete recipe profile", exact: true }).click();
          await page
            .getByRole("alertdialog", { name: "Delete installed recipe profile?", exact: true })
            .getByRole("button", { name: "Keep recipe profile", exact: true })
            .click();
          assert.equal(await recipes.getByLabel("Installed recipe profile state").innerText(), "retained");
          await recipes.getByRole("button", { name: "Delete recipe profile", exact: true }).click();
          await page
            .getByRole("alertdialog", { name: "Delete installed recipe profile?", exact: true })
            .getByRole("button", { name: "Delete recipe now", exact: true })
            .click();
          assert.equal(await recipes.getByLabel("Installed recipe profile state").innerText(), "deleted");
          await recipes.getByRole("button", { name: "Recipe columns", exact: true }).click();
          await page.getByRole("menuitemcheckbox", { name: "Recipe traffic", exact: true }).click();
          assert.equal(
            await page
              .getByRole("menuitemcheckbox", { name: "Recipe traffic", exact: true })
              .getAttribute("aria-checked"),
            "true",
          );
          await page.keyboard.press("Escape");
          assert.equal(
            await recipes
              .getByRole("table", { name: "Installed recipe routes", exact: true })
              .getByRole("columnheader", { name: "Traffic", exact: true })
              .count(),
            1,
          );
          await recipes.getByRole("button", { name: "Open recipe navigation", exact: true }).click();
          await page
            .getByRole("dialog", { name: "Installed recipe navigation", exact: true })
            .getByRole("button", { name: "Recipe Settings", exact: true })
            .click();
          assert.equal(await recipes.getByLabel("Installed recipe page").innerText(), "Settings");
          await recipes.getByRole("button", { name: "Rename recipe profile", exact: true }).click();
          const recipeRename = page.getByRole("dialog", { name: "Installed recipe rename", exact: true });
          await recipeRename
            .getByRole("textbox", { name: "Recipe new name", exact: true })
            .fill("Renamed recipe");
          await recipeRename.getByRole("button", { name: "Save recipe name", exact: true }).click();
          assert.equal(await recipes.getByLabel("Installed recipe saved name").innerText(), "Renamed recipe");
          await recipes.getByRole("button", { name: "Disconnect recipe", exact: true }).click();
          assert.equal(await recipes.getByLabel("Installed recipe connection").innerText(), "disconnected");
          await page.getByRole("button", { name: "Undo recipe disconnect", exact: true }).click();
          assert.equal(await recipes.getByLabel("Installed recipe connection").innerText(), "connected");
          const recipeSeparator = recipes.getByRole("separator", {
            name: "Installed recipe panel width",
            exact: true,
          });
          await recipeSeparator.focus();
          await recipeSeparator.press("ArrowRight");
          assert.equal(await recipes.getByLabel("Installed recipe panel size").innerText(), "152");
          await recipeSeparator.press("Shift+ArrowRight");
          assert.equal(await recipes.getByLabel("Installed recipe panel size").innerText(), "184");
          assert.equal(
            await recipes
              .getByRole("region", { name: "Installed recipe local scope", exact: true })
              .locator("..")
              .getAttribute("data-rk-clarity"),
            "minimal",
          );
          const desktop = page.getByRole("region", { name: "Installed desktop actions" });
          const installedFile = desktop.getByRole("menuitem", { name: "Installed File", exact: true });
          await installedFile.focus();
          await installedFile.press("ArrowDown");
          const exported = page.getByRole("menuitem", { name: "Installed export", exact: true });
          await exported.press("ArrowRight");
          await page.getByRole("menuitem", { name: "Installed JSON", exact: true }).waitFor();
          await page.keyboard.press("Escape");
          await page.getByRole("menuitemradio", { name: "Installed size order" }).click();
          assert.equal(
            await page
              .getByRole("menuitemradio", { name: "Installed size order" })
              .getAttribute("aria-checked"),
            "true",
          );
          await page.keyboard.press("Escape");
          const installedRegion = desktop.getByRole("region", { name: "Installed file region" });
          await installedRegion.focus();
          await installedRegion.press("Shift+F10");
          await page.getByRole("menuitem", { name: "Installed context action" }).waitFor();
          await page.keyboard.press("Escape");
          assert.equal(await installedRegion.evaluate((node) => node === document.activeElement), true);
          const refresh = desktop.getByRole("button", { name: "Installed refresh" });
          await refresh.focus();
          await refresh.press("ArrowRight");
          assert.equal(
            await desktop
              .getByRole("button", { name: "Installed inspect" })
              .evaluate((node) => node === document.activeElement),
            true,
          );
          const stage8 = page.getByRole("region", { name: "Installed stage 8" });
          await stage8.getByRole("button", { name: "Installed name", exact: true }).click();
          await stage8
            .getByRole("tree", { name: "Installed resource tree" })
            .getByRole("treeitem", { name: "Installed child", exact: true })
            .click();
          await stage8.getByRole("button", { name: "Edit: Installed editable", exact: true }).click();
          const edit = stage8.getByRole("textbox", { name: "Installed edit field" });
          await edit.fill("Renamed installed");
          await edit.press("Enter");
          await stage8.getByRole("button", { name: "Edit: Renamed installed", exact: true }).waitFor();
          const tokens = stage8.getByRole("textbox", { name: "Installed tokens" });
          await tokens.fill("udp");
          await tokens.press("Enter");
          await stage8.getByRole("button", { name: "Submit stage 8 package" }).click();
          const stage8Data = JSON.parse(await stage8.getByLabel("Installed stage 8 result").innerText()) as [
            string,
            string,
          ][];
          assert.deepEqual(
            stage8Data.filter(([name]) => name === "tag"),
            [
              ["tag", "tcp"],
              ["tag", "udp"],
            ],
          );
          assert.deepEqual(
            stage8Data.filter(([name]) => ["date", "start", "end", "low", "high"].includes(name)),
            [
              ["date", "2026-12-09"],
              ["start", "2026-12-01"],
              ["end", "2026-12-31"],
              ["low", "10"],
              ["high", "80"],
            ],
          );
          const compatibility = page.getByRole("region", { name: "Installed compatibility", exact: true });
          await compatibility.getByRole("textbox", { name: "Installed header search" }).fill("Header query");
          await compatibility.getByRole("button", { name: "Installed header apply", exact: true }).click();
          assert.equal(await compatibility.getByLabel("Installed chrome count").innerText(), "1");
          assert.deepEqual(
            await compatibility
              .locator(".rk-top-bar,.rk-section-header,.rk-status-bar")
              .evaluateAll((nodes) =>
                nodes.flatMap((node) => {
                  const host = node.getBoundingClientRect();
                  return [...node.querySelectorAll("button,input,select")]
                    .filter((child) => {
                      const box = child.getBoundingClientRect();
                      return (
                        box.width &&
                        (box.left < host.left - 1 ||
                          box.right > host.right + 1 ||
                          box.top < host.top - 1 ||
                          box.bottom > host.bottom + 1)
                      );
                    })
                    .map((child) => child.getAttribute("aria-label") ?? child.textContent);
                }),
              ),
            [],
            "Installed controls must fit their chrome hosts",
          );
          assert.equal(
            await compatibility.locator(".rk-list-row-leading").evaluate((node) => node.tagName),
            "DIV",
          );
          await compatibility
            .getByRole("textbox", { name: "Installed retained draft" })
            .fill("Accepted draft");
          await compatibility.getByRole("button", { name: "Installed tab filter", exact: true }).click();
          await page.getByRole("button", { name: "Switch installed from popup", exact: true }).click();
          await page
            .getByRole("dialog", { name: "Installed retained popup", exact: true })
            .waitFor({ state: "hidden" });
          await compatibility.getByRole("tab", { name: "Installed compose first", exact: true }).click();
          assert.equal(
            await compatibility.getByRole("textbox", { name: "Installed retained draft" }).inputValue(),
            "Accepted draft",
          );
          await compatibility
            .getByRole("button", { name: "Open installed compatibility modal", exact: true })
            .click();
          const retainedModal = page.getByRole("dialog", { name: "Installed retained modal", exact: true });
          await retainedModal
            .getByRole("button", { name: "Switch installed behind modal", exact: true })
            .click();
          assert.equal(await retainedModal.isVisible(), true);
          assert.equal(await retainedModal.evaluate((node) => node.matches(":modal")), true);
          await page.keyboard.press("Escape");
          await retainedModal.waitFor({ state: "hidden" });
          assert.equal(
            await compatibility
              .getByRole("tab", { name: "Installed compose second", exact: true })
              .evaluate((node) => node === document.activeElement),
            true,
          );
          await page.getByRole("button", { name: "Отправить пакетную форму" }).click();
          assert.deepEqual(JSON.parse(await page.getByLabel("Результат пакетной формы").innerText()), [
            ["route", "auto"],
            ["protocol", "tcp"],
            ["port", "8080"],
            ["profile", "west"],
            ["group", "one"],
            ["group", "two"],
          ]);
        }
      } finally {
        await page.close();
        await stopServer(server);
      }
    }
    assert.deepEqual(browserErrors, [], "Installed consumer must render/hydrate without browser errors");
  } finally {
    await browser.close();
  }

  const packedJs = filesIn(join(packedPackage, "dist")).filter(
    (file) => file.endsWith(".js") && !relative(packedPackage, file).startsWith("dist/icons/"),
  );
  console.log(
    JSON.stringify(
      {
        package: `rootik@${packedMetadata.version}`,
        documentationExamples,
        coreJS: sizes(packedJs),
        coreCSS: sizes([join(packedPackage, "dist/styles.css")]),
        productionClientJS: sizes(coreFiles.filter((file) => file.endsWith(".js"))),
        treeShaking: {
          textOnly: { raw: tiny.raw, gzip: tiny.gzip },
          allExports: { raw: whole.raw, gzip: whole.gzip },
        },
        optionalFonts: fonts.map((file) => basename(file)),
      },
      null,
      2,
    ),
  );
  console.log(
    "consumer ok: tarball, isolated core, types, SSR, hydration, optional icons/fonts, tree-shaking",
  );
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
