import { cpSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const indexEntry = resolve(import.meta.dirname, "src/index.ts");
const iconsEntry = resolve(import.meta.dirname, "src/icons/index.ts");
const fontsCssSrc = resolve(import.meta.dirname, "src/fonts/fonts.css");
const fontsFilesSrc = resolve(import.meta.dirname, "src/fonts/fonts");
const distDir = resolve(import.meta.dirname, "dist");

/** Library build for npm (`dist/`). Ladle uses `vite.config.ts` without lib mode. */
export default defineConfig({
  plugins: [
    react(),
    {
      name: "rootik-css-entry",
      transform(code, id) {
        if (resolve(id) === indexEntry) {
          return { code: `import "./styles/styles.css";\n${code}`, map: null };
        }
      },
    },
    {
      name: "rootik-copy-optional-fonts",
      closeBundle() {
        const distFontsDir = resolve(distDir, "fonts");
        mkdirSync(distFontsDir, { recursive: true });
        cpSync(fontsCssSrc, resolve(distDir, "fonts.css"));
        cpSync(fontsFilesSrc, distFontsDir, { recursive: true });
        cpSync(
          resolve(import.meta.dirname, "src/fonts/OFL-GolosText.txt"),
          resolve(distFontsDir, "OFL-GolosText.txt"),
        );
        cpSync(
          resolve(import.meta.dirname, "src/fonts/OFL-IBMPlexMono.txt"),
          resolve(distFontsDir, "OFL-IBMPlexMono.txt"),
        );
      },
    },
  ],
  build: {
    lib: {
      entry: {
        index: indexEntry,
        "icons/index": iconsEntry,
      },
      formats: ["es"],
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: [/^react(-dom)?(\/|$)/, /^@tabler\/icons-react(\/|$)/],
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames(assetInfo) {
          if (assetInfo.names.some((name) => name.endsWith(".css"))) {
            return "styles.css";
          }
          return "assets/[name][extname]";
        },
      },
    },
    emptyOutDir: true,
    outDir: "dist",
  },
});
