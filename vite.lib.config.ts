import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const indexEntry = resolve(import.meta.dirname, "src/index.ts");
const iconsEntry = resolve(import.meta.dirname, "src/icons/index.ts");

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
